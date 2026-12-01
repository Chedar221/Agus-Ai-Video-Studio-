/* CHEDAR AI STUDIO — Per-scene dialogue editor with character voice locks */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const VOICES = [
    ["Kore","Kore — jelas dan tegas"],["Puck","Puck — ceria dan ekspresif"],
    ["Charon","Charon — berat dan tenang"],["Fenrir","Fenrir — kuat dan berenergi"],
    ["Aoede","Aoede — lembut dan hangat"],["Leda","Leda — muda dan ceria"],
    ["Orus","Orus — dewasa dan berwibawa"],["Zephyr","Zephyr — ringan dan ramah"]
  ];
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const profiles = () => {
    const count = Math.max(1, Math.min(4, Number($("dialogueCount")?.value || 1)));
    return Array.from({length:count}, (_,i) => {
      const n=i+1, name=$("speaker"+n+"Name")?.value?.trim() || (n===1?"Tokoh utama":"Tokoh "+n);
      const voice=$("speaker"+n+"Voice")?.value || "Kore";
      return {id:String(n),name,voice};
    });
  };
  const voiceLabel = value => VOICES.find(v=>v[0]===value)?.[1] || value || "Kore";
  function parseDialogue(scene, list) {
    if (Array.isArray(scene.dialogueLines) && scene.dialogueLines.length) {
      return scene.dialogueLines.map(line => ({
        speakerId:String(line.speakerId || (list.find(p=>p.name===line.speakerName)?.id) || list[0].id),
        text:String(line.text ?? "")
      }));
    }
    const raw=String(scene.dialogue || "").trim();
    if(!raw) return [{speakerId:list[0].id,text:""}];
    const lines=raw.split(/\n+/).filter(Boolean);
    return lines.map(line=>{
      const match=line.match(/^([^:：]{1,60})[:：]\s*(.*)$/);
      const found=match && list.find(p=>p.name.toLowerCase()===match[1].trim().toLowerCase());
      return {speakerId:(found||list[0]).id,text:match?match[2]:line};
    });
  }
  function voiceLockBlock(list, lines) {
    const used=[...new Set(lines.filter(x=>x.text.trim()).map(x=>x.speakerId))];
    if(!used.length) return "";
    const rows=used.map(id=>{
      const p=list.find(x=>x.id===id)||list[0];
      return p.name+" = "+p.voice+" ("+voiceLabel(p.voice)+")";
    });
    return "CHEDAR SCENE DIALOGUE LOCK — WAJIB\n"+rows.join("\n")+
      "\nGunakan identitas suara yang sama untuk karakter yang sama di seluruh scene. Jangan menukar nama, suara, pitch, aksen, atau karakter vokal. Semua giliran dialog berurutan, tanpa overlap, dengan jeda singkat minimal 0,4 detik. Hanya karakter yang disebut berbicara dan melakukan lip-sync. Dialog manual harus diucapkan persis seperti teks yang diberikan.";
  }
  function updateScene(scene, lines, list) {
    scene.dialogueLines=lines.map(line=>{
      const p=list.find(x=>x.id===line.speakerId)||list[0];
      return {speakerId:p.id,speakerName:p.name,voice:p.voice,text:String(line.text ?? "")};
    });
    scene.dialogue=scene.dialogueLines.filter(x=>x.text.trim()).map(x=>x.speakerName+": "+x.text).join("\n");
    scene.characterVoiceProfiles=list.map(p=>({id:p.id,name:p.name,voice:p.voice}));
    const base=String(scene.dialogueBaseVideoPrompt || scene.videoPrompt || "");
    const clean=base.split("\n").filter(line=>
      !/^DIALOG KARAKTER:/i.test(line.trim()) &&
      !/^PEMBICARA:/i.test(line.trim()) &&
      !/^CHEDAR SCENE DIALOGUE LOCK/i.test(line.trim()) &&
      !/^IDENTITAS SUARA TERKUNCI:/i.test(line.trim())
    ).join("\n").trim();
    scene.dialogueBaseVideoPrompt=clean;
    const dialog=scene.dialogueLines.filter(x=>x.text.trim()).map(x=>{
      const p=list.find(v=>v.id===x.speakerId)||list[0];
      return p.name+" ["+p.voice+"]: \""+x.text+"\"";
    });
    const lock=voiceLockBlock(list,scene.dialogueLines);
    const audio=dialog.length ? "DIALOG PER SCENE — URUTAN WAJIB\n"+dialog.join("\n")+
      "\nTIMING: setiap karakter berbicara bergantian, tidak bersamaan. Sisakan jeda minimal 0,4 detik. Pertahankan teks dialog manual persis, jangan parafrase atau menambahkan kata." : "";
    scene.videoPrompt=[clean,audio,lock].filter(Boolean).join("\n\n");
  }
  function syncPromptPreview(project) {
    const cards=$("videoView")?.querySelectorAll(".scene") || [];
    project.scenes.forEach((scene,index)=>{
      const prompt=cards[index]?.querySelector(".prompt");
      if(prompt) prompt.textContent=scene.videoPrompt || "";
    });
    if(typeof window.ChedarSyncSceneDialogue==="function") window.ChedarSyncSceneDialogue();
  }
  function render(project) {
    const host=$("storyboardView");
    if(!host || !project?.scenes?.length) return;
    const list=profiles();
    project.characterVoiceProfiles=list.map(p=>({id:p.id,name:p.name,voice:p.voice}));
    const cards=host.querySelectorAll(".scene");
    project.scenes.forEach((scene,index)=>{
      const card=cards[index]; if(!card) return;
      card.querySelector(".sceneDialogueEditor")?.remove();
      const lines=parseDialogue(scene,list);
      const editor=document.createElement("section");
      editor.className="sceneDialogueEditor";
      editor.innerHTML='<div class="sceneDialogueHead"><b>✦ DIALOG ADEGAN INI</b><small>Suara karakter terkunci lintas scene</small></div>'+
        '<div class="sceneDialogueRows"></div>'+
        '<div class="sceneDialogueActions"><button type="button" class="secondary small" data-add-line>＋ Tambah dialog</button><button type="button" class="ghost small" data-edit-voices>Atur profil suara</button></div>'+
        '<p class="sceneDialogueHint">Pilih karakter untuk setiap dialog. Suara mengikuti profil karakter dan otomatis sama di semua scene.</p>';
      const rows=editor.querySelector(".sceneDialogueRows");
      const drawRows=()=>{
        rows.innerHTML="";
        lines.forEach((line,lineIndex)=>{
          const p=list.find(x=>x.id===line.speakerId)||list[0];
          const row=document.createElement("div");row.className="sceneDialogueRow";
          row.innerHTML='<div class="sceneDialogueMeta"><label>Karakter</label><select data-speaker>'+list.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===line.speakerId?'selected':'')+'>'+esc(x.name)+'</option>').join("")+'</select><label>Suara karakter</label><select data-voice>'+VOICES.map(v=>'<option value="'+v[0]+'" '+(v[0]===p.voice?'selected':'')+'>'+esc(v[1])+'</option>').join("")+'</select></div>'+
            '<label>Dialog (teks manual tidak diubah)</label><textarea data-dialog rows="2" placeholder="Tulis dialog karakter ini...">'+esc(line.text)+'</textarea>'+
            '<div class="sceneDialogueRowFoot"><span class="voiceLockLabel">Suara konsisten: '+esc(p.name)+' · '+esc(p.voice)+'</span><button type="button" class="danger small" data-remove-line>Hapus baris</button></div>';
          row.querySelector("[data-speaker]").addEventListener("change",e=>{line.speakerId=e.target.value;drawRows();updateScene(scene,lines,list);syncPromptPreview(project);});
          row.querySelector("[data-voice]").addEventListener("change",e=>{
            const profile=list.find(x=>x.id===line.speakerId)||list[0];
            const target=$("speaker"+profile.id+"Voice");
            if(target){target.value=e.target.value;target.dispatchEvent(new Event("change",{bubbles:true}));}
            list.forEach(item=>{item.voice=$("speaker"+item.id+"Voice")?.value||item.voice;});
            updateScene(scene,lines,list);render(project);syncPromptPreview(project);
          });
          row.querySelector("[data-dialog]").addEventListener("input",e=>{line.text=e.target.value;updateScene(scene,lines,list);syncPromptPreview(project);});
          row.querySelector("[data-remove-line]").addEventListener("click",()=>{lines.splice(lineIndex,1);if(!lines.length)lines.push({speakerId:list[0].id,text:""});drawRows();updateScene(scene,lines,list);syncPromptPreview(project);});
          rows.appendChild(row);
        });
      };
      drawRows();
      editor.querySelector("[data-add-line]").addEventListener("click",()=>{lines.push({speakerId:list[0].id,text:""});drawRows();updateScene(scene,lines,list);syncPromptPreview(project);});
      editor.querySelector("[data-edit-voices]").addEventListener("click",()=>{$("voiceControlPanel")?.scrollIntoView({behavior:"smooth",block:"center"});});
      card.appendChild(editor);
      updateScene(scene,lines,list);
    });
    syncPromptPreview(project);
  }
  window.ChedarSceneDialogue={render};
  if(typeof window.ChedarRefreshSceneDialogue==="function") window.ChedarRefreshSceneDialogue();
})();