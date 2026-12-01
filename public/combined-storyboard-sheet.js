/* CHEDAR AI STUDIO — One-image storyboard contact sheet prompt */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let currentProject = null;
  const style = document.createElement("style");
  style.textContent = `
    .combinedStoryboardPanel{margin:0 0 14px;padding:14px;border:1px solid #c6a05b88;border-radius:14px;background:linear-gradient(145deg,#172335,#0b1421);color:#f2ead9}
    .combinedStoryboardPanel h4{margin:0 0 6px;color:#f0d49b;font-size:13px}
    .combinedStoryboardPanel p{margin:0 0 10px;color:#aebdd0;font-size:11px;line-height:1.55}
    .combinedStoryboardPanel .combinedStoryboardActions{display:flex;flex-wrap:wrap;gap:8px}
    .combinedStoryboardPanel textarea{width:100%;min-height:190px;margin-top:10px;padding:10px;border:1px solid #465a72;border-radius:9px;background:#080f1b;color:#f5f1e8;font:12px/1.5 system-ui,sans-serif;resize:vertical}
    .combinedStoryboardPanel .combinedStoryboardStatus{display:block;min-height:16px;margin-top:7px;color:#e8cf98;font-size:10px}
    @media(max-width:420px){.combinedStoryboardPanel .combinedStoryboardActions button{flex:1}}
  `;
  document.head.appendChild(style);

  function makePrompt(project) {
    const scenes = Array.isArray(project?.scenes) ? project.scenes : [];
    if (!scenes.length) return "";
    const count = scenes.length;
    const columns = count <= 4 ? 2 : count <= 9 ? 3 : 4;
    const rows = Math.ceil(count / columns);
    const ratio = count <= 4 ? "16:9" : "16:9 wide contact sheet";
    const characterLock = String(project.globalCharacterLock || "Pertahankan karakter utama yang sama pada seluruh panel.");
    const sceneBlocks = scenes.map((scene, index) =>
      "PANEL " + String(index + 1).padStart(2, "0") + " — SCENE " + (scene.number || index + 1) +
      " (" + (scene.timecode || "") + ")\n" +
      String(scene.imagePrompt || scene.visual || scene.purpose || "Visual adegan sesuai perkembangan cerita.").trim()
    );
    return [
      "BUAT SATU GAMBAR STORYBOARD UTUH, BUKAN KUMPULAN FILE TERPISAH.",
      "Buat satu lembar storyboard sinematik berbentuk contact sheet dengan " + count + " panel, tersusun rapi dalam grid " + columns + " kolom × " + rows + " baris. Kanvas " + ratio + ".",
      "URUTAN WAJIB: baca panel dari kiri ke kanan, lalu dari atas ke bawah. Setiap scene harus mendapat tepat satu panel. Jangan menghilangkan, menggandakan, menukar, atau menggabungkan isi antar-scene.",
      "KONSISTENSI: " + characterLock,
      "Pertahankan wajah, usia, bentuk tubuh, gaya rambut, pakaian, aksesori, palet warna, lokasi yang berulang, serta gaya sinematografi yang sama di semua panel. Setiap panel menampilkan momen berbeda sesuai adegannya.",
      "TATA LETAK: semua panel berukuran sama, batas/gutter tipis dan rapi, tidak saling tumpang tindih, komposisi jelas, kualitas visual sinematik realistis, detail tajam. Nomor scene kecil dan sederhana di sudut panel; jangan membuat judul atau tulisan tambahan yang tidak diminta.",
      "JANGAN membuat kolase acak, panel miring, panel terpotong, bingkai dekoratif besar, watermark, teks acak, atau karakter yang berubah wajah/pakaian.",
      "JUDUL PROYEK: " + String(project.title || "Storyboard").trim(),
      "RINCIAN SETIAP PANEL:",
      sceneBlocks.join("\n\n")
    ].join("\n\n");
  }

  function render(project) {
    if (!project?.scenes?.length) return;
    currentProject = project;
    const host = $("storyboardView");
    if (!host) return;
    let panel = $("combinedStoryboardPanel");
    if (!panel) {
      panel = document.createElement("section");
      panel.id = "combinedStoryboardPanel";
      panel.className = "combinedStoryboardPanel";
      panel.innerHTML = '<h4>▦ STORYBOARD GABUNGAN · SATU GAMBAR</h4>' +
        '<p>Susun seluruh scene menjadi satu lembar storyboard berbentuk grid. Prompt ini mempertahankan urutan dan arahan visual setiap adegan.</p>' +
        '<div class="combinedStoryboardActions"><button type="button" class="gold small" data-build>✦ Buat prompt gabungan</button><button type="button" class="secondary small" data-copy disabled>Salin prompt</button><button type="button" class="secondary small" data-download disabled>Unduh TXT</button></div>' +
        '<textarea data-prompt readonly placeholder="Tekan “Buat prompt gabungan” untuk menyusun semua scene menjadi satu gambar storyboard..."></textarea>' +
        '<small class="combinedStoryboardStatus" data-status></small>';
      host.prepend(panel);
      const output = panel.querySelector("[data-prompt]");
      const copy = panel.querySelector("[data-copy]");
      const download = panel.querySelector("[data-download]");
      panel.querySelector("[data-build]").addEventListener("click", () => {
        const prompt = makePrompt(currentProject);
        output.value = prompt;
        copy.disabled = download.disabled = !prompt;
        panel.querySelector("[data-status]").textContent = currentProject.scenes.length + " scene sudah disusun menjadi satu prompt gambar storyboard.";
      });
      copy.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(output.value);
          panel.querySelector("[data-status]").textContent = "Prompt storyboard gabungan berhasil disalin.";
        } catch {
          output.focus(); output.select();
          panel.querySelector("[data-status]").textContent = "Pilih teks lalu salin secara manual.";
        }
      });
      download.addEventListener("click", () => {
        const blob = new Blob([output.value], {type:"text/plain;charset=utf-8"});
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = "chedar-storyboard-gabungan.txt";
        document.body.appendChild(a); a.click(); a.remove();
        URL.revokeObjectURL(url);
        panel.querySelector("[data-status]").textContent = "File prompt storyboard diunduh.";
      });
    }
  }

  window.ChedarCombinedStoryboard = {render};
  const observe = () => {
    const host = $("storyboardView");
    if (!host || !window.MutationObserver) return;
    new MutationObserver(() => {
      if (currentProject?.scenes?.length && !$("combinedStoryboardPanel")) render(currentProject);
    }).observe(host, {childList:true});
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", observe, {once:true});
  else observe();
})();