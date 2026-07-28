import Back from "@/api/api";
import * as FileSystem from 'expo-file-system/legacy';

// ── 1. Obtenir le token OAuth ─────────────────────────────────────────────

async function getAdobeToken(CLIENT_ID0,CLIENT_SECRET0) {

 

  const CLIENT_ID = CLIENT_ID0;
  const CLIENT_SECRET = CLIENT_SECRET0;


  const res = await fetch("https://pdf-services.adobe.io/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
    }).toString(),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Token Adobe échoué : ${res.status} ${text}`);
  }

  const { access_token } = await res.json();
  return access_token;
}

// ── 2. Conversion complète ────────────────────────────────────────────────

export default async function convertDocxToPdf(uri) {
  /*const ping = await Back.pingInter(2000)
  if (!ping) {
    return {
      isOnLine: false,
      succes: false,
      error: null,
      message: "probleme de connection",
      data: null,
    };
  }*/

   let cle
  const reponse = await Back.appel("cle", { cle: "getAdobeToken" }, false)
  if (!reponse.response.data) {
     return {
      isOnLine: null,
      succes: false,
      error: null,
      message: "erreur inconue lor de la conversion adobe",
      data: null,
    };
  }
  cle = reponse.response.data.cle

  const CLIENT_ID = cle.ID;
  const CLIENT_SECRET = cle.SECRET;

  try {
    const token = await getAdobeToken(CLIENT_ID,CLIENT_SECRET);


    const headers = {
      Authorization: `Bearer ${token}`,
      "x-api-key": CLIENT_ID,
    };

    // Créer l'asset
    const assetRes = await fetch("https://pdf-services.adobe.io/assets", {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        mediaType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      }),
    });
    const { uploadUri, assetID } = await assetRes.json();

    // Uploader le fichier
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    await fetch(uploadUri, {
      method: "PUT",
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      },
      body: bytes,
    });

    // Lancer le job
    const jobRes = await fetch("https://pdf-services.adobe.io/operation/createpdf", {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ assetID }),
    });
    const jobUri = jobRes.headers.get("location");

    // Pollingijkhkh
    let downloadUri = null;
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => setTimeout(r, 2000));
      const statusRes = await fetch(jobUri, { headers });
      const status = await statusRes.json();

      if (status.status === "done") {
        downloadUri = status.asset.downloadUri;
        break;
      }
      if (status.status === "failed") {
        throw new Error("Job échoué : " + JSON.stringify(status));
      }
    }

    if (!downloadUri) throw new Error("Timeout conversion");

    // Télécharger le PDF
    const pdfRes = await fetch(downloadUri);
    const arrayBuffer = await pdfRes.arrayBuffer();
    const uint8 = new Uint8Array(arrayBuffer);
    const bin = uint8.reduce((acc, b) => acc + String.fromCharCode(b), "");
    const pdfBase64 = btoa(bin);

    const pdfUri = `${FileSystem.cacheDirectory}converted_${Date.now()}.pdf`;
    await FileSystem.writeAsStringAsync(pdfUri, pdfBase64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    return {
      isOnLine: true,
      succes: true,
      error: null,
      message: "",
      data: pdfUri,
    };

  } catch (err) {
    console.error("Erreur conversion DOCX -> PDF :", err);
    //throw err;
    return {
      isOnLine: null,
      succes: false,
      error: null,
      message: "erreur inconue lor de la conversion adobe",
      data: null,
    };
  }
}


export async function convertDocxUrlToPdf(url) {
  const lienLocalDoc = await downloadDocx(url)
  if (lienLocalDoc.success) {
    return await convertDocxToPdf(lienLocalDoc.uri)
  }
  return {
    isOnLine: null,
    succes: false,
    error: null,
    message: "erreur inconue lor de la conversion adobe",
    data: null,
  };
}


export async function downloadDocx(url: string) {
  try {
    // 🔥 Générer un nom unique
    const fileUri = `${FileSystem.cacheDirectory}doc_${Date.now()}.docx`;

    // 🔥 Télécharger le fichier
    const result = await FileSystem.downloadAsync(url, fileUri);

    // ❌ Vérifier erreur
    if (result.status !== 200) {
      throw new Error("Téléchargement échoué");
    }

    // ✅ Succès
    return {
      success: true,
      uri: result.uri, // 👉 chemin local
    };

  } catch (error: any) {
    console.log("Erreur téléchargement :", error);

    return {
      success: false,
      uri: null,
      error: error.message,
    };
  }
}