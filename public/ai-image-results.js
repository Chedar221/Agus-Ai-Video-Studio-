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
  function referenceLock(refs){
    if(!refs.length)return "No reference image was supplied.";
    return [
      "REFERENCE IMAGE ORDER IS FIXED AND IDENTICAL FOR EVERY REQUEST:",
      "IMAGE 0 is the PRIMARY REAL-PERSON IDENTITY REFERENCE. Reproduce this exact person's identity, not a similar-looking substitute.",
      refs.length>1?"IMAGE 1 is a supporting reference for wardrobe/appearance. Do not let it replace the face identity from IMAGE 0.":"",
      refs.length>2?"IMAGES 2 and 3 are additional supporting references only. Use them for their visible details without changing IMAGE 0's face.":"",
      "Preserve facial geometry exactly: head shape, forehead, hairline, eyebrows, eye shape and spacing, eyelids, nose bridge and tip, nostrils, lips, mouth width, cheeks, jawline, chin, ears, age, skin tone and natural skin texture. No beautification, face slimming, smoothing, age shift, eye enlargement, makeup invention, or facial redesign.",
      "Use the reference person's actual face as the source. Do not reinterpret, idealize, or average the face with another person."
    ].filter(Boolean).join(" ");
  }
  function storyboardPrompt(project,scenes,refs){
    const count=scenes.length,cols=count<=4?2:3,rows=Math.ceil(count/cols);
    const parts=scenes.map((s,i)=>"PANEL "+(i+1)+": "+String(s.imagePrompt||s.visual||s.action||"Adegan sinematik").replace(/\s+/g," ").slice(0,210));
    return [
      "Create ONE complete cinematic storyboard contact sheet, exactly "+count+" equal panels in a clean "+cols+" columns by "+rows+" rows grid. Wide landscape canvas.",
      "Read panels left to right, top to bottom. Every panel shows a different sequential moment; do not omit, duplicate, merge, or reorder scenes. Thin clean gutters, no extra title, no watermark, no random text.",
      "VISUAL STYLE: photorealistic cinematic film stills, coherent color grading, detailed natural lighting, professional camera composition.",
      "STRICT FACE IDENTITY LOCK — "+referenceLock(refs),
      "CHARACTER AND WARDROBE CONTINUITY: "+String(project.globalCharacterLock||"Keep the same characters and wardrobe in every panel.").slice(0,650),
      "PROJECT: "+String(project.title||"Storyboard").slice(0,100),
      parts.join("\n")
    ].join("\n\n").slice(0,2048);
  }
  function scenePrompt(project,scene,refs){
    return [
      "Create ONE photorealistic cinematic movie still for scene "+scene.number+". This is one single frame, NOT a collage, NOT a storyboard grid.",
      "STRICT FACE IDENTITY LOCK — "+referenceLock(refs),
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
  function addPromptCard(host,title,prompt){
    const card=document.createElement("section");card.className="aiImagePack";
    const heading=document.createElement("h4");heading.textContent=title;
    const note=document.createElement("p");note.textContent="Gambar belum tersedia. Prompt siap disalin dan digunakan di Google Flow atau generator gambar lain.";
    const pre=document.createElement("div");pre.className="prompt";pre.textContent=prompt;
    const actions=document.createElement("div");actions.className="actions";
    const copy=document.createElement("button");copy.className="gold";copy.type="button";copy.textContent="Salin prompt gambar";
    copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(prompt);copy.textContent="Tersalin ✓";}catch{const area=document.createElement("textarea");area.value=prompt;document.body.append(area);area.select();try{document.execCommand("copy");copy.textContent="Tersalin ✓";}catch{copy.textContent="Pilih teks untuk disalin";}area.remove();}setTimeout(()=>copy.textContent="Salin prompt gambar",1800);});
    actions.append(copy);card.append(heading,note,pre,actions);host.append(card);return card;
  }

  function addFlowImport(panel,sheetSlot,sceneCards,scenes){
    const box=document.createElement("section");box.className="aiImagePack";
    const title=document.createElement("h4");title.textContent="IMPORT HASIL GOOGLE FLOW";
    const note=document.createElement("p");note.textContent="Buat gambar di Google Flow, lalu unggah hasilnya di sini. Pilih satu gambar storyboard dan beberapa gambar adegan sesuai urutan adegan.";
    const open=document.createElement("a");open.href="https://labs.google/fx/tools/flow";open.target="_blank";open.rel="noopener noreferrer";open.textContent="Buka Google Flow ↗";
    open.style.cssText="display:inline-block;margin:8px 0 12px;padding:10px 14px;border:1px solid #c7a35d;border-radius:9px;background:#211b11;color:#f0d49b;font-weight:800";
    const sheetLabel=document.createElement("label");sheetLabel.textContent="Gambar storyboard gabungan";
    sheetLabel.style.cssText="display:block;margin:10px 0 5px;color:#f0d49b;font-size:12px;font-weight:700";
    const sheetInput=document.createElement("input");sheetInput.type="file";sheetInput.accept="image/*";
    sheetInput.style.cssText="display:block;width:100%;padding:9px;border:1px dashed #c7a35d;border-radius:9px;color:#e9e1d2;background:#0b1421";
    const sceneLabel=document.createElement("label");sceneLabel.textContent="Gambar per adegan (pilih beberapa sekaligus, urutkan Adegan 1, 2, 3, ...)";
    sceneLabel.style.cssText="display:block;margin:14px 0 5px;color:#f0d49b;font-size:12px;font-weight:700";
    const sceneInput=document.createElement("input");sceneInput.type="file";sceneInput.accept="image/*";sceneInput.multiple=true;
    sceneInput.style.cssText=sheetInput.style.cssText;
    const status=document.createElement("small");status.className="aiImageStatus";status.textContent="Belum ada gambar Flow yang diimpor.";
    sheetInput.addEventListener("change",()=>{
      const file=sheetInput.files?.[0];if(!file)return;
      if(!file.type.startsWith("image/")){status.textContent="File storyboard harus berupa gambar.";return;}
      const url=URL.createObjectURL(file);
      sheetSlot.replaceChildren(makeImage(url,"Storyboard hasil Google Flow"),makeDownload(url,"chedar-storyboard-flow."+((file.name.split(".").pop()||"png").toLowerCase())));
      status.textContent="Storyboard Google Flow berhasil dimuat.";
    });
    sceneInput.addEventListener("change",()=>{
      const files=Array.from(sceneInput.files||[]).filter(file=>file.type.startsWith("image/"));
      if(!files.length)return;
      files.slice(0,scenes.length).forEach((file,index)=>{
        const card=sceneCards[index];if(!card)return;
        let slot=card.querySelector(".aiSceneImage");
        if(!slot){slot=document.createElement("div");slot.className="aiSceneImage";card.prepend(slot);}
        const url=URL.createObjectURL(file);
        const ext=(file.name.split(".").pop()||"png").toLowerCase();
        slot.replaceChildren(makeImage(url,"Gambar Google Flow adegan "+scenes[index].number),makeDownload(url,"chedar-adegan-"+scenes[index].number+"-flow."+ext));
      });
      status.textContent= Math.min(files.length,scenes.length)+" gambar adegan dari Google Flow berhasil dimuat."+(files.length>scenes.length?" Gambar berlebih diabaikan.":"");
    });
    box.append(title,note,open,sheetLabel,sheetInput,sceneLabel,sceneInput,status);
    panel.append(box);
  }

  async function run(project,referenceImages){
    if(running||!project?.scenes?.length)return false;
    running=true;
    const host=$("storyboardView"),imageHost=$("imageView");
    if(!host||!imageHost){running=false;return false;}
    const scenes=project.scenes.slice(0,6);
    const refImages=await shrinkReferences(referenceImages);\n    const sheetPrompt=storyboardPrompt(project,scenes,refImages);
    const scenePrompts=scenes.map(scene=>scenePrompt(project,scene,refImages));
    const promptPack={title:project.title||"CHEDAR AI STUDIO",createdAt:new Date().toISOString(),storyboard:sheetPrompt,scenes:scenes.map((s,i)=>({number:s.number,prompt:scenePrompts[i]}))};
    try{localStorage.setItem("chedar_image_prompt_pack_v1",JSON.stringify(promptPack));}catch(e){console.warn("Penyimpanan prompt lokal tidak tersedia",e);}
    const oldPanel=$("aiImagePack");if(oldPanel)oldPanel.remove();
    const panel=document.createElement("section");panel.className="aiImagePack";panel.id="aiImagePack";
    const head=document.createElement("h4");head.textContent="✦ STORYBOARD AI · HASIL GAMBAR";
    const intro=document.createElement("p");intro.textContent="Paket prompt selalu tersedia. Gambar asli akan dicoba jika layanan AI sudah tersambung dan kuota tersedia.";
    const status=document.createElement("small");status.className="aiImageStatus";status.textContent="Menyiapkan foto referensi...";
    const sheetHost=document.createElement("div");panel.append(head,intro,status);host.prepend(panel);
    const promptArea=document.createElement("div");promptArea.className="aiImagePack";promptArea.id="aiImagePrompts";
    const promptTitle=document.createElement("h4");promptTitle.textContent="PROMPT GAMBAR STORYBOARD GABUNGAN";
    promptArea.append(promptTitle);
    const sheetPromptCard=addPromptCard(promptArea,"PROMPT STORYBOARD — SEMUA PANEL DALAM SATU GAMBAR",sheetPrompt);
    scenes.forEach((scene,i)=>addPromptCard(promptArea,"PROMPT GAMBAR — ADEGAN "+scene.number,scenePrompts[i]));
    const retry=document.createElement("button");retry.type="button";retry.className="secondary";retry.textContent="↻ Coba buat gambar lagi";
    promptArea.append(retry);
    host.append(promptArea);
    const sceneCards=Array.from(imageHost.querySelectorAll(".scene"));
    let sheetDone=false,sceneDone=0,errors=[];
    const sheetImageSlot=document.createElement("div");panel.append(sheetImageSlot);
    addFlowImport(panel,sheetImageSlot,sceneCards,scenes);
    async function createImages(){
      retry.disabled=true;retry.textContent="Sedang mencoba...";
      status.textContent="Mencoba membuat storyboard gabungan...";
      try{
        const sheet=await requestImage("storyboard",sheetPrompt,refImages);
        sheetImageSlot.replaceChildren(makeImage(sheet,"Storyboard gabungan "+scenes.length+" adegan"),makeDownload(sheet,"chedar-storyboard-gabungan.jpg"));
        sheetDone=true;
      }catch(error){errors.push("Storyboard: "+error.message);sheetImageSlot.textContent="Storyboard belum berhasil dibuat: "+error.message;}
      for(let i=0;i<scenes.length;i++){
        const scene=scenes[i],card=sceneCards[i];if(!card)continue;
        let slot=card.querySelector(".aiSceneImage");
        if(!slot){slot=document.createElement("div");slot.className="aiSceneImage";card.prepend(slot);}
        if(slot.querySelector("img")){sceneDone++;continue;}
        slot.textContent="Mencoba membuat gambar adegan "+scene.number+"...";
        try{
          const image=await requestImage("scene",scenePrompts[i],refImages);
          slot.replaceChildren(makeImage(image,"Gambar adegan "+scene.number),makeDownload(image,"chedar-adegan-"+scene.number+".jpg"));
          sceneDone++;
        }catch(error){errors.push("Adegan "+scene.number+": "+error.message);slot.textContent="Gambar adegan "+scene.number+" belum tersedia: "+error.message+" — prompt lengkap ada di bagian Paket Prompt Gambar.";}
      }
      const omitted=project.scenes.length-scenes.length;
      status.textContent=(sheetDone?"Storyboard berhasil dibuat. ":"Storyboard belum tersedia. ")+sceneDone+"/"+scenes.length+" gambar adegan berhasil."+(errors.length?" Kendala: "+errors[0]:"")+(omitted?" "+omitted+" adegan berikutnya tetap memiliki prompt di paket produksi.":"");
      retry.disabled=false;retry.textContent="↻ Coba buat gambar lagi";
      return sheetDone||sceneDone>0;
    }
    retry.addEventListener("click",()=>{errors=[];sceneDone=0;createImages();});
    await createImages();
    return true;
  }
  window.ChedarImageResults={run};

})();
