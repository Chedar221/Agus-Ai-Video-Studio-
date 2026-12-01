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
function providerError(provider,code,detail){
  const name=provider==="openai"?"OpenAI":"Gemini";
  if(code===401||code===403)return name+" menolak API key atau akses model. Periksa key dan izin API.";
  if(code===429)return "Kuota, rate limit, atau batas billing "+name+" tercapai. Periksa penggunaan dan billing akun.";
  if(code===400)return name+" menolak format foto atau instruksi: "+(detail||"periksa foto dan prompt.");
  return name+" gagal memproses foto ("+code+"). "+detail;
}
export default async function handler(req,res){
  res.setHeader("Cache-Control","no-store");
  res.setHeader("X-Content-Type-Options","nosniff");
  if(!isAdminRequest(req))return send(res,401,{error:"Silakan login sebagai admin untuk menggunakan AI Photo Studio."});
  if(req.method==="GET"){
    return send(res,200,{providers:{openai:Boolean(process.env.OPENAI_API_KEY),gemini:Boolean(process.env.GEMINI_API_KEY)}});
  }
  if(req.method!=="POST"){res.setHeader("Allow","GET, POST");return send(res,405,{error:"Gunakan metode GET atau POST."});}
  let d=req.body;if(typeof d==="string"){try{d=JSON.parse(d);}catch{d=null;}}
  if(!d||typeof d!=="object"||Array.isArray(d))return send(res,400,{error:"Data foto tidak valid."});
  const provider=d.provider==="openai"?"openai":d.provider==="gemini"?"gemini":null;
  if(!provider)return send(res,400,{error:"Pilih penyedia AI yang valid."});
  const image=parseImage(d.imageDataUrl||d.imageDataUrl);
  if(!image)return send(res,400,{error:"Foto harus JPG, PNG, atau WEBP dengan ukuran maksimal 10 MB."});
  if(d.action!=="edit")return send(res,400,{error:"Jenis proses tidak dikenal."});
  const prompt=String(d.prompt||"").trim().slice(0,8000);
  if(!prompt)return send(res,400,{error:"Instruksi edit belum diisi."});
  const timeout=AbortSignal.timeout(180000);
  try{
    if(provider==="gemini"){
      const apiKey=process.env.GEMINI_API_KEY;
      if(!apiKey)return send(res,503,{error:"GEMINI_API_KEY belum dikonfigurasi untuk environment Preview."});
      const model="gemini-2.5-flash-image";
      const endpoint="https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent";
      const body={contents:[{role:"user",parts:[
        {inlineData:{mimeType:image.mime,data:image.bytes.toString("base64")}},
        {text:prompt+" Return the edited photograph as an image. Preserve identity and all details requested. Do not return instructions instead of an edited image."}
      ]}],generationConfig:{responseModalities:["IMAGE","TEXT"]}};
      const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":apiKey},body:JSON.stringify(body),signal:timeout});
      const payload=await response.json().catch(()=>({}));
      if(!response.ok)return send(res,response.status===429?429:response.status>=500?502:response.status,{error:providerError(provider,response.status,String(payload?.error?.message||"").slice(0,350))});
      const parts=payload.candidates?.[0]?.content?.parts||[];
      const part=parts.find(p=>p.inlineData?.data||p.inline_data?.data);
      const img=part?.inlineData||part?.inline_data;
      if(!img?.data)return send(res,502,{error:"Gemini tidak mengembalikan gambar. Coba instruksi yang lebih sederhana."});
      const mime=["image/png","image/jpeg","image/webp"].includes(img.mimeType||img.mime_type)?(img.mimeType||img.mime_type):"image/png";
      return send(res,200,{ok:true,model,outputFormat:mime.split("/")[1],imageDataUrl:"data:"+mime+";base64,"+img.data});
    }
    const apiKey=process.env.OPENAI_API_KEY;
    if(!apiKey)return send(res,503,{error:"OPENAI_API_KEY belum dikonfigurasi untuk environment Preview."});
    const form=new FormData();
    form.append("model","gpt-image-2");
    form.append("prompt",prompt);
    form.append("size","auto");
    form.append("quality","medium");
    form.append("image",new Blob([image.bytes],{type:image.mime}),"photo."+image.mime.split("/")[1].replace("jpeg","jpg"));
    const response=await fetch("https://api.openai.com/v1/images/edits",{method:"POST",headers:{Authorization:"Bearer "+apiKey},body:form,signal:timeout});
    const payload=await response.json().catch(()=>({}));
    if(!response.ok)return send(res,response.status===429?429:response.status>=500?502:response.status,{error:providerError(provider,response.status,String(payload?.error?.message||"").slice(0,350))});
    const b64=payload.data?.[0]?.b64_json;
    if(!b64)return send(res,502,{error:"OpenAI tidak mengembalikan gambar. Pastikan akun memiliki akses GPT Image."});
    return send(res,200,{ok:true,model:"gpt-image-2",outputFormat:"png",imageDataUrl:"data:image/png;base64,"+b64});
  }catch(error){
    const timedOut=error?.name==="TimeoutError"||error?.name==="AbortError";
    return send(res,502,{error:timedOut?"Proses AI melewati batas waktu. Coba foto lebih kecil atau ulangi nanti.":"Server tidak dapat menghubungi penyedia AI. Coba lagi nanti."});
  }
}
