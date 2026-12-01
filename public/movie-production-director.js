/* CHEDAR AI STUDIO — Integrated Movie Production Director */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const host = $("quickStudio");
  if (!host || $("chedarMovieDirector")) return;

  const style = document.createElement("style");
  style.textContent = [
    "#chedarMovieDirector{margin:14px 0 0;border:1px solid #b99a5a88;border-radius:15px;background:linear-gradient(145deg,#172538,#0b1421);overflow:hidden;color:#edf2f8}",
    "#chedarMovieDirector .mdHead{padding:13px 14px;border-bottom:1px solid #b99a5a44}",
    "#chedarMovieDirector .mdHead b{display:block;color:#f0d49b;font-size:13px;letter-spacing:.06em}",
    "#chedarMovieDirector .mdHead p{margin:5px 0 0;color:#9eafc3;font-size:11px;line-height:1.5}",
    "#chedarMovieDirector .mdTabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;padding:10px 11px 0}",
    "#chedarMovieDirector .mdTab{min-height:40px;padding:8px 7px;border:1px solid #3a4d65;border-radius:9px;background:#101c2b;color:#c9d5e3;font-size:10px;font-weight:850}",
    "#chedarMovieDirector .mdTab.active{background:linear-gradient(135deg,#f0dba9,#c49a58);color:#17202c;border-color:#e6cc96}",
    "#chedarMovieDirector .mdBody{padding:12px}",
    "#chedarMovieDirector .mdPane{display:none}#chedarMovieDirector .mdPane.active{display:block}",
    "#chedarMovieDirector h4{margin:2px 0 5px;color:#f0d49b;font-size:12px}",
    "#chedarMovieDirector .mdHint{margin:0 0 11px;color:#9eafc3;font-size:10px;line-height:1.5}",
    "#chedarMovieDirector .mdGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 9px}",
    "#chedarMovieDirector .mdField{min-width:0;margin:0 0 10px}#chedarMovieDirector .mdField.full{grid-column:1/-1}",
    "#chedarMovieDirector .mdField label{display:block;margin:0 0 5px;color:#cbd6e3;font-size:10px;font-weight:800}",
    "#chedarMovieDirector input,#chedarMovieDirector select,#chedarMovieDirector textarea{box-sizing:border-box;width:100%;min-width:0;border:1px solid #40516a;border-radius:9px;background:#091320;color:#f3f5f8;padding:10px;font:13px/1.45 system-ui}",
    "#chedarMovieDirector textarea{min-height:68px;resize:vertical}",
    "#chedarMovieDirector .mdActions{display:flex;flex-wrap:wrap;gap:7px;margin-top:8px}",
    "#chedarMovieDirector .mdActions button{flex:1 1 130px;min-height:39px;padding:8px 10px;font-size:10px}",
    "#chedarMovieDirector .mdPrimary{border:0;border-radius:9px;background:linear-gradient(135deg,#f0dba9,#c49a58);color:#17202c;font-weight:900}",
    "#chedarMovieDirector .mdSecondary{border:1px solid #455a74;border-radius:9px;background:#1d2c41;color:#e5edf7;font-weight:800}",
    "#chedarMovieDirector .mdOutput{margin-top:10px;padding:10px;border:1px solid #394d65;border-radius:10px;background:#091421}",
    "#chedarMovieDirector .mdOutput label{display:block;margin-bottom:6px;color:#d9bd82;font-size:10px;font-weight:850}",
    "#chedarMovieDirector .mdOutput pre{margin:0;max-height:260px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;color:#dbe6f2;font:11px/1.6 ui-monospace,monospace}",
    "#chedarMovieDirector .mdStatus{min-height:18px;margin-top:8px;color:#aebdce;font-size:10px;line-height:1.5}",
    "#chedarMovieDirector .mdCheck{display:flex;gap:8px;align-items:center;color:#d9c99f;font-size:10px;margin:0 0 10px}",
    "#chedarMovieDirector .mdCheck input{width:auto;accent-color:#d9b878}",
    "#chedarMovieDirector .mdFxGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}",
    "#chedarMovieDirector .mdFx{display:flex;gap:7px;align-items:center;padding:8px;border:1px solid #35475e;border-radius:8px;background:#0b1725;color:#cbd6e3;font-size:10px}",
    "#chedarMovieDirector .mdFx input{width:auto;accent-color:#d9b878}",
    "@media(max-width:560px){#chedarMovieDirector .mdGrid{grid-template-columns:1fr}#chedarMovieDirector .mdField.full{grid-column:auto}#chedarMovieDirector .mdBody{padding:10px}#chedarMovieDirector .mdTabs{gap:6px;padding:9px 9px 0}#chedarMovieDirector .mdTab{font-size:9px;padding:8px 5px}}"
  ].join("");
  document.head.appendChild(style);

  const section = document.createElement("section");
  section.id = "chedarMovieDirector";
  section.innerHTML = [
    '<div class="mdHead"><b>✦ MOVIE PRODUCTION DIRECTOR</b><p>Empat alat terhubung langsung ke alur Buat Video dan hasil scene. Arahan AI ikut dalam proses generate utama, tanpa panggilan API tambahan.</p></div>',
    '<nav class="mdTabs" aria-label="Movie production tools">',
    '<button type="button" class="mdTab active" data-md-tab="director">01 · AI MOVIE DIRECTOR</button>',
    '<button type="button" class="mdTab" data-md-tab="dna">02 · CHARACTER DNA</button>',
    '<button type="button" class="mdTab" data-md-tab="storyboard">03 · ONE-CLICK STORYBOARD</button>',
    '<button type="button" class="mdTab" data-md-tab="effects">04 · CINEMATIC EFFECTS</button></nav>',
    '<div class="mdBody">',
    '<section class="mdPane active" data-md-pane="director"><h4>AI MOVIE DIRECTOR</h4><p class="mdHint">Tentukan visi penyutradaraan. Arahan ini akan dibaca AI saat tombol BUAT VIDEO dijalankan.</p>',
    '<label class="mdCheck"><input id="mdDirectorEnabled" type="checkbox" checked> Aktifkan arahan AI Movie Director</label>',
    '<div class="mdGrid">',
    '<div class="mdField"><label>STRUKTUR CERITA</label><select id="mdArc"><option>Hook → build-up → konflik → klimaks → resolusi</option><option>Misteri bertahap → petunjuk → reveal → cliffhanger</option><option>Perjalanan hero → ujian → transformasi → kemenangan</option><option>Slice of life → konflik realistis → momen emosional → penutup</option><option>Iklan: hook visual → produk → bukti visual → hero shot → CTA</option></select></div>',
    '<div class="mdField"><label>RITME PENYUTRADARAAN</label><select id="mdPacing"><option>Medium cinematic, seimbang</option><option>Slow burn, atmosferik dan emosional</option><option>Dinamis, cepat dan penuh energi</option><option>Suspense bertahap dengan jeda dramatis</option><option>Natural, dokumenter dan realistis</option></select></div>',
    '<div class="mdField"><label>BAHASA VISUAL</label><select id="mdVisual"><option>Premium cinematic photorealistic</option><option>Dark cinematic, dramatic contrast</option><option>Warm natural film look</option><option>Epic fantasy, monumental scale</option><option>Authentic handheld documentary</option><option>Polished commercial film</option></select></div>',
    '<div class="mdField"><label>ARAHAN KAMERA</label><select id="mdCamera"><option>Variasi wide, medium, close-up dan detail shot</option><option>Slow dolly, controlled orbit dan reveal shot</option><option>Dynamic tracking dan readable action coverage</option><option>Stable tripod, natural interview framing</option><option>Macro detail, slider dan hero product shot</option></select></div>',
    '<div class="mdField full"><label>ARAHAN SUTRADARA TAMBAHAN</label><textarea id="mdDirectorNotes" placeholder="Contoh: buka dengan aerial Bali saat fajar, bangun misteri perlahan, akhir scene harus punya hook..."></textarea></div>',
    '</div><div class="mdActions"><button type="button" class="mdPrimary" id="mdApplyDirector">TERAPKAN KE GENERATE VIDEO</button></div>',
    '<div class="mdOutput"><label>ARAHAN SUTRADARA AKTIF</label><pre id="mdDirectorOutput">Pilih arahan di atas lalu tekan Terapkan. Arahan akan ikut pada generate video berikutnya.</pre></div></section>',
    '<section class="mdPane" data-md-pane="dna"><h4>CHARACTER DNA LOCK</h4><p class="mdHint">Gunakan foto referensi yang sama. Isi hanya ciri yang benar-benar terlihat; jangan mengarang detail wajah.</p>',
    '<div class="mdGrid">',
    '<div class="mdField"><label>NAMA KARAKTER</label><input id="mdCharName" placeholder="Nama karakter"></div><div class="mdField"><label>PERAN</label><input id="mdCharRole" placeholder="Tokoh utama"></div>',
    '<div class="mdField full"><label>IDENTITAS WAJAH & FISIK</label><textarea id="mdCharFace" placeholder="Ciri khas wajah/fisik yang terlihat pada foto referensi..."></textarea></div>',
    '<div class="mdField full"><label>PAKAIAN & AKSESORI</label><textarea id="mdCharOutfit" placeholder="Warna, model pakaian, aksesori, detail yang harus sama..."></textarea></div>',
    '<div class="mdField full"><label>CIRI KHAS / PROPERTI</label><textarea id="mdCharProps" placeholder="Rambut, tanda khas, benda atau properti penting..."></textarea></div></div>',
    '<div class="mdActions"><button type="button" class="mdPrimary" id="mdApplyDNA">KUNCI DNA & TERAPKAN</button></div>',
    '<div class="mdOutput"><label>MASTER CHARACTER DNA</label><pre id="mdDNAOutput">Character DNA akan diterapkan ke kunci karakter, wajah, pakaian, dan kontinuitas utama.</pre></div></section>',
    '<section class="mdPane" data-md-pane="storyboard"><h4>ONE-CLICK MOVIE STORYBOARD</h4><p class="mdHint">Gabungkan seluruh scene aktif menjadi satu prompt gambar contact sheet. Prompt siap disalin ke generator gambar.</p>',
    '<div class="mdGrid"><div class="mdField"><label>GAYA STORYBOARD</label><select id="mdBoardStyle"><option>Photorealistic cinematic storyboard</option><option>Premium film concept art</option><option>Realistic production stills</option><option>Detailed black-and-white storyboard sketch</option></select></div><div class="mdField"><label>FORMAT LEMBAR</label><select id="mdBoardRatio"><option>16:9 wide contact sheet</option><option>4:3 storyboard sheet</option><option>1:1 square contact sheet</option></select></div></div>',
    '<div class="mdActions"><button type="button" class="mdPrimary" id="mdBuildBoard">✦ GABUNGKAN SEMUA SCENE</button><button type="button" class="mdSecondary" id="mdCopyBoard">SALIN PROMPT</button></div>',
    '<div class="mdOutput"><label>PROMPT STORYBOARD SATU GAMBAR</label><pre id="mdBoardOutput">Buat paket video terlebih dahulu, lalu gabungkan semua scene di sini.</pre></div></section>',
    '<section class="mdPane" data-md-pane="effects"><h4>CINEMATIC EFFECT DIRECTOR</h4><p class="mdHint">Pilih efek dan gerakan kamera. Arahan dapat diterapkan pada generate berikutnya atau seluruh scene proyek aktif.</p>',
    '<div class="mdFxGrid">',
    '<label class="mdFx"><input type="checkbox" value="Volumetric fog drifting naturally"> Kabut volumetrik</label><label class="mdFx"><input type="checkbox" value="Cinematic rain with realistic droplets"> Hujan sinematik</label>',
    '<label class="mdFx"><input type="checkbox" value="Branching lightning illuminating the environment"> Petir</label><label class="mdFx"><input type="checkbox" value="Subtle floating dust and glowing particles"> Partikel cahaya</label>',
    '<label class="mdFx"><input type="checkbox" value="Volumetric god rays through atmosphere"> God rays</label><label class="mdFx"><input type="checkbox" value="Realistic fire and drifting embers"> Api dan bara</label>',
    '<label class="mdFx"><input type="checkbox" value="Controlled cinematic explosion and debris"> Ledakan</label><label class="mdFx"><input type="checkbox" value="Subtle supernatural energy waves"> Gelombang energi</label></div>',
    '<div class="mdGrid" style="margin-top:10px"><div class="mdField"><label>GERAKAN KAMERA</label><select id="mdFxCamera"><option>Slow cinematic dolly-in</option><option>Dynamic tracking shot</option><option>Crane / aerial reveal</option><option>Controlled 180-degree orbit</option><option>Stable locked-off dramatic frame</option><option>Handheld controlled movement</option></select></div><div class="mdField"><label>INTENSITAS</label><select id="mdFxIntensity"><option>Subtle and natural</option><option selected>Medium cinematic</option><option>Epic and dramatic</option></select></div><div class="mdField full"><label>KONTEKS SCENE / BATASAN</label><textarea id="mdFxNotes" placeholder="Jelaskan momen efek muncul dan hal yang tidak boleh berubah...">Pertahankan wajah, pakaian, anatomi, lokasi, arah cahaya, dan kontinuitas karakter. Efek tidak boleh menutupi subjek utama.</textarea></div></div>',
    '<div class="mdActions"><button type="button" class="mdPrimary" id="mdApplyFX">TERAPKAN KE SEMUA SCENE</button><button type="button" class="mdSecondary" id="mdBuildFX">BUAT ARAHAN VFX</button></div>',
    '<div class="mdOutput"><label>CINEMATIC VFX DIRECTION</label><pre id="mdFXOutput">Pilih efek visual untuk membuat arahan VFX.</pre></div></section>',
    '<div class="mdStatus" id="mdStatus" role="status">Fitur siap. Generate video tetap memakai alur utama CHEDAR AI STUDIO.</div>',
    '</div>'
  ].join("");
  const generateButton = $("quickGenerate");
  const durationField = host.querySelector(".quickDurationField");
  if (durationField) durationField.insertAdjacentElement("beforebegin", section);
  else if (generateButton?.parentElement) generateButton.insertAdjacentElement("beforebegin", section);
  else host.appendChild(section);

  // Guided order: video type first, story idea second, creative controls next,
  // and the existing Generate Video button remains the final production action.
  const typeField = $("videoTypeToggle")?.closest(".field");
  const ideaPanel = $("quickIdeaPanel");
  if (typeField && ideaPanel && typeField.parentElement === host && ideaPanel.parentElement === host) {
    typeField.insertAdjacentElement("afterend", ideaPanel);
  }
  const workflow = document.createElement("div");
  workflow.className = "mdWorkflowSteps";
  workflow.innerHTML = '<span class="mdStep active"><b>1</b> JENIS VIDEO</span><i></i><span class="mdStep"><b>2</b> IDE VIDEO</span><i></i><span class="mdStep"><b>3</b> PENGATURAN</span><i></i><span class="mdStep final"><b>4</b> BUAT VIDEO</span>';
  const lead = host.querySelector(".quickLead");
  if (lead) lead.insertAdjacentElement("afterend", workflow);
  const workflowStyle = document.createElement("style");
  workflowStyle.textContent = ".mdWorkflowSteps{display:flex;align-items:center;gap:5px;overflow-x:auto;padding:10px 9px;margin:0 0 12px;border:1px solid #b99a5a55;border-radius:11px;background:#0b1421}.mdWorkflowSteps .mdStep{display:flex;align-items:center;gap:5px;white-space:nowrap;color:#b9c5d4;font-size:9px;font-weight:850}.mdWorkflowSteps .mdStep b{display:grid;place-items:center;width:21px;height:21px;border-radius:50%;background:#29394f;color:#e8d09e;font-size:10px}.mdWorkflowSteps .mdStep.active b,.mdWorkflowSteps .mdStep.final b{background:linear-gradient(135deg,#f0dba9,#c49a58);color:#17202c}.mdWorkflowSteps i{height:1px;min-width:12px;flex:1;background:#6e5b3a}";
  document.head.appendChild(workflowStyle);

  const marker = label => "CHEDAR " + label + " — WAJIB";
  const mergeBlock = (base, label, block) => {
    const tag = marker(label);
    const kept = String(base || "").split(/\n\s*\n/).filter(part => !part.trim().startsWith(tag));
    return kept.concat(tag + "\n" + String(block || "").trim()).filter(Boolean).join("\n\n");
  };
  const status = message => { $("mdStatus").textContent = message; };
  const directorBrief = () => [
    "AI MOVIE DIRECTOR PASS:",
    "Struktur: " + $("mdArc").value,
    "Ritme: " + $("mdPacing").value,
    "Bahasa visual: " + $("mdVisual").value,
    "Bahasa kamera: " + $("mdCamera").value,
    "Arahan khusus: " + ($("mdDirectorNotes").value.trim() || "Pilih shot, blocking, lensa, gerak kamera dan transisi berdasarkan kebutuhan dramatik tiap scene."),
    "Buat perkembangan cerita yang memiliki sebab-akibat, eskalasi emosi, variasi shot, kesinambungan ruang, dan resolusi kuat pada scene terakhir. Jangan mengulang komposisi yang sama tanpa alasan."
  ].join("\n");
  const effectBrief = () => {
    const effects = Array.from(section.querySelectorAll('.mdFx input:checked')).map(input => input.value);
    if (!effects.length) return "";
    return [
      "CINEMATIC EFFECT DIRECTOR:",
      "Efek visual: " + effects.join("; "),
      "Gerakan kamera: " + $("mdFxCamera").value,
      "Intensitas: " + $("mdFxIntensity").value,
      "Konteks dan batasan: " + $("mdFxNotes").value.trim(),
      "Efek harus memiliki timing dan sebab-akibat fisik yang masuk akal, menyatu dengan pencahayaan serta lingkungan, tidak menutupi wajah/subjek, tidak menyebabkan flicker, morphing, atau perubahan identitas. Pertahankan kontinuitas efek antar-frame."
    ].join("\n");
  };
  const dnaBrief = () => {
    const name = $("mdCharName").value.trim();
    const role = $("mdCharRole").value.trim();
    const face = $("mdCharFace").value.trim();
    const outfit = $("mdCharOutfit").value.trim();
    const props = $("mdCharProps").value.trim();
    if (![name,role,face,outfit,props].some(Boolean)) return "";
    return [
      "MASTER CHARACTER DNA:",
      "Nama: " + (name || "Karakter utama"),
      "Peran: " + (role || "Ikuti cerita"),
      "Wajah/fisik: " + (face || "Ikuti foto referensi; jangan menebak detail yang tidak terlihat."),
      "Pakaian/aksesori: " + (outfit || "Pertahankan sesuai foto referensi."),
      "Ciri khas/properti: " + (props || "Pertahankan ciri dan properti yang tampak."),
      "IDENTITY LOCK: Gunakan foto referensi yang sama sebagai master identity reference pada setiap scene dan setiap klip. Pertahankan struktur wajah, proporsi, usia visual, warna kulit, rambut, ciri khas, kostum, aksesori dan properti. Jangan beautify, menghaluskan kulit, mengubah usia, face morphing, wardrobe drift, atau mengganti identitas. Ekspresi, pose, dan sudut kamera boleh berubah tanpa mengubah identitas. Jangan mengarang detail yang tidak terlihat."
    ].join("\n");
  };
  const applyDNA = () => {
    const value = dnaBrief();
    if (!value) { status("Isi minimal satu detail karakter sebelum mengunci DNA."); return; }
    $("mdDNAOutput").textContent = value;
    $("character").value = mergeBlock($("character").value, "CHARACTER DNA", value);
    $("faceLock").value = mergeBlock($("faceLock").value, "CHARACTER DNA", value);
    $("wardrobeLock").value = mergeBlock($("wardrobeLock").value, "CHARACTER DNA", "Pakaian, aksesori, rambut, ciri khas dan properti harus tetap sama sesuai DNA karakter berikut:\n" + value);
    $("continuity").value = mergeBlock($("continuity").value, "CHARACTER DNA", "Gunakan master character DNA yang sama pada seluruh scene. Jangan ada perubahan identitas, pakaian, rambut, atau properti.");
    const p = window.ChedarCurrentProject;
    if (p?.scenes?.length) {
      p.globalCharacterLock = mergeBlock(p.globalCharacterLock, "CHARACTER DNA", value);
      p.scenes.forEach(scene => {
        scene.imagePrompt = mergeBlock(scene.imagePrompt, "CHARACTER DNA", value);
        scene.videoPrompt = mergeBlock(scene.videoPrompt, "CHARACTER DNA", value);
      });
      syncVisibleProject(p);
    }
    status("Character DNA diterapkan ke form utama dan proyek aktif. Foto master yang sama tetap perlu dilampirkan di Google Flow.");
  };
  const applyDirector = () => {
    const value = directorBrief();
    $("mdDirectorOutput").textContent = value;
    $("extra").value = mergeBlock($("extra").value, "MOVIE DIRECTOR", value);
    status("Arahan AI Movie Director siap dipakai pada generate video berikutnya.");
  };
  const applyFXToForm = () => {
    const value = effectBrief();
    if (!value) return;
    $("extra").value = mergeBlock($("extra").value, "CINEMATIC EFFECTS", value);
    $("mdFXOutput").textContent = value;
  };
  const syncVisibleProject = p => {
    document.querySelectorAll("#videoView .scene").forEach((card,index) => {
      const output = card.querySelector(".prompt");
      if (output && p.scenes[index]) output.textContent = p.scenes[index].videoPrompt || "";
    });
    document.querySelectorAll("#imageView .scene").forEach((card,index) => {
      const output = card.querySelector(".prompt");
      if (output && p.scenes[index]) output.textContent = p.scenes[index].imagePrompt || "";
    });
    window.ChedarSyncSceneDialogue?.();
  };
  const applyFXToProject = () => {
    const value = effectBrief();
    if (!value) { status("Pilih setidaknya satu efek visual terlebih dahulu."); return; }
    applyFXToForm();
    const p = window.ChedarCurrentProject;
    if (!p?.scenes?.length) { status("Arahan VFX disimpan untuk generate berikutnya. Buat proyek video untuk menerapkannya ke semua scene."); return; }
    p.scenes.forEach(scene => {
      scene.videoPrompt = mergeBlock(scene.videoPrompt, "CINEMATIC EFFECTS", value);
      scene.imagePrompt = mergeBlock(scene.imagePrompt, "CINEMATIC EFFECTS", value);
    });
    p.cinematicEffectDirection = value;
    syncVisibleProject(p);
    status("Arahan VFX diterapkan ke prompt gambar dan video seluruh " + p.scenes.length + " scene aktif.");
  };
  const buildStoryboard = () => {
    const p = window.ChedarCurrentProject;
    if (!p?.scenes?.length) { status("Buat paket video terlebih dahulu, lalu buka Storyboard Gabungan."); return; }
    const count = p.scenes.length;
    const columns = count <= 4 ? 2 : count <= 9 ? 3 : 4;
    const rows = Math.ceil(count / columns);
    const prompt = [
      "CREATE ONE COMPLETE CINEMATIC STORYBOARD CONTACT SHEET — ONE SINGLE IMAGE, NOT SEPARATE FILES.",
      "Project: " + (p.title || "CHEDAR AI STUDIO project"),
      "Create exactly " + count + " panels in a " + columns + " columns × " + rows + " rows grid. Read left to right, top to bottom. Every panel has equal dimensions and clean thin gutters. No missing, duplicated, merged, cropped, or reordered panels.",
      "Canvas: " + $("mdBoardRatio").value + ". Visual style: " + $("mdBoardStyle").value + ".",
      "Character continuity: " + (p.globalCharacterLock || "Use the same master reference identity in every panel."),
      "Keep the same face, age appearance, body proportions, hairstyle, wardrobe, props, color palette, and cinematic world in all panels. Show a distinct moment for every scene.",
      "No random text, no watermark, no decorative frame, no extra panel, no identity drift.",
      ...p.scenes.map((scene,index) => "PANEL " + String(index+1).padStart(2,"0") + " — SCENE " + (scene.number || index+1) + " (" + (scene.timecode || "") + ")\n" + String(scene.imagePrompt || scene.visual || scene.purpose || "Visual sesuai perkembangan cerita."))
    ].join("\n\n");
    $("mdBoardOutput").textContent = prompt;
    status("Semua " + count + " scene telah dirangkai menjadi satu prompt gambar storyboard. Ini prompt siap pakai, bukan file gambar yang sudah dirender.");
  };
  const copyOutput = async id => {
    const value = $(id).textContent.trim();
    if (!value || value.includes("Buat paket video terlebih dahulu")) { status("Belum ada prompt yang dapat disalin."); return; }
    try { await navigator.clipboard.writeText(value); status("Prompt berhasil disalin."); }
    catch { status("Clipboard tidak tersedia. Tekan lama teks output untuk menyalin manual."); }
  };

  section.querySelectorAll("[data-md-tab]").forEach(button => button.addEventListener("click", () => {
    const key = button.dataset.mdTab;
    section.querySelectorAll("[data-md-tab]").forEach(item => item.classList.toggle("active", item === button));
    section.querySelectorAll("[data-md-pane]").forEach(item => item.classList.toggle("active", item.dataset.mdPane === key));
  }));
  $("mdApplyDirector").addEventListener("click", applyDirector);
  $("mdApplyDNA").addEventListener("click", applyDNA);
  $("mdBuildBoard").addEventListener("click", buildStoryboard);
  $("mdCopyBoard").addEventListener("click", () => copyOutput("mdBoardOutput"));
  $("mdBuildFX").addEventListener("click", () => {
    const value = effectBrief();
    $("mdFXOutput").textContent = value || "Pilih setidaknya satu efek visual.";
    status(value ? "Arahan VFX siap diterapkan ke proyek." : "Pilih setidaknya satu efek visual.");
  });
  $("mdApplyFX").addEventListener("click", applyFXToProject);

  // Capture phase runs before the existing Generate button handler reads getData().
  generateButton?.addEventListener("click", () => {
    if ($("mdDirectorEnabled").checked) $("extra").value = mergeBlock($("extra").value, "MOVIE DIRECTOR", directorBrief());
    const dna = dnaBrief();
    if (dna) {
      $("character").value = mergeBlock($("character").value, "CHARACTER DNA", dna);
      $("faceLock").value = mergeBlock($("faceLock").value, "CHARACTER DNA", dna);
      $("wardrobeLock").value = mergeBlock($("wardrobeLock").value, "CHARACTER DNA", "Pertahankan pakaian dan properti sesuai DNA karakter:\n" + dna);
    }
    const fx = effectBrief();
    if (fx) $("extra").value = mergeBlock($("extra").value, "CINEMATIC EFFECTS", fx);
  }, true);

  window.ChedarMovieProductionDirector = {
    applyDNA,
    applyDirector,
    applyEffects: applyFXToProject,
    buildStoryboard
  };
})();