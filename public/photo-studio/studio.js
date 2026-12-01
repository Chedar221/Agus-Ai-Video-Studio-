(() => {
 const $ = id => document.getElementById(id);
 const state={tab:"passport",source:null,sourceUrl:null,originalSource:null,originalSourceUrl:null,sourceName:"photo",resultUrl:null,resultBlob:null,photoReady:false,sheetReady:false,showOriginal:false,backgroundRemoved:false};
 const dims={"2x3":[2,3],"3x4":[3,4],"4x6":[4,6]};
 const px=(cm,dpi)=>Math.round(cm/2.54*dpi);
 const canvas=$("resultCanvas"),ctx=canvas.getContext("2d");
 const file=$("photoFile");
 function status(message){$("status").textContent=message;}
 function resultStatus(message){$("resultStatus").textContent=message;}
 function setTab(tab){
  state.tab=tab;
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
  document.querySelectorAll(".feature").forEach(b=>b.classList.toggle("active",b.dataset.feature===tab));
  ["passport","ai","editor","restore","creative"].forEach(k=>{$(k+"Controls").hidden=k!==tab;});
  $("galleryView").hidden=tab!=="gallery";$("workArea").hidden=tab==="gallery";
  const titles={passport:"01 · Pas Foto Studio",ai:"01 · AI Portrait Studio",editor:"01 · AI Photo Editor",restore:"01 · Photo Restoration",creative:"01 · Creative Portrait"};
  $("workTitle").textContent=titles[tab]||"Galeri";
  $("runAI").hidden=tab==="passport"||tab==="gallery";$("engineControls").hidden=tab==="passport"||tab==="gallery";
  if(tab==="gallery")renderGallery();
  if(tab==="passport"&&state.source)makePassport();
  status(tab==="passport"?"Pas Foto Studio siap.":tab==="gallery"?"Galeri pribadi.":"Upload foto lalu atur konsep "+tab+".");
 }
 document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.tab)));
 document.querySelectorAll("[data-feature]").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.feature)));
 async function loadImage(blob){
  return new Promise((resolve,reject)=>{const url=URL.createObjectURL(blob),img=new Image();img.onload=()=>resolve(img);img.onerror=()=>{URL.revokeObjectURL(url);state.sourceUrl=null;reject(new Error("Foto tidak dapat dibuka."))};state.sourceUrl=url;img.src=url;});
 }
 file.addEventListener("change",async()=>{
  const f=file.files?.[0];if(!f)return;
  if(!["image/jpeg","image/png","image/webp"].includes(f.type)){status("Format foto harus JPG, PNG, atau WEBP.");return;}
  if(f.size>10*1024*1024){status("Ukuran foto maksimal 10 MB.");return;}
  try{if(state.sourceUrl)URL.revokeObjectURL(state.sourceUrl);if(state.originalSourceUrl&&state.originalSourceUrl!==state.sourceUrl)URL.revokeObjectURL(state.originalSourceUrl);state.source=await loadImage(f);state.originalSource=state.source;state.originalSourceUrl=state.sourceUrl;state.sourceName=f.name.replace(/\.[^.]+$/,"")||"photo";state.backgroundRemoved=false;state.photoReady=false;state.sheetReady=false;const preview=$("uploadPreview");preview.src=state.source.src;preview.hidden=false;$("uploadLabel").textContent=state.sourceName;$("uploadBox").classList.add("has-photo");makePassport();status("Foto berhasil dimuat: "+state.source.width+" × "+state.source.height+" px. Preview foto sudah tampil.");}
  catch(e){status(e.message);}
 });
 function drawCover(image,x,y,w,h,zoom=1,focusX=.5,focusY=.5){
  const scale=Math.max(w/image.width,h/image.height)*zoom,sw=w/scale,sh=h/scale;
  const sx=Math.max(0,Math.min(image.width-sw,(image.width-sw)*focusX));
  const sy=Math.max(0,Math.min(image.height-sh,(image.height-sh)*focusY));
  ctx.drawImage(image,sx,sy,sw,sh,x,y,w,h);
 }
 function makePassport(){
  if(!state.source)return;
  const [wcm,hcm]=dims[$("size").value],dpi=Number($("dpi").value);
  canvas.width=px(wcm,dpi);canvas.height=px(hcm,dpi);
  ctx.fillStyle=$("bg").value;ctx.fillRect(0,0,canvas.width,canvas.height);
  const zoom=Number($("cropZoom").value)/100,fx=Number($("cropX").value)/100,fy=Number($("cropY").value)/100;
  drawCover(state.source,0,0,canvas.width,canvas.height,zoom,fx,fy);
  canvas.hidden=false;$("aiResult").hidden=true;$("empty").hidden=true;
  $("useAsSource").hidden=true;
  state.photoReady=true;state.sheetReady=false;state.resultKind="passport";state.resultUrl=null;state.resultBlob=null;
  $("makePhoto").disabled=false;$("makeSheet").disabled=false;
  $("downloadResult").disabled=false;$("saveGallery").disabled=false;$("compareBtn").disabled=false;$("makeSheet").disabled=false;
  resultStatus("Pas foto "+wcm+" × "+hcm+" cm · "+dpi+" DPI · "+canvas.width+" × "+canvas.height+" px.");
 }
 async function removePassportBackground(){
  if(state.backgroundRemoved)return;
  if(!state.source)throw new Error("Upload foto terlebih dahulu.");
  if(!window.ChedarBackgroundRemoval?.remove)throw new Error("Mesin hapus background gratis belum termuat. Periksa koneksi internet lalu muat ulang halaman.");
  status("Menyiapkan model AI gratis di perangkat. Unduhan pertama mungkin cukup besar…");
  const sourceBlob=await fetch(state.source.src).then(r=>r.blob());
  const resultBlob=await window.ChedarBackgroundRemoval.remove(sourceBlob,message=>status(message));
  if(!resultBlob||resultBlob.type!=="image/png")throw new Error("Model tidak menghasilkan PNG transparan.");
  state.source=await loadImage(resultBlob);
  state.backgroundRemoved=true;
 }
 async function createPassport(){
  if(!state.source){status("Upload foto terlebih dahulu.");return;}
  const button=$("makePhoto");button.disabled=true;button.textContent="Memproses…";
  try{
   await removePassportBackground();
   makePassport();
   status("Background berhasil dipisahkan di perangkat. Pilih warna, crop, dan ukuran pas foto.");
  }catch(error){status(error.message||"Gagal menghapus background.");}
  finally{button.disabled=false;button.textContent="Hapus Background & Buat Pas Foto";}
 }
$("makePhoto").addEventListener("click",createPassport);
 ["size","dpi","bg","cropX","cropY","cropZoom"].forEach(id=>$(id).addEventListener("input",()=>{
  if(id==="cropX")$("cropXVal").textContent=$(id).value+"%";
  if(id==="cropY")$("cropYVal").textContent=$(id).value+"%";
  if(id==="cropZoom")$("cropZoomVal").textContent=$(id).value+"%";
  if(state.source&&state.tab==="passport")makePassport();
 }));
 function updateCopies(){
  const [w,h]=dims[$("size").value],paper=$("paper").value,pw=paper==="a4"?21:10.2,ph=paper==="a4"?29.7:15.2,g=.3;
  const max=Math.min(36,Math.floor((pw-g)/(w+g))*Math.floor((ph-g)/(h+g)));
  const vals=[1,2,4,6,8,9,12,16,20,24,30,36].filter(n=>n<=max),sel=$("copies"),old=Number(sel.value);
  sel.innerHTML=vals.map(n=>'<option value="'+n+'">'+n+'</option>').join("");sel.value=String(vals.includes(old)?old:(vals.includes(8)?8:vals[vals.length-1]));
 }
 $("paper").addEventListener("change",updateCopies);$("size").addEventListener("change",updateCopies);updateCopies();
 const sheet=document.createElement("canvas"),sheetCtx=sheet.getContext("2d");
 $("makeSheet").addEventListener("click",()=>{
  if(!state.photoReady)return;
  const paper=$("paper").value,dpi=Number($("dpi").value),copies=Number($("copies").value),pw=paper==="a4"?21:10.2,ph=paper==="a4"?29.7:15.2,g=.3,[w,h]=dims[$("size").value];
  const cols=Math.floor((pw-g)/(w+g)),rowsMax=Math.floor((ph-g)/(h+g));
  if(copies>cols*rowsMax){status("Jumlah salinan melebihi kapasitas kertas.");return;}
  sheet.width=px(pw,dpi);sheet.height=px(ph,dpi);sheetCtx.fillStyle="#fff";sheetCtx.fillRect(0,0,sheet.width,sheet.height);
  const gap=px(g,dpi),rows=Math.ceil(copies/cols),usedH=rows*canvas.height+(rows-1)*gap,startY=Math.round((sheet.height-usedH)/2),usedW=Math.min(cols,copies)*canvas.width+(Math.min(cols,copies)-1)*gap,startX=Math.round((sheet.width-usedW)/2);
  for(let i=0;i<copies;i++)sheetCtx.drawImage(canvas,startX+(i%cols)*(canvas.width+gap),startY+Math.floor(i/cols)*(canvas.height+gap));
  state.sheetReady=true;state.resultBlob=null;state.resultUrl=null;state.resultKind="sheet";
  $("aiResult").hidden=true;canvas.width=sheet.width;canvas.height=sheet.height;ctx.drawImage(sheet,0,0);canvas.hidden=false;$("empty").hidden=true;
  $("downloadResult").disabled=false;$("saveGallery").disabled=false;resultStatus("Lembar "+paper.toUpperCase()+" siap · "+copies+" salinan · "+dpi+" DPI.");
 });
 function currentCanvasBlob(){return new Promise(resolve=>canvas.toBlob(resolve,"image/png"));}
 async function getCurrentBlob(){
  if(state.resultBlob)return state.resultBlob;
  if(state.resultUrl){const r=await fetch(state.resultUrl);return await r.blob();}
  return await currentCanvasBlob();
 }
 function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}
 $("downloadResult").addEventListener("click",async()=>{
  try{if(state.resultUrl){const b=await getCurrentBlob();downloadBlob(b,state.sourceName+"-chedar-ai.webp");}
  else if(state.photoReady){downloadBlob(await currentCanvasBlob(),state.resultKind==="sheet"?"chedar-lembar-cetak.png":"chedar-pas-foto-"+$("size").value+".png");}}
  catch{resultStatus("Gagal mengunduh hasil.");}
 });
 $("compareBtn").addEventListener("click",()=>{
  if(!state.source)return;
  if(!state.showOriginal){$("aiResult").hidden=true;canvas.hidden=true;$("empty").hidden=true;const original=$("originalPreview");if(original)original.remove();const img=document.createElement("img");img.id="originalPreview";img.alt="Foto asli";img.src=(state.originalSource||state.source).src;img.style.maxWidth="100%";img.style.maxHeight="510px";$("resultCanvas").parentElement.appendChild(img);state.showOriginal=true;$("compareBtn").textContent="Kembali ke Hasil";}
  else{const original=$("originalPreview");if(original)original.remove();state.showOriginal=false;if(state.resultUrl){$("aiResult").hidden=false;}else canvas.hidden=false;$("compareBtn").textContent="Lihat Foto Asli";}
 });
 $("reset").addEventListener("click",()=>{
  file.value="";$("uploadPreview").removeAttribute("src");$("uploadPreview").hidden=true;$("uploadLabel").textContent="＋ Upload foto dari perangkat";$("uploadBox").classList.remove("has-photo");$("useAsSource").hidden=true;if(state.sourceUrl)URL.revokeObjectURL(state.sourceUrl);if(state.originalSourceUrl&&state.originalSourceUrl!==state.sourceUrl)URL.revokeObjectURL(state.originalSourceUrl);state.sourceUrl=null;state.originalSourceUrl=null;state.originalSource=null;state.source=null;state.backgroundRemoved=false;state.resultUrl=null;state.resultBlob=null;state.photoReady=false;state.sheetReady=false;state.showOriginal=false;
  $("originalPreview")?.remove();canvas.hidden=true;$("aiResult").hidden=true;$("empty").hidden=false;
  ["downloadResult","saveGallery","compareBtn","makePhoto","makeSheet"].forEach(id=>$(id).disabled=true);
  $("cropX").value=50;$("cropY").value=50;$("cropZoom").value=100;$("cropXVal").textContent="50%";$("cropYVal").textContent="50%";$("cropZoomVal").textContent="100%";
  status("Foto direset.");resultStatus("Hasil pemrosesan akan ditampilkan di sini.");
 });
 function buildPrompt(){
  const cat=$("aiCategory").value,style=$("aiStyle").value,extra=$("aiPrompt").value.trim();
  const guides={
   newborn:"Create a premium newborn baby studio portrait. Preserve the baby's recognizable facial identity, natural skin tone, age-appropriate anatomy and peaceful expression from the reference. Place the baby in a safe, comfortable supported pose on a soft cream knitted blanket with tasteful neutral props, gentle diffused studio lighting, soft pastel palette, professional newborn photographer styling. No unsafe elevated poses, no unsupported props, no adult-looking features.",
   prewedding:"Create an elegant premium pre-wedding portrait using the uploaded people as identity references. Preserve each person's recognizable face, skin tone, age, and natural proportions. Refined wedding wardrobe, graceful natural pose, beautiful cinematic location, flattering professional light, realistic hands, tasteful romantic editorial photography.",
   family:"Create a warm professional family studio portrait using every person in the reference. Preserve each person's recognizable face, age, skin tone and body proportions. Keep the family members distinct and do not merge faces. Coordinated elegant wardrobe, natural affectionate pose, clean studio composition and flattering light.",
   maternity:"Create an elegant maternity portrait using the person in the reference as identity. Preserve recognizable face, age, skin tone and natural proportions. Tasteful maternity wardrobe, comfortable pose, refined studio light, gentle background, dignified editorial photography.",
   graduation:"Create a polished graduation portrait using the person in the reference. Preserve recognizable face and identity, natural age and skin tone. Traditional graduation gown and cap, refined studio background, professional portrait lighting.",
   professional:"Create a polished professional headshot using the uploaded person as identity reference. Preserve recognizable face, age, skin tone and facial proportions. Smart business attire, neutral clean background, confident natural expression, professional corporate portrait lighting.",
   balinese:"Create a respectful elegant Balinese traditional portrait using the uploaded person as identity reference. Preserve recognizable face, skin tone and proportions. Use authentic tasteful Balinese traditional attire and culturally appropriate styling, refined architectural or studio background. Do not invent sacred ritual objects or misrepresent ceremonial details."
  };
  return guides[cat]+" Visual style: "+style+". Additional direction: "+(extra||"Use the photographer's best professional composition. Keep the result natural and realistic. Avoid text, watermarks, logos and extra people.");
 }
 function buildEditorPrompt(){
  const action=$("editAction").value,extra=$("editPrompt").value.trim();
  const prompts={
   background:"Remove the entire background cleanly and return the subject with a transparent alpha background. Preserve the exact subject, hair edges, clothing edges, face and original details. Do not add a new background.",
   "replace-background":"Replace only the background with: "+(extra||"a clean professional light grey studio backdrop")+". Preserve the subject's face, identity, body, clothing, pose and lighting direction. Blend edges naturally.",
   retouch:"Perform subtle professional portrait retouching. Preserve the person's exact identity, facial structure, skin tone, age, pores and natural texture. Reduce temporary blemishes and improve exposure gently. Do not reshape face, enlarge eyes, change nose, lips, jaw, age or skin color. "+extra,
   "remove-object":"Remove the distracting object described here: "+(extra||"the unwanted object in the background")+". Reconstruct the background naturally. Do not alter the main subject, face, body, clothing or other objects.",
   outfit:"Change only the clothing as described: "+(extra||"smart elegant formal business attire")+". Preserve the person's exact recognizable face, hair, skin tone, age, body shape, pose and background. Make fabric folds and fit realistic.",
   upscale:"Enhance this photograph with natural high-resolution detail, reduce compression artifacts and noise, improve sharpness carefully. Preserve the exact face, identity, expression, age, skin tone, clothing and composition. Do not invent details or beautify excessively.",
   product:"Create a premium commercial product photograph from this reference. Preserve the exact product identity, shape, proportions, color, packaging, label, typography and logo. Improve studio lighting, reflections, shadows and clean product staging. Do not invent text or claims. "+extra
  };
  return prompts[action];
 }
 function buildRestorePrompt(){
  const mode=$("restoreMode").value,extra=$("restorePrompt").value.trim();
  const prompts={
   restore:"Carefully restore this old damaged photograph. Repair scratches, dust, creases, stains and tears while preserving the original people, faces, clothing, pose, objects and composition. Do not modernize the scene or invent new details.",
   colorize:"Colorize this black-and-white photograph realistically and conservatively. Use plausible natural skin tones, clothing and environment colors. Preserve all facial features, age, expressions, clothing patterns and historical atmosphere. Do not over-saturate.",
   enhance:"Improve clarity and detail of this old photograph with restrained restoration. Reduce noise and blur, recover visible details without hallucinating facial features. Preserve original identity, age, expression, clothing and composition.",
   "repair-face":"Carefully recover only the visible facial details in this damaged photograph. Preserve identity, facial proportions, age, expression, hairstyle and skin tone as far as visible. Do not beautify, change identity, or invent unsupported features."
  };
  return prompts[mode]+" Additional notes: "+extra;
 }
 function buildCreativePrompt(){
  return "Transform the uploaded portrait into "+$("creativeStyle").value+". Preserve the person's recognizable face, age, skin tone, facial proportions and identity. Use coherent professional lighting, realistic hands and natural anatomy. Do not add text, watermarks or logos. Additional art direction: "+($("creativePrompt").value.trim()||"create a polished professional image with cinematic composition.");
 }
 async function useAiResultAsSource(){
  if(!state.resultUrl)return;
  try{const blob=await (await fetch(state.resultUrl)).blob();if(state.sourceUrl)URL.revokeObjectURL(state.sourceUrl);if(state.originalSourceUrl&&state.originalSourceUrl!==state.sourceUrl)URL.revokeObjectURL(state.originalSourceUrl);state.source=await loadImage(blob);state.originalSource=state.source;state.originalSourceUrl=state.sourceUrl;state.sourceName="hasil-ai";state.backgroundRemoved=false;state.resultUrl=null;state.resultBlob=null;$("aiResult").hidden=true;$("useAsSource").hidden=true;setTab("passport");makePassport();status("Hasil AI sekarang menjadi sumber pas foto. Pilih warna background dan ukuran.");}
  catch{status("Tidak dapat menggunakan hasil AI sebagai sumber foto.");}
 }
 $("useAsSource").addEventListener("click",useAiResultAsSource);
 async function prepareAIImage(img){
  let width=img.width,height=img.height;const scale=Math.min(1,1800/Math.max(width,height));width=Math.round(width*scale);height=Math.round(height*scale);let quality=.86;
  for(let attempt=0;attempt<7;attempt++){const c=document.createElement("canvas");c.width=width;c.height=height;c.getContext("2d").drawImage(img,0,0,width,height);const data=c.toDataURL("image/jpeg",quality);if(data.length<4000000)return data;if(quality>.7)quality-=.08;else{width=Math.round(width*.82);height=Math.round(height*.82);quality=.82;}}
  throw new Error("Foto terlalu besar untuk dikirim ke layanan AI. Gunakan foto dengan resolusi lebih kecil.");
 }
 async function processAI(){
  if(!state.source){status("Upload foto terlebih dahulu.");return;}
  const tab=state.tab,button=$("runAI"),action=tab==="editor"?$("editAction").value:tab==="restore"?$("restoreMode").value:"";
  const provider=$("aiProvider")?.value||"local";
  button.disabled=true;button.textContent=provider==="local"?"Memproses lokal…":"Menghubungi "+(provider==="openai"?"OpenAI":"Gemini")+"…";
  try{
   if(provider!=="local"){
    const prompt=tab==="ai"?buildPrompt():tab==="editor"?buildEditorPrompt():tab==="restore"?buildRestorePrompt():buildCreativePrompt();
    const imageDataUrl=await prepareAIImage(state.source);
    status("Foto sedang dikirim ke "+(provider==="openai"?"OpenAI":"Google Gemini")+". Jangan tutup halaman…");
    const response=await fetch("/api/photo-studio",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({provider,action:"edit",prompt,imageDataUrl})});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||"Layanan AI gagal memproses foto.");
    if(!data.imageDataUrl)throw new Error("Layanan AI tidak mengembalikan gambar.");
    state.resultUrl=data.imageDataUrl;state.resultBlob=null;state.photoReady=false;state.sheetReady=false;state.showOriginal=false;
    resultStatus("Selesai dengan "+(provider==="openai"?"OpenAI":"Gemini")+" · "+(data.model||"image model")+" · "+(data.outputFormat||"PNG").toUpperCase()+".");
   }else{
    let output=document.createElement("canvas"),out=output.getContext("2d");
    const w=state.source.width,h=state.source.height;
    if(tab==="editor"&&action==="background"){
     await removePassportBackground();
     output.width=w;output.height=h;out.drawImage(state.source,0,0);
     state.resultUrl=output.toDataURL("image/png");
     resultStatus("Background transparan · diproses lokal di perangkat · PNG.");
    }else if(tab==="editor"&&action==="replace-background"){
     await removePassportBackground();
     output.width=w;output.height=h;out.fillStyle=$("bg").value;out.fillRect(0,0,w,h);out.drawImage(state.source,0,0);
     state.resultUrl=output.toDataURL("image/png");
     resultStatus("Background diganti dengan warna pilihan · diproses lokal.");
    }else if(tab==="editor"&&["remove-object","outfit","product"].includes(action)){
     throw new Error("Fitur ini memerlukan AI generatif. Pilih OpenAI atau Gemini, atau gunakan alat lokal yang tersedia.");
    }else if(tab==="restore"&&["colorize","repair-face"].includes(action)){
     throw new Error("Pewarnaan foto dan rekonstruksi wajah memerlukan model generatif. Pilih OpenAI atau Gemini.");
    }else{
     const scale=tab==="editor"&&action==="upscale"?2:1;
     output.width=Math.min(4096,Math.round(w*scale));output.height=Math.min(4096,Math.round(h*scale));
     const filters={retouch:"brightness(1.04) contrast(1.04) saturate(1.03)",upscale:"contrast(1.04) saturate(1.02)",restore:"contrast(1.12) brightness(1.04) saturate(1.06)",enhance:"contrast(1.12) brightness(1.04) saturate(1.06)"};
     const category=$("aiCategory")?.value||"";
     const portraitFilter=category==="newborn"?"brightness(1.08) saturate(.92)":category==="prewedding"?"brightness(1.04) contrast(1.05) saturate(1.08)":category==="family"?"brightness(1.05) saturate(1.08)":category==="maternity"?"brightness(1.07) saturate(.96)":category==="graduation"?"contrast(1.08) saturate(1.04)":category==="balinese"?"contrast(1.08) saturate(1.12)":"contrast(1.06) brightness(1.03)";
     const creative=$("creativeStyle")?.value||"";
     const creativeFilter=creative.includes("3D")?"saturate(1.25) contrast(1.08)":creative.includes("fantasy")?"saturate(1.2) brightness(1.06)":creative.includes("cinematic")?"contrast(1.16) saturate(.88)":creative.includes("high fashion")?"contrast(1.12) saturate(.92)":"brightness(1.04) contrast(1.05)";
     out.filter=tab==="creative"?creativeFilter:tab==="ai"?portraitFilter:(filters[action]||"none");
     out.imageSmoothingEnabled=true;out.imageSmoothingQuality="high";out.drawImage(state.source,0,0,output.width,output.height);
     state.resultUrl=output.toDataURL("image/png");
     resultStatus("Selesai · pemrosesan lokal · "+output.width+" × "+output.height+" px. Ini filter, bukan edit generatif.");
    }
   }
   state.resultBlob=null;state.photoReady=false;state.sheetReady=false;state.showOriginal=false;
   $("originalPreview")?.remove();canvas.hidden=true;$("aiResult").src=state.resultUrl;$("aiResult").hidden=false;$("empty").hidden=true;
   $("downloadResult").disabled=false;$("saveGallery").disabled=false;$("compareBtn").disabled=false;$("useAsSource").hidden=false;
   status(provider==="local"?"Selesai diproses langsung di perangkat. Foto tidak dikirim ke penyedia AI.":"Selesai diproses dengan "+(provider==="openai"?"OpenAI":"Gemini")+".");
  }catch(error){status(error.message||"Pemrosesan gagal.");}
  finally{button.disabled=false;button.textContent="✦ Proses Foto";}
 }
 $("aiProvider")?.addEventListener("change",()=>{
  const p=$("aiProvider").value;
  $("engineHint").textContent=p==="local"?"Gratis. Foto diproses di browser dan tidak dikirim ke server AI.":p==="openai"?"Foto dikirim ke OpenAI. Penggunaan API dapat dikenai biaya dan memerlukan billing aktif.": "Foto dikirim ke Google Gemini. Penggunaan API mengikuti kuota dan billing Google.";
  $("runAI").textContent=p==="local"?"✦ Proses Gratis di Perangkat":"✦ Proses dengan "+(p==="openai"?"OpenAI":"Gemini");
 });
 async function checkEngineStatus(){
  try{
   const r=await fetch("/api/photo-studio",{cache:"no-store"}),d=await r.json();
   if(!r.ok)throw new Error(d.error||"Status tidak tersedia.");
   const mark=v=>v?"Siap dikonfigurasi":"Belum ada API key";
   $("engineStatus").textContent="OpenAI: "+mark(d.providers?.openai)+" · Gemini: "+mark(d.providers?.gemini)+" · Local: aktif";
  }catch{$("engineStatus").textContent="Status API belum dapat diperiksa. Local AI tetap tersedia.";}
 }
 $("runAI").addEventListener("click",processAI);
 async function galleryDB(){
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open("chedar-photo-studio",1);
   req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains("photos"))db.createObjectStore("photos",{keyPath:"id",autoIncrement:true});};
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
 }
 async function saveToGallery(){
  try{
   const blob=state.resultUrl?await (await fetch(state.resultUrl)).blob():await getCurrentBlob();
   const db=await galleryDB(),tx=db.transaction("photos","readwrite");
   tx.objectStore("photos").add({blob,name:state.sourceName+"-"+state.tab+"-"+Date.now()+(state.resultUrl?".webp":".png"),createdAt:Date.now(),kind:state.tab});
   tx.oncomplete=()=>{db.close();resultStatus("Hasil tersimpan di galeri perangkat ini.");};
   tx.onerror=()=>{db.close();resultStatus("Gagal menyimpan ke galeri.");};
  }catch{resultStatus("Penyimpanan galeri tidak tersedia di browser ini.");}
 }
 $("saveGallery").addEventListener("click",saveToGallery);
 async function renderGallery(){
  const grid=$("galleryGrid");grid.innerHTML="";
  try{
   const db=await galleryDB(),tx=db.transaction("photos","readonly"),req=tx.objectStore("photos").getAll();
   req.onsuccess=()=>{
    const items=req.result.sort((a,b)=>b.createdAt-a.createdAt);
    if(!items.length){grid.innerHTML='<p class="hint">Belum ada foto tersimpan.</p>';return;}
    items.forEach(item=>{
     const url=URL.createObjectURL(item.blob),card=document.createElement("div");card.className="gallery-item";
     const img=document.createElement("img");img.src=url;img.alt=item.name;
     const label=document.createElement("small");label.textContent=new Date(item.createdAt).toLocaleString("id-ID");
     const dl=document.createElement("button");dl.className="btn";dl.textContent="Unduh";dl.addEventListener("click",()=>downloadBlob(item.blob,item.name));
     card.append(img,label,dl);grid.append(card);
    });
    $("galleryStatus").textContent=items.length+" foto tersimpan di perangkat ini.";
   };
   req.onerror=()=>{$("galleryStatus").textContent="Tidak dapat membaca galeri."};
   tx.oncomplete=()=>db.close();
  }catch{$("galleryStatus").textContent="Browser tidak mendukung penyimpanan lokal.";}
 }
 $("clearGallery").addEventListener("click",async()=>{
  if(!confirm("Hapus semua foto dari galeri di perangkat ini?"))return;
  try{const db=await galleryDB(),tx=db.transaction("photos","readwrite");tx.objectStore("photos").clear();tx.oncomplete=()=>{db.close();renderGallery();};}catch{$("galleryStatus").textContent="Gagal menghapus galeri.";}
 });
 async function checkAuth(){
  try{
   const r=await fetch("/api/admin-auth",{cache:"no-store"}),d=await r.json();
   if(d.authenticated){$("appView").hidden=false;$("loginView").hidden=true;setTab("passport");checkEngineStatus();}
   else{$("appView").hidden=true;$("loginView").hidden=false;}
  }catch{$("appView").hidden=true;$("loginView").hidden=false;$("loginStatus").textContent="Tidak dapat memeriksa sesi admin.";}
 }
 $("loginBtn").addEventListener("click",async()=>{
  $("loginBtn").disabled=true;$("loginStatus").textContent="Memeriksa login…";
  try{
   const r=await fetch("/api/admin-auth",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"login",email:$("loginEmail").value,password:$("loginPassword").value})});
   const d=await r.json();if(!r.ok)throw new Error(d.error||"Login gagal.");
   $("loginPassword").value="";await checkAuth();
  }catch(e){$("loginStatus").textContent=e.message;}
  finally{$("loginBtn").disabled=false;}
 });
 $("makePhoto").disabled=true;$("makeSheet").disabled=true;$("downloadResult").disabled=true;$("saveGallery").disabled=true;$("compareBtn").disabled=true;
 checkAuth();
})();