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
  if(!new Set(["edit","remove-background"]).has(d.action))return send(res,400,{error:"Jenis proses tidak dikenal."});
  const prompt=String(d.prompt||"").trim().slice(0,8000);
  if(!prompt)return send(res,400,{error:"Instruksi edit belum diisi."});
  const apiKey=process.env.GEMINI_API_KEY;
  if(!apiKey)return send(res,503,{error:"GEMINI_API_KEY belum dikonfigurasi untuk environment ini."});
  const model="gemini-2.5-flash-image";
  const endpoint="https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent";
  const body={
    contents:[{role:"user",parts:[
      {text:prompt+" Return the edited photograph as an image. Preserve the exact identity and all details the instructions say to preserve. Do not return instructions instead of the edited image."},
      {inlineData:{mimeType:image.mime,data:image.bytes.toString("base64")}}
    ]}],
    generationConfig:{responseModalities:["IMAGE","TEXT"]}
  };
  try{
    const response=await fetch(endpoint,{
      method:"POST",
      headers:{"Content-Type":"application/json","x-goog-api-key":apiKey},
      body:JSON.stringify(body),
      signal:AbortSignal.timeout(180000)
    });
    const payload=await response.json().catch(()=>({}));
    if(!response.ok){
      const code=response.status;
      const detail=String(payload?.error?.message||"").slice(0,350);
      const message=code===400?"Gemini menolak format atau instruksi foto: "+(detail||"periksa jenis foto dan prompt."):code===401||code===403?"Gemini menolak API key atau akses model. Periksa GEMINI_API_KEY dan akses Gemini API.":code===429?"Kuota atau rate limit Gemini tercapai. Periksa batas penggunaan dan billing Google AI.":"Gemini gagal memproses foto ("+code+"). "+detail;
      return send(res,code===429?429:code>=500?502:code,{error:message});
    }
    const parts=payload.candidates?.[0]?.content?.parts||[];
    const imagePart=parts.find(part=>part.inlineData?.data||part.inline_data?.data);
    const imageData=imagePart?.inlineData||imagePart?.inline_data;
    if(!imageData?.data)return send(res,502,{error:"Gemini tidak mengembalikan gambar. Coba ulangi dengan instruksi yang lebih sederhana."});
    const mime=["image/png","image/jpeg","image/webp"].includes(imageData.mimeType||imageData.mime_type)?(imageData.mimeType||imageData.mime_type):"image/png";
    return send(res,200,{ok:true,model,outputFormat:mime.replace("image/",""),imageDataUrl:"data:"+mime+";base64,"+imageData.data});
  }catch(error){
    const timedOut=error?.name==="TimeoutError"||error?.name==="AbortError";
    return send(res,502,{error:timedOut?"Proses Gemini terlalu lama. Coba foto lebih kecil atau ulangi nanti.":"Server tidak dapat menghubungi Gemini. Periksa koneksi lalu coba lagi."});
  }
}