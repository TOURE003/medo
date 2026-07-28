import * as FileSystem from 'expo-file-system/legacy';
import axios from 'axios';
import Back from "@/api/api";



export async function uploadToScrodoCloud(fileUri, originalName, onProgress?: (porcent: number) => void) {

  let cle
  const reponse = await Back.appel("cle", { cle: "uploadToScrodoCloud" }, false)
  if (!reponse.response.data) {
    return
  }
  cle = reponse.response.data.cle
  const CLOUDFLARE_WORKER_URL = cle.URL;
  const AUTH_SECRET = cle.SECRET;

  if (!(await Back.pingInter(5000))) {
    return { isOnline: false, success: false, fileName: null, url: null };
  }

  try {
    const extension = originalName.split(".").pop().toLowerCase();
    const cleanName = originalName.split(".")[0].replace(/\s+/g, "_");
    const fileName = `${Date.now()}-${cleanName}.${extension}`;

    const base64 = await FileSystem.readAsStringAsync(fileUri, {
      encoding: "base64",
    });

    // ✅ Conversion base64 → Uint8Array sans atob() (plus fiable pour les binaires)
    console.log("Conversion base64 → Uint8Array sans atob() (plus fiable pour les binaires)")
    const binaryData = base64ToUint8Array(base64);

    //console.log("Envoie 000 du fichier")
    let uploadResponse = await axios.put(
      `${CLOUDFLARE_WORKER_URL}/?file=${fileName}`,
      binaryData,
      {
        headers: {
          "Content-Type": getMimeType(extension),
          Authorization: `Bearer ${AUTH_SECRET}`,
          "Content-Length": binaryData.byteLength,
        },
        onUploadProgress: (progressEvent) => {
          try {
            if (progressEvent.total) {
              const percent = (progressEvent.loaded / 1.67) / progressEvent.total;

              onProgress?.(Math.min(percent, 0.99));
            }
          } catch (error) {
            console.log(error)
          }
        },
        maxBodyLength: Infinity,  // ✅ Pas de limite de taille
        maxContentLength: Infinity,
        //timeout: 10000,
      }
    );


    //console.log("reponse cloudflare")
    //onProgress?.(1)
    if (uploadResponse.status === 200) {
      return { isOnline: true, success: true, fileName, url: `${CLOUDFLARE_WORKER_URL}/?file=${fileName}` };
    }



    return { isOnline: true, success: false, url: null };

  } catch (error) {

    console.error("Erreur 00 upload:", error);
    return { success: false, error: error.message, isOnline: true, url: null };
  }
};

// ✅ Conversion base64 → Uint8Array sans atob()
function base64ToUint8Array(base64: string): Uint8Array {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const lookup = new Uint8Array(256);
  for (let i = 0; i < chars.length; i++) lookup[chars.charCodeAt(i)] = i;

  const len = base64.length;
  let bufferLength = Math.floor(len * 3 / 4);
  if (base64[len - 1] === "=") bufferLength--;
  if (base64[len - 2] === "=") bufferLength--;

  const bytes = new Uint8Array(bufferLength);
  let p = 0;

  for (let i = 0; i < len; i += 4) {
    const a = lookup[base64.charCodeAt(i)];
    const b = lookup[base64.charCodeAt(i + 1)];
    const c = lookup[base64.charCodeAt(i + 2)];
    const d = lookup[base64.charCodeAt(i + 3)];

    bytes[p++] = (a << 2) | (b >> 4);
    if (base64[i + 2] !== "=") bytes[p++] = ((b & 15) << 4) | (c >> 2);
    if (base64[i + 3] !== "=") bytes[p++] = ((c & 3) << 6) | d;
  }

  return bytes;
}

function getMimeType(extension: string): string {
  const types: Record<string, string> = {
    pdf: "application/pdf",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    doc: "application/msword",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
  };
  return types[extension] ?? "application/octet-stream";
}