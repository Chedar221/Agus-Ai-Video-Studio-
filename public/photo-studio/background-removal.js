import { env, pipeline } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2";

env.allowRemoteModels = true;
env.allowLocalModels = false;
env.useBrowserCache = true;
env.backends.onnx.wasm.numThreads = 1;

let removerPromise = null;

function progressText(info) {
  if (!info || typeof info !== "object") return "Mengunduh model penghapus background gratis…";
  if (info.status === "initiate") return "Menyiapkan model penghapus background…";
  if (info.status === "download") return "Mengunduh model AI ke perangkat…";
  if (info.status === "progress") {
    const pct = Number.isFinite(info.progress) ? Math.round(info.progress) : null;
    return pct === null ? "Mengunduh model AI ke perangkat…" : "Mengunduh model AI ke perangkat… " + pct + "%";
  }
  if (info.status === "done") return "Model selesai dimuat. Menyiapkan proses foto…";
  if (info.status === "ready") return "Model siap. Memisahkan subjek dari background…";
  return "Menyiapkan model AI gratis di perangkat…";
}

async function getRemover(onProgress) {
  if (!removerPromise) {
    removerPromise = pipeline("background-removal", "Orangebot/ormbg-ONNX", {
      device: "wasm",
      dtype: "uint8",
      progress_callback: info => onProgress?.(progressText(info))
    }).catch(error => {
      removerPromise = null;
      throw error;
    });
  }
  return removerPromise;
}

async function remove(blob, onProgress) {
  if (!(blob instanceof Blob)) throw new Error("File foto tidak valid.");
  onProgress?.("Memuat model penghapus background gratis. Pemakaian pertama mengunduh model ke perangkat…");
  try {
    const model = await getRemover(onProgress);
    onProgress?.("Model siap. Memisahkan orang dari background…");
    const output = await model(blob);
    const image = Array.isArray(output) ? output[0] : output;
    if (!image || typeof image.toBlob !== "function") {
      throw new Error("Model tidak menghasilkan gambar transparan yang valid.");
    }
    const result = await image.toBlob();
    if (!result || result.type !== "image/png") {
      throw new Error("Hasil model bukan PNG transparan.");
    }
    onProgress?.("Background berhasil dipisahkan. Menyiapkan pas foto…");
    return result;
  } catch (error) {
    const message = String(error?.message || error || "");
    if (/webassembly|wasm|memory|allocate/i.test(message)) {
      throw new Error("HP kehabisan memori saat memproses foto. Coba foto dengan resolusi lebih kecil atau gunakan komputer.");
    }
    throw new Error("Penghapus background gratis gagal dijalankan: " + (message || "periksa koneksi internet dan coba lagi."));
  }
}

window.ChedarBackgroundRemoval = { remove };
