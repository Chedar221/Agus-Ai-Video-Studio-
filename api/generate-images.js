import { createHash } from "node:crypto";

const MODEL = "@cf/black-forest-labs/flux-2-klein-4b";
const dailyImageUse = new Map();
const MAX_IMAGES_PER_IP_PER_DAY = 7;

function send(res,status,body){
  if(typeof res.status==="function") return res.status(status).json(body);
  res.statusCode=status;
  res.setHeader("Content-Type","application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}
function clientKey(req){
  const ip=String(req.headers?.["x-real-ip"]||req.headers?.["x-forwarded-for"]||req.socket?.remoteAddress||"unknown").split(",")[0].trim().slice(0,100);
  return createHash("sha256").update(ip).digest("hex");
}
function reserveDailySlot(req){
  const key=clientKey(req),now=Date.now(),day=24*60*60*1000;
  let entry=dailyImageUse.get(key);
  if(!entry||entry.resetAt<=now){entry={count:0,resetAt:now+day};dailyImageUse.set(key,entry);}
  if(entry.count>=MAX_IMAGES_PER_IP_PER_DAY)return false;
  entry.count++;
  if(dailyImageUse.size>1500)for(const [k,v] of dailyImageUse)if(v.resetAt<=now)dailyImageUse.delete(k);
  return true;
}
function parseDataUrl(value){
  if(typeof value!=="string")return null;
  const m=value.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if(!m)return null;
  const bytes=Buffer.from(m[2],"base64");
  if(!bytes.length||bytes.length>900*1024)return null;
  return {mime:m[1],bytes};
}
function friendlyError(status,message){
  if(status===401||status===403)return "Cloudflare menolak token atau izin Workers AI. Periksa token Preview dan izin Workers AI.";
  if(status===429)return "Jatah gratis atau batas permintaan Cloudflare AI sedang tercapai. Coba lagi setelah kuota harian direset.";
  if(status===400)return "Cloudflare tidak menerima format gambar atau prompt. Coba ulang dengan foto JPG/PNG yang lebih sederhana.";
  return "Cloudflare AI gagal membuat gambar ("+status+"). "+String(message||"").slice(0,240);
}
export default async function handler(req,res){
  res.setHeader("Cache-Control","no-store");
  res.setHeader("X-Content-Type-Options","nosniff");
  if(req.method!=="POST"){res.setHeader("Allow","POST");return send(res,405,{error:"Gunakan metode POST."});}
  const account=process.env.CLOUDFLARE_ACCOUNT_ID,token=process.env.CLOUDFLARE_API_TOKEN;
  if(!account||!token)return send(res,503,{error:"Cloudflare AI belum dikonfigurasi untuk environment Preview."});
  let d=req.body;if(typeof d==="string"){try{d=JSON.parse(d);}catch{d=null;}}
  if(!d||typeof d!=="object"||Array.isArray(d))return send(res,400,{error:"Data gambar tidak valid."});
  const kind=d.kind==="storyboard"?"storyboard":"scene";
  const prompt=String(d.prompt||"").trim().slice(0,2048);
  if(prompt.length<20)return send(res,400,{error:"Prompt gambar terlalu pendek."});
  const refs=Array.isArray(d.referenceImages)?d.referenceImages.slice(0,4):[];
  const images=refs.map(x=>parseDataUrl(x?.dataUrl)).filter(Boolean);
  if(Array.isArray(d.referenceImages)&&d.referenceImages.length&&!images.length)return send(res,400,{error:"Foto referensi tidak valid. Gunakan JPG, PNG, atau WebP maksimal 900 KB per foto setelah kompresi."});
  if(!reserveDailySlot(req))return send(res,429,{error:"Batas aman gratis tercapai: maksimal 7 gambar per alamat jaringan per hari (1 storyboard + hingga 6 adegan)."});
  try{
    const form=new FormData();
    form.append("prompt",prompt);
    form.append("width",kind==="storyboard"?"1024":"768");
    form.append("height",kind==="storyboard"?"768":"1024");
    images.forEach((image,index)=>form.append("input_image_"+index,new Blob([image.bytes],{type:image.mime}),"reference-"+index+"."+image.mime.split("/")[1]));
    const response=await fetch("https://api.cloudflare.com/client/v4/accounts/"+encodeURIComponent(account)+"/ai/run/"+MODEL,{
      method:"POST",headers:{Authorization:"Bearer "+token},body:form,signal:AbortSignal.timeout(180000)
    });
    const contentType=response.headers.get("content-type")||"";
    if(!response.ok){
      const errorBody=contentType.includes("json")?await response.json().catch(()=>({})): {error:{message:(await response.text().catch(()=>"")).slice(0,300)}};
      return send(res,response.status===429?429:response.status>=500?502:response.status,{error:friendlyError(response.status,errorBody?.errors?.[0]?.message||errorBody?.error?.message||errorBody?.messages?.[0]?.message)});
    }
    let imageBase64="";
    if(contentType.includes("json")){
      const payload=await response.json();
      imageBase64=payload?.result?.image||payload?.image||"";
      if(payload?.success===false)return send(res,502,{error:friendlyError(502,payload?.errors?.[0]?.message)});
    }else{
      imageBase64=Buffer.from(await response.arrayBuffer()).toString("base64");
    }
    if(!imageBase64)return send(res,502,{error:"Cloudflare AI tidak mengembalikan file gambar."});
    return send(res,200,{ok:true,model:MODEL,kind,referenceCount:images.length,imageDataUrl:"data:image/jpeg;base64,"+imageBase64});
  }catch(error){
    const message=String(error?.message||"").slice(0,220);
    return send(res,502,{error:message.includes("timeout")?"Pembuatan gambar melewati batas waktu. Coba lagi nanti.":"Gagal menghubungi Cloudflare AI: "+message});
  }
}
