/* CHEDAR AI STUDIO — Narasi & Dialog popup */
(() => {
  const init = () => {
    const panel = document.getElementById("voiceControlPanel");
    const workspace = document.getElementById("quickStudio");
    if (!panel || !workspace || document.getElementById("voiceControlPopup")) return;

    const style = document.createElement("style");
    style.textContent = `
      #voiceControlLauncher{cursor:pointer;border:1px solid #b99a5a70;background:linear-gradient(145deg,#1b2b40,#111a29);border-radius:16px;padding:14px;margin:0 0 14px;box-shadow:0 12px 30px #0003}
      #voiceControlLauncher h3{margin:0;color:#f0d9a6;font-size:14px;display:flex;align-items:center;gap:9px}
      #voiceControlLauncher p{margin:7px 0 0;color:#aebdce;font-size:11px}
      #voiceControlLauncher button{width:100%;text-align:left;background:transparent;border:0;color:inherit;padding:0}
      #voiceControlPopup{position:fixed;inset:0;z-index:10050;display:none;align-items:center;justify-content:center;padding:12px;background:#050a12e8;backdrop-filter:blur(9px)}
      #voiceControlPopup.open{display:flex}
      #voiceControlPopup .voiceControlDialog{width:min(720px,100%);max-height:92vh;overflow:auto;background:linear-gradient(145deg,#19283d,#0c1421);border:1px solid #c6a665;border-radius:18px;padding:15px;box-shadow:0 24px 80px #000b}
      #voiceControlPopup .voicePopupHead{position:sticky;top:-15px;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px;margin:-15px -15px 12px;padding:13px 15px;background:#111c2c;border-bottom:1px solid #b99a5a55;border-radius:18px 18px 0 0}
      #voiceControlPopup .voicePopupHead h3{margin:0;color:#f0d9a6;font-size:15px}
      #voiceControlPopup .voicePopupClose{flex:0 0 auto;background:#2a3545;border:1px solid #8e7446;color:#f0d9a6;padding:8px 12px}
      #voiceControlPopup #voiceControlPanel{display:block!important;visibility:visible!important}
      #voiceControlPopup #voiceControlPanel>h3{display:none}
      @media(max-width:600px){#voiceControlPopup{padding:7px}#voiceControlPopup .voiceControlDialog{max-height:94vh;padding:12px}#voiceControlPopup .voicePopupHead{top:-12px;margin:-12px -12px 10px;padding:11px 12px}}
    `;
    document.head.appendChild(style);

    const launcher = document.createElement("section");
    launcher.className = "panel";
    launcher.id = "voiceControlLauncher";
    launcher.innerHTML = '<button type="button" id="openVoiceControlPopup" aria-haspopup="dialog" aria-controls="voiceControlPopup"><h3><span class="num">07</span> Narasi &amp; Dialog Karakter</h3><p>Tekan untuk membuka pengaturan narasi, suara narator, dan dialog hingga 4 karakter.</p></button>';

    const overlay = document.createElement("div");
    overlay.id = "voiceControlPopup";
    overlay.innerHTML = '<section class="voiceControlDialog" role="dialog" aria-modal="true" aria-labelledby="voiceControlPopupTitle"><div class="voicePopupHead"><h3 id="voiceControlPopupTitle">07 · NARASI &amp; DIALOG KARAKTER</h3><button type="button" class="voicePopupClose" id="closeVoiceControlPopup">Tutup ✕</button></div></section>';
    const dialog = overlay.querySelector(".voiceControlDialog");
    dialog.appendChild(panel);
    document.body.appendChild(overlay);

    const quickForm = workspace.querySelector(".quickStudio") || workspace;
    quickForm.appendChild(launcher);

    const open = () => { overlay.classList.add("open"); document.body.style.overflow="hidden"; };
    const close = () => { overlay.classList.remove("open"); document.body.style.overflow=""; };
    document.getElementById("openVoiceControlPopup").addEventListener("click",open);
    document.getElementById("closeVoiceControlPopup").addEventListener("click",close);
    overlay.addEventListener("click",event=>{if(event.target===overlay)close();});
    document.addEventListener("keydown",event=>{if(event.key==="Escape"&&overlay.classList.contains("open"))close();});
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
