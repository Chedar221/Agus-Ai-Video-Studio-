/* CHEDAR AI STUDIO — real storyboard + per-scene image generation (Cloudflare Workers AI) */
(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const css=document.createElement("style");
  css.textContent=`
    .aiImagePack{margin:0 0 14px;padding:14px;border:1px solid #c7a35d88;border-radius:14px;background:linear-gradient(145deg,#172335,#0b1421);color:#f2ead9}
    .aiImagePack h4{margin:0 0 7px;color:#f0d49b;font-size:13px}
    .aiImagePack p,.aiImagePack small{color:#aebdd0;font-size:11px;line-height:1.5}
    .aiImagePack img{display:block;width:100%;height:auto;border-radius:10px;border:1px solid #526078;margin:10px 0;background:#080f1b}
    .aiImagePack .aiImageStatus{display:block;min-height:18px;color:#e8cf98;font-size:11px;margin-top:8px}
    .aiSceneImage{margin:10px 0}
    .aiSceneImage img{display:block;width:100%;height:auto;border-radius:10px;border:1px solid #526078;background:#080f1b}
    .aiSceneImage a,.aiImagePack a{display:inline-block;margin:7px 0;color:#f0d49b;font-size:12px}
  `;
  document.head.appendChild(css);
  let running=false;
  async function shrinkReferences(refs){
    const out=[];
    for(const item of (Array.isArray(refs)?refs:[]).slice(0,4)){
      try{
        const raw=String(item?.dataUrl||"");
        const match=raw.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
        if(!match)continue;
        const bytes=Uint8Array.from(atob(match[2]),c=>c.charCodeAt(0));
        const blob=new Blob([bytes],{type:match[1]});
        const bitmap=await createImageBitmap(blob);
        const scale=Math.min(1,480/Math.max(bitmap.width,bitmap.height));
        const canvas=document.createElement("canvas");
        canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
        const ctx=canvas.getContext("2d");ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
        out.push({name:item.name||"Referensi",dataUrl:canvas.toDataURL("image/jpeg",.76)});
      }catch(error){console.warn("Referensi gambar dilewati",error);}
    }
    return out;
  }
  function storyboardPrompt(project,scenes){
    const count=scenes.length,cols=count<=4?2:3,rows=Math.ceil(count/cols);
    const parts=scenes.map((s,i)=>"PANEL "+(i+1)+": "+String(s.imagePrompt||s.visual||s.action||"Adegan sinematik").replace(/\s+/g," ").slice(0,210));
    return [
      "Create ONE complete cinematic storyboard contact sheet, exactly "+count+" equal panels in a clean "+cols+" columns by "+rows+" rows grid. Wide landscape canvas.",
      "Read panels left to right, top to bottom. Every panel shows a different sequential moment; do not omit, duplicate, merge, or reorder scenes. Thin clean gutters, no extra title, no watermark, no random text.",
      "VISUAL STYLE: photorealistic cinematic film stills, coherent color grading, detailed natural lighting, professional camera composition.",
      "CHARACTER AND WARDROBE CONTINUITY: "+String(project.globalCharacterLock||"Keep the same characters and wardrobe in every panel.").slice(0,650),
      "PROJECT: "+String(project.title||"Storyboard").slice(0,100),
      parts.join("\n")
    ].join("\n\n").slice(0,2048);
  }
  function scenePrompt(project,scene){
    return [
      "Create ONE photorealistic cinematic movie still for scene "+scene.number+". This is one single frame, NOT a collage, NOT a storyboard grid.",
      "Character identity and wardrobe continuity are mandatory: "+String(project.globalCharacterLock||"Keep character appearance consistent.").slice(0,650),
      "Scene visual: "+String(scene.imagePrompt||scene.visual||scene.action||"").slice(0,1050),
      "Cinematic framing, natural anatomy, realistic hands, coherent lighting, detailed environment, professional film color grading. No watermark, no subtitles, no extra text."
    ].join("\n\n").slice(0,2048);
  }
  async function requestImage(kind,prompt,refs){
    const response=await fetch("/api/generate-images",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,prompt,referenceImages:refs})});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||"Gambar gagal dibuat.");
    return data.imageDataUrl;
  }
  function makeImage(src,alt){
    const img=document.createElement("img");img.src=src;img.alt=alt;img.loading="lazy";return img;
  }
  function makeDownload(src,name){
    const a=document.createElement("a");a.href=src;a.download=name;a.textContent="Unduh gambar";return a;
  }
  async function run(project,referenceImages){
    if(running||!project?.scenes?.length)return false;
    running=true;
    const host=$("storyboardView"),imageHost=$("imageView");
    if(!host||!imageHost){running=false;return false;}
    const scenes=project.scenes.slice(0,6);
    const panel=document.createElement("section");panel.className="aiImagePack";panel.id="aiImagePack";
    panel.innerHTML='<h4>✦ STORYBOARD AI · GAMBAR ASLI</h4><p>Cloudflare FLUX.2 Klein · Mode hemat kuota gratis · Maksimal 1 storyboard dan 6 gambar adegan per paket.</p><div data-sheet></div><small data-status>Menyiapkan foto referensi dan storyboard...</small>';
    host.prepend(panel);
    const sceneCards=Array.from(imageHost.querySelectorAll(".scene"));
    const refImages=await shrinkReferences(referenceImages);
    const status=panel.querySelector("[data-status]");
    try{
      status.textContent="1/"+(scenes.length+1)+" · Membuat storyboard gabungan...";
      const sheet=await requestImage("storyboard",storyboardPrompt(project,scenes),refImages);
      panel.querySelector("[data-sheet]").append(makeImage(sheet,"Storyboard gabungan "+scenes.length+" adegan"),makeDownload(sheet,"chedar-storyboard-gabungan.jpg"));
      for(let i=0;i<scenes.length;i++){
        const scene=scenes[i],card=sceneCards[i];
        status.textContent=(i+2)+"/"+(scenes.length+1)+" · Membuat gambar adegan "+scene.number+"...";
        if(!card)continue;
        let slot=card.querySelector(".aiSceneImage");
        if(!slot){slot=document.createElement("div");slot.className="aiSceneImage";card.prepend(slot);}
        slot.textContent="Sedang membuat gambar adegan "+scene.number+"...";
        try{
          const image=await requestImage("scene",scenePrompt(project,scene),refImages);
          slot.replaceChildren(makeImage(image,"Gambar adegan "+scene.number),makeDownload(image,"chedar-adegan-"+scene.number+".jpg"));
        }catch(error){slot.textContent="Gambar adegan "+scene.number+" belum berhasil dibuat: "+error.message;}
      }
      const omitted=project.scenes.length-scenes.length;
      status.textContent="Selesai. Storyboard dan "+scenes.length+" gambar adegan sudah dibuat."+(omitted?" "+omitted+" adegan berikutnya tetap memiliki prompt, tetapi tidak dibuat gambarnya untuk menjaga kuota gratis.":"");
      return true;
    }catch(error){
      status.textContent="Pembuatan gambar belum berhasil: "+error.message+" Prompt video dan paket cerita tetap aman.";
      return false;
    }finally{running=false;}
  }
  window.ChedarImageResults={run};
})();
