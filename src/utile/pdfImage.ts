

import { manipulateAsync, SaveFormat } from "expo-image-manipulator";
import ScrodoPdfThumbnail from "scrodo-pdf-thumbnail";

import * as FileSystem from 'expo-file-system/legacy';

export default async function pdfToImage(pdfUri: string) {
  console.log("génération image de page de garde pdf");
  try {
    const { uri, width, height } = await ScrodoPdfThumbnail.generate(pdfUri, 1, 40);
    //console.log("Image générée :", uri);

    getFileSize(uri)
    

    const compressed = await manipulateAsync(
      uri,
      [{ resize: { width: Math.min(800,width) } }], // hauteur calculée automatiquement
      { compress: 0.6, format: SaveFormat.PNG }
    );

     getFileSize(compressed.uri)
    return {
      succes: true,
      error: null,
      message: "Image générée",
      data: { page0: compressed.uri, doc: [{ uri: compressed.uri, width: compressed.width, height: compressed.height }] }
    };
  } catch (e) {
    console.error(e);
    return {
      succes: false,
      error: e,
      message: "Impossible de générer l'aperçu. Vérifiez que le fichier est un PDF valide.",
      data: { page0: null, doc: null }
    };
  }
}




async function getFileSize(fileUri: string) {
  try {
    const fileInfo = await FileSystem.getInfoAsync(fileUri);

    if (fileInfo.exists) {
      // La taille est en octets (bytes)
      const sizeInBytes = fileInfo.size; 
      const sizeInMegabytes = sizeInBytes / (1024 * 1024);
      
      console.log(`Taille du fichier : ${sizeInBytes} octets (${sizeInMegabytes.toFixed(2)} Mo)`);
      return sizeInBytes;
    } else {
      console.log("Le fichier n'existe pas à cet emplacement.");
    }
  } catch (error) {
    console.error("Erreur lors de la récupération de la taille :", error);
  }
}



/*import PdfPageImage from 'react-native-pdf-page-image';

export default async function pdfToImage(pdfUri: string) {
  try {
    const image = await PdfPageImage.generate(pdfUri, 1); // page 1
    return {
      succes: true,
      error: null,
      message: "Image générée",
      data: { page0: image.uri, doc: [{ uri: image.uri }] }
    };
  } catch (e) {
    console.log(e)
    return {
      succes: false,
      error: e,
      message: "Impossible de générer l'aperçu.",
      data: { page0: null, doc: null }
    };
  }
}*/




//import PdfThumbnail from 'react-native-pdf-thumbnail';
/*import PdfPageImageModule from "expo-pdf-page-image";

export default async function pdfToImage(pdfUri: string) {
  console.log("génération image de page de garde pdf")
  try {

     const test= await PdfPageImageModule.generateAllPages(pdfUri,1)
    console.log("Image générée :", test);
    return ({
      succes: true,
      error: null,
      message: "Image générée :",
      data: { page0: test[0].uri, doc: [ ...test] }
    })

  } catch (e) {
    console.error(e);

    return ({
      succes: false,
      error: e,
      message: "Impossible de générer l'aperçu. Vérifiez que le fichier est un PDF valide.",
      data: { page0: null, doc: null }
    })

  }
};*/





/*import PdfThumbnail from 'react-native-pdf-thumbnail';

export default async function pdfToImage(pdfUri: string) {
  console.log("génération image de page de garde pdf");
  try {
    const { uri, width, height } = await PdfThumbnail.generate(pdfUri, 0);
    console.log("Image générée :", uri);
    return {
      succes: true,
      error: null,
      message: "Image générée",
      data: { page0: uri, doc: [{ uri, width, height }] }
    };
  } catch (e) {
    console.error(e);
    return {
      succes: false,
      error: e,
      message: "Impossible de générer l'aperçu. Vérifiez que le fichier est un PDF valide.",
      data: { page0: null, doc: null }
    };
  }
}*/


/*import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system/legacy';

export default async function pdfToImage(pdfUri: string) {
  console.log("génération image de page de garde pdf");
  try {
    // Lire le PDF en base64
    const base64 = await FileSystem.readAsStringAsync(pdfUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Créer un HTML qui affiche la première page du PDF
    const html = `
      <html>
        <body style="margin:0;padding:0;">
          <embed src="data:application/pdf;base64,${base64}" 
                 width="800" height="1100" type="application/pdf"/>
        </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({ html, base64: false });

    return {
      succes: true,
      error: null,
      message: "Image générée",
      data: { page0: uri, doc: [{ uri }] }
    };
  } catch (e) {
    console.error(e);
    return {
      succes: false,
      error: e,
      message: "Impossible de générer l'aperçu.",
      data: { page0: null, doc: null }
    };
  }
}*/