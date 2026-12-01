(() => {
 const $ = id => document.getElementById(id);
 const file = $("photoFile"), make = $("makePhoto"), canvas = $("resultCanvas"), ctx = canvas.getContext("2d");
 const sheet = $("sheetCanvas"), sheetCtx = sheet.getContext("2d");
 let image = null, photoReady = false, sheetReady = false;
 const dims = {"2x3":[2,3],"3x4":[3,4],"4x6":[4,6]};
 const px = (cm,dpi) => Math.round(cm/2.54*dpi);
 function status(message, sheetMessage) { $("status").textContent = message; if(sheetMessage) $("sheetStatus").textContent = sheetMessage; }
 function drawCover(context, img, x, y, w, h) {
   const scale = Math.max(w/img.width,h/img.height), sw=w/scale, sh=h/scale;
   const sx=(img.width-sw)/2, sy=(img.height-sh)/2;
   context.drawImage(img,sx,sy,sw,sh,x,y,w,h);
 }
 function updateCopyOptions() {
   const [wcm,hcm]=dims[$("size").value], paper=$("paper").value;
   const paperW=paper==="a4"?21:10.2, paperH=paper==="a4"?29.7:15.2, gap=.3;
   const cols=Math.max(0,Math.floor((paperW-gap)/(wcm+gap)));
   const rows=Math.max(0,Math.floor((paperH-gap)/(hcm+gap)));
   const max=Math.min(36,cols*rows);
   const values=[1,2,4,6,8,9,12,16,20,24,30,36].filter(n=>n<=max);
   const select=$("copies"), old=Number(select.value);
   select.innerHTML=values.map(n=>'<option value="'+n+'">'+n+'</option>').join("");
   select.value=String(values.includes(old)?old:(values.includes(8)?8:(values[values.length-1]||1)));
 }
 function buildPhoto() {
   if(!image) return;
   const [wcm,hcm] = dims[$("size").value], dpi=Number($("dpi").value);
   canvas.width=px(wcm,dpi); canvas.height=px(hcm,dpi);
   ctx.fillStyle=$("bg").value; ctx.fillRect(0,0,canvas.width,canvas.height);
   drawCover(ctx,image,0,0,canvas.width,canvas.height);
   canvas.hidden=false; $("empty").hidden=true;
   photoReady=true; sheetReady=false;
   $("downloadPhoto").disabled=false; $("makeSheet").disabled=false; $("downloadSheet").disabled=true;
   status("Pas foto berhasil dibuat: "+wcm+" × "+hcm+" cm · "+dpi+" DPI.","Lembar cetak belum dibuat.");
 }
 file.addEventListener("change", () => {
   const f=file.files?.[0]; if(!f) return;
   if(!f.type.startsWith("image/")) { status("File harus berupa gambar."); return; }
   const url=URL.createObjectURL(f), img=new Image();
   img.onload=()=>{image=img;make.disabled=false;buildPhoto();URL.revokeObjectURL(url);};
   img.onerror=()=>status("Foto tidak dapat dibuka. Coba file gambar lain.");
   img.src=url;
 });
 make.addEventListener("click",buildPhoto);
 ["size","dpi","bg"].forEach(id=>$(id).addEventListener("change",()=>{if(id==="size")updateCopyOptions();if(image)buildPhoto();}));\n $("paper").addEventListener("change",updateCopyOptions);\n updateCopyOptions();
 $("reset").addEventListener("click",()=>{file.value="";image=null;photoReady=false;sheetReady=false;make.disabled=true;canvas.hidden=true;sheet.hidden=true;$("empty").hidden=false;$("downloadPhoto").disabled=true;$("makeSheet").disabled=true;$("downloadSheet").disabled=true;status("Upload foto untuk memulai.","JPG resolusi cetak dapat diunduh setelah foto dibuat.");});
 function download(c,name){const a=document.createElement("a");a.href=c.toDataURL("image/jpeg",.96);a.download=name;a.click();}
 $("downloadPhoto").addEventListener("click",()=>{if(photoReady)download(canvas,"chedar-pas-foto-"+$("size").value+".jpg");});
 $("makeSheet").addEventListener("click",()=>{
   if(!photoReady)return;
   const paper=$("paper").value, dpi=Number($("dpi").value), copies=Number($("copies").value);
   const paperWcm=paper==="a4"?21:10.2, paperHcm=paper==="a4"?29.7:15.2, gapCm=.3;
   const [photoWcm,photoHcm]=dims[$("size").value];
   const maxCols=Math.floor((paperWcm-gapCm)/(photoWcm+gapCm));
   const maxRows=Math.floor((paperHcm-gapCm)/(photoHcm+gapCm));
   if(copies>maxCols*maxRows){status("Jumlah salinan melebihi kapasitas kertas. Kurangi jumlah foto.","Maksimal untuk ukuran ini: "+(maxCols*maxRows)+" foto.");return;}
   const width=px(paperWcm,dpi), height=px(paperHcm,dpi), gap=px(gapCm,dpi);
   sheet.width=width;sheet.height=height;sheetCtx.fillStyle="#fff";sheetCtx.fillRect(0,0,width,height);
   const cols=maxCols, rows=Math.ceil(copies/cols), drawW=canvas.width, drawH=canvas.height;
   const usedH=rows*drawH+(rows-1)*gap, startY=Math.round((height-usedH)/2);
   const usedCols=Math.min(cols,copies), usedW=usedCols*drawW+(usedCols-1)*gap, startX=Math.round((width-usedW)/2);
   for(let i=0;i<copies;i++){const col=i%cols,row=Math.floor(i/cols),x=startX+col*(drawW+gap),y=startY+row*(drawH+gap);sheetCtx.drawImage(canvas,x,y,drawW,drawH);}
   sheet.hidden=false;sheetReady=true;$("downloadSheet").disabled=false;
   status("Lembar cetak siap: "+paper.toUpperCase()+" · "+copies+" salinan.","Lembar cetak dibuat pada "+(dpi)+" DPI.");
 });
 $("downloadSheet").addEventListener("click",()=>{if(sheetReady)download(sheet,"chedar-lembar-cetak-"+$("paper").value+".jpg");});
 document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{
   document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b===btn));
   if(btn.dataset.tab!=="passport"){status(btn.textContent+" akan dibangun pada tahap berikutnya.","Fitur ini belum aktif pada preview pertama.");}
   else status(image?"Pas foto siap diedit.":"Upload foto untuk memulai.");
 }));
})();