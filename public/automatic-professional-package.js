/* CHEDAR AI STUDIO — Automatic Professional Production Package
 * Adds a single, low-friction production layer to the existing Generate request.
 * No extra AI/API calls, database changes, auth, quota, or provider changes.
 */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const host = $("quickStudio");
  const generate = $("quickGenerate");
  if (!host || !generate || $("chedarAutoProductionPackage")) return;

  const style = document.createElement("style");
  style.textContent = [
    "#chedarAutoProductionPackage{margin:12px 0;padding:13px;border:1px solid #b99a5a88;border-radius:14px;background:linear-gradient(145deg,#1b2a3d,#101a29);color:#edf2f8}",
    "#chedarAutoProductionPackage .apTop{display:flex;align-items:center;gap:10px}",
    "#chedarAutoProductionPackage .apIcon{display:grid;place-items:center;flex:0 0 34px;width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,#f0dba9,#c49a58);color:#17202c;font-size:17px;font-weight:900}",
    "#chedarAutoProductionPackage .apTitle{min-width:0;flex:1}",
    "#chedarAutoProductionPackage .apTitle b{display:block;color:#f0d49b;font-size:12px;letter-spacing:.045em}",
    "#chedarAutoProductionPackage .apTitle small{display:block;color:#aebdce;font-size:10px;line-height:1.4;margin-top:3px}",
    "#chedarAutoProductionPackage .apState{display:flex;align-items:center;gap:6px;color:#e5d2a6;font-size:10px;font-weight:800;white-space:nowrap}",
    "#chedarAutoProductionPackage .apState input{width:17px;height:17px;margin:0;accent-color:#d9b878}",
    "#chedarAutoProductionPackage .apDetails{display:flex;flex-wrap:wrap;gap:6px;margin:11px 0 0 44px}",
    "#chedarAutoProductionPackage .apChip{padding:5px 8px;border:1px solid #8f75454d;border-radius:20px;background:#0b1522;color:#cbd6e3;font-size:9px}",
    "#chedarAutoProductionPackage .apNote{margin:9px 0 0 44px;color:#9eafc3;font-size:10px;line-height:1.5}",
    "@media(max-width:430px){#chedarAutoProductionPackage{padding:11px}#chedarAutoProductionPackage .apTop{align-items:flex-start}#chedarAutoProductionPackage .apState{font-size:9px}#chedarAutoProductionPackage .apDetails,#chedarAutoProductionPackage .apNote{margin-left:0}}"
  ].join("");
  document.head.appendChild(style);

  const panel = document.createElement("section");
  panel.id = "chedarAutoProductionPackage";
  panel.innerHTML = [
    '<div class="apTop">',
    '<div class="apIcon" aria-hidden="true">✦</div>',
    '<div class="apTitle"><b>PAKET PRODUKSI PROFESIONAL OTOMATIS</b><small>Satu ide. AI menyusun arahan produksi lengkap di balik satu tombol.</small></div>',
    '<label class="apState"><input id="chedarAutoPackageEnabled" type="checkbox" checked> AKTIF</label>',
    '</div>',
    '<div class="apDetails" aria-label="Komponen paket otomatis">',
    '<span class="apChip">Story & pacing</span><span class="apChip">Cinematography</span><span class="apChip">Character continuity</span><span class="apChip">Lighting & color</span><span class="apChip">Dialog & audio</span><span class="apChip">Transitions</span><span class="apChip">Quality checklist</span>',
    '</div>',
    '<p class="apNote">Aktif secara default. Tidak perlu mengatur satu per satu. Semua arahan digabung ke proses AI utama agar tidak menambah panggilan API.</p>'
  ].join("");

  const director = $("chedarMovieDirector");
  if (director) director.insertAdjacentElement("beforebegin", panel);
  else generate.insertAdjacentElement("beforebegin", panel);

  const packageBrief = () => [
    "CHEDAR AUTOMATIC PROFESSIONAL PRODUCTION PACKAGE — APPLY AUTOMATICALLY TO THE ENTIRE VIDEO:",
    "1. STORY & PACING: Build a coherent cinematic narrative with a strong opening hook, clear cause-and-effect, escalating development, emotional or dramatic peak, and satisfying ending. Match pacing and scene duration to the selected video type and user's idea.",
    "2. CINEMATOGRAPHY: Direct every scene with intentional shot selection (establishing/wide/medium/close-up/detail), lens perspective, composition, subject blocking, camera movement, focus, and motivated transitions. Vary shots naturally; avoid repetitive framing and impossible camera movement.",
    "3. CHARACTER & WARDROBE CONTINUITY: Preserve the exact reference identity when a reference photo is supplied: authentic facial structure, age appearance, skin texture, hair, body proportions, outfit, accessories, and props. No beautification, face morphing, identity drift, wardrobe drift, or invented visible traits. Keep character positions, screen direction, and eyelines consistent between connected shots.",
    "4. LIGHTING & COLOR: Choose one coherent lighting design and color palette suited to the genre. Maintain believable light direction, exposure, contrast, skin tone, time of day, and color continuity across all scenes. Avoid flicker and random color shifts.",
    "5. DIALOGUE & SOUND DESIGN: Respect the user's exact dialogue when supplied; otherwise create concise, natural dialogue that fits the scene and speaker. Keep speakers distinct, assign clear turn-taking with no overlapping speech, and preserve voice descriptions. Add scene-matched sound-design directions (ambience, foley, effects, music mood, and audio transitions) as production instructions; do not claim audio has been rendered if the selected generator does not support it.",
    "6. SCENE CONTINUITY & TRANSITIONS: Ensure each scene follows logically from the previous one. Preserve location, time, props, costume, movement direction, emotional state, and action handoff. Use motivated cuts or transitions; avoid unexplained jumps, duplicated actions, or discontinuous positions.",
    "7. QUALITY CONTROL PASS: Before finalizing prompts, self-check scene clarity, anatomy, hands, facial consistency, object integrity, composition, lighting, dialogue attribution, timing, and prompt contradictions. Rewrite weak or conflicting directions within the same generation request. Do not invent that a rendered video was inspected; this is a prompt-level preflight checklist.",
    "8. DELIVERY: Produce a complete, clearly ordered scene-by-scene production blueprint with visual action, camera direction, lighting/color, dialogue and speaker, sound-design cue, transition, duration, and final copy-ready video prompt. Keep all directions practical for the selected video type and Google Flow workflow. Do not add unnecessary user decisions or extra steps."
  ].join("\n");
  const merge = (base, block) => {
    const tag = "CHEDAR AUTOMATIC PROFESSIONAL PRODUCTION PACKAGE — APPLY AUTOMATICALLY TO THE ENTIRE VIDEO:";
    const kept = String(base || "").split(/\n\s*\n/).filter(part => !part.trim().startsWith(tag));
    return kept.concat(block).filter(Boolean).join("\n\n");
  };

  // Capture before the existing Generate handler reads the form values.
  generate.addEventListener("click", () => {
    if (!$("chedarAutoPackageEnabled")?.checked) return;
    const extra = $("extra");
    if (extra) extra.value = merge(extra.value, packageBrief());
    window.ChedarAutomaticProductionPackage = { enabled: true, brief: packageBrief };
  }, true);

  window.ChedarAutomaticProductionPackage = {
    enabled: true,
    brief: packageBrief
  };
})();
