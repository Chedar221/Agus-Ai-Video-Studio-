import { isAdminRequest } from "./_admin-session.js";

function send(res,status,body){
  if(typeof res.status==="function") return res.status(status).json(body);
  res.statusCode=status;
  res.setHeader("Content-Type","application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}
function parseImage(dataUrl){
  if(typeof dataUrl!=="string")return null;
  const match=dataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
  if(!match)return null;
  const bytes=Buffer.from(match[2],"base64");
  if(!bytes.length||bytes.length>10*1024*1024)return null;
  return {mime:match[1],bytes};
}
export default async function handler(req,res){
  res.setHeader("Cache-Control","no-store");
  res.setHeader("X-Content-Type-Options","nosniff");
  if(req.method!=="POST"){res.setHeader("Allow","POST");return send(res,405,{error:"Gunakan metode POST."});}
  if(!isAdminRequest(req))return send(res,401,{error:"Silakan login sebagai admin untuk menggunakan AI Photo Studio."});
  let d=req.body;if(typeof d==="string"){try{d=JSON.parse(d);}catch{d=null;}}
  if(!d||typeof d!=="object"||Array.isArray(d))return send(res,400,{error:"Data foto tidak valid."});
  const image=parseImage(d.imageDataUrl);
  if(!image)return send(res,400,{error:"Foto harus JPG, PNG, atau WEBP dengan ukuran maksimal 10 MB."});
  const allowedActions=new Set(["edit","remove-background"]);
  if(!allowedActions.has(d.action))return send(res,400,{error:"Jenis proses tidak dikenal."});
  const prompt=String(d.prompt||"").trim().slice(0,8000);
  if(!prompt)return send(res,400,{error:"Instruksi edit belum diisi."});
  const apiKey=process.env.OPENAI_API_KEY;
  if(!apiKey)return send(res,503,{error:"OPENAI_API_KEY belum dikonfigurasi untuk Preview."});
  const model=String(process.env.OPENAI_IMAGE_MODEL||d.model||"gpt-image-2.6-flare").trim();
  const form=new FormData();
  form.append("model",model);
  form.append("prompt",prompt);
  form.append("quality","high");
  form.append("output_format","webp");\n  form.append("output_compression","90");
  form.append("size","auto");
  if(d.action==="remove-background")form.append("background","transparent");
  form.append("image[]",new Blob([image.bytes],{type:image.mime}),"source."+(image.mime==="image/jpeg"?"jpg":image.mime==="image/webp"?"webp":"png"));
  try{
    const response=await fetch("https://api.openai.com/v1/images/edits",{
      method:"POST",
      headers:{Authorization:"Bearer "+apiKey},
      body:form,
      signal:AbortSignal.timeout(180000)
    });
    const payload=await response.json().catch(()=>({}));
    if(!response.ok){
      const code=response.status;
      const message=code===401||code===403?"OpenAI menolak API key. Periksa konfigurasi OPENAI_API_KEY.":code===429?"Rate limit atau saldo API OpenAI tidak mencukupi. Coba lagi nanti.":code===400?(payload?.error?.message||"Permintaan edit foto tidak diterima oleh model.").slice(0,450):"Layanan AI gagal memproses foto ("+code+").";
      return send(res,code===429?429:code>=500?502:code,{error:message});
    }
    const item=payload.data?.[0];
    if(!item?.b64_json)return send(res,502,{error:"OpenAI tidak mengembalikan data gambar."});
    return send(res,200,{ok:true,model,outputFormat:payload.output_format||"png",imageDataUrl:"data:image/webp;base64,"+item.b64_json,revisedPrompt:item.revised_prompt||null});
  }catch(error){
    const timedOut=error?.name==="TimeoutError"||error?.name==="AbortError";
    return send(res,502,{error:timedOut?"Proses AI terlalu lama. Coba foto lebih kecil atau ulangi nanti.":"Server tidak dapat menghubungi layanan AI. Coba lagi beberapa saat."});
  }
}