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
 ["size","dpi","bg"].forEach(id=>$(id).addEventListener("change",()=>{if(image)buildPhoto();}));
 $("reset").addEventListener("click",()=>{file.value="";image=null;photoReady=false;sheetReady=false;make.disabled=true;canvas.hidden=true;sheet.hidden=true;$("empty").hidden=false;$("downloadPhoto").disabled=true;$("makeSheet").disabled=true;$("downloadSheet").disabled=true;status("Upload foto untuk memulai.","JPG resolusi cetak dapat diunduh setelah foto dibuat.");});
 function download(c,name){const a=document.createElement("a");a.href=c.toDataURL("image/jpeg",.96);a.download=name;a.click();}
 $("downloadPhoto").addEventListener("click",()=>{if(photoReady)download(canvas,"chedar-pas-foto-"+$("size").value+".jpg");});
 $("makeSheet").addEventListener("click",()=>{
   if(!photoReady)return;
   const paper=$("paper").value, dpi=Number($("dpi").value), copies=Number($("copies").value);
   const width=paper==="a4"?px(21,dpi):px(10.2,dpi), height=paper==="a4"?px(29.7,dpi):px(15.2,dpi);
   sheet.width=width;sheet.height=height;sheetCtx.fillStyle="#fff";sheetCtx.fillRect(0,0,width,height);
   const cols=paper==="a4"?4:2, rows=Math.ceil(copies/cols), gap=px(.3,dpi);
   const cellW=Math.floor((width-gap*(cols+1))/cols), cellH=Math.floor((height-gap*(rows+1))/rows);
   const ratio=canvas.width/canvas.height;
   let drawW=cellW,drawH=drawW/ratio;if(drawH>cellH){drawH=cellH;drawW=drawH*ratio;}
   for(let i=0;i<copies;i++){const col=i%cols,row=Math.floor(i/cols),x=gap+col*(cellW+gap)+(cellW-drawW)/2,y=gap+row*(cellH+gap)+(cellH-drawH)/2;sheetCtx.drawImage(canvas,x,y,drawW,drawH);}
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