

import Back from "@/api/api";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { convertDocxUrlToPdf } from "@/utile/wordtopdfadobe";
import pdfToImage from "@/utile/pdfImage";
import { uploadToScrodoCloud } from "@/utile/upload";
import * as FileSystem from "expo-file-system/legacy";
import EnvoiNotif from "@/utile/notifslikefichier"

interface ReponseGimi {
    id: number;
    metaData: MetaData;
}

interface MetaData {
    type_document: string;
    titre: string;
    cycle: string;
    niveau: string;
    matiere: string;
    type: string;
    resume: string;
    etablissement: string | null;
    mots_cles: string[];
    langue: "Français";
    qualite: number;
}

let encour = false
export default async function docs(lanc=false) {
    console.log("occupé")
    if (encour) {
        return
    }

    if (lanc) {
       docs0() 
       return
    }

    encour = true
    console.log("traitément dans 2 min")
    setTimeout(async () => {
        try {
            await docs0()
        } finally {
            encour = false
        }
    },  60 * 1000)
}

async function docs0() {
    if (!(await Back.ping())) {
        return
    }
    console.log("demande tache");
    const tache = await Back.appel("traitementbizarre", {}, false);
    // console.log(tache)
    if (tache.response.data !== null) {
        const donneTache = tache.response.data;
        //console.log(donneTache)
        if (donneTache.lienpdf && donneTache.lienpdf !== "") {
            //ici gimini
            console.log("consultation gimini");
            const reponse = await traiterDocumentAvecGemini(donneTache.lienpdf, donneTache.prompt);
            if (!reponse.succes) {
                retourErreurTraitement(donneTache.id)
                return
            }
            if (reponse.succes) {
                const metaData: MetaData = reponse.data;
                const donne: ReponseGimi = { id: donneTache.id, metaData: metaData };
                Back.appel("metadata", donne, false);
                EnvoiNotif.publie(donneTache.id)
            }
            if (
                donneTache.lienpagegarde === "" ||
                donneTache.lienpagegarde === null
            ) {
                const pageGarde = await pdfToImage(reponse.pdfUri);
                if (pageGarde.succes) {
                    const envoieImage = await uploadToScrodoCloud(
                        pageGarde.data.page0,
                        "pagedegardeconver.png",
                    );
                    if (envoieImage.success) {
                        Back.appel("pagedegardeconvert", {
                            id: donneTache.id,
                            lienImage: envoieImage.url,
                        }, false);
                    }
                }
            }
        } else {
            console.log("conversion adobe");
            console.log(donneTache.lienword);
            const responseConversion = await convertDocxUrlToPdf(donneTache.lienword);

            if (!responseConversion.succes) {
                retourErreurTraitement(donneTache.id)
                return
            }

            if (responseConversion.succes) {
                const envoiePdf = await uploadToScrodoCloud(
                    responseConversion.data,
                    "tacheBack.pdf",
                );
                if (envoiePdf.success) {
                    Back.appel("pdfconverti", {
                        id: donneTache.id,
                        lienPdf: envoiePdf.url,
                    }, false);
                }
            }

            if (
                donneTache.lienpagegarde === "" ||
                donneTache.lienpagegarde === null
            ) {
                const pageGarde = await pdfToImage(responseConversion.data);
                if (pageGarde.succes) {
                    const envoieImage = await uploadToScrodoCloud(
                        pageGarde.data.page0,
                        "pagedegardeconver.png",
                    );
                    if (envoieImage.success) {
                        Back.appel("pagedegardeconvert", {
                            id: donneTache.id,
                            lienImage: envoieImage.url,
                        }, false);
                    }
                }
            }
        }

        //page de garde
    }
    console.log("fin");
}


async function retourErreurTraitement(id: number) {
    Back.appel("retourErreurTraitement", { id: id }, false)
}


async function traiterDocumentAvecGemini(docUrl: string, prompt: string) {

    let cle = ""
    const reponse = await Back.appel("cle", { cle: "GoogleGenerativeAI" }, false)
    if (!reponse.response.data) {
        return
    }
    cle = reponse.response.data.cle
    const genAI = new GoogleGenerativeAI(cle);
    try {
        const model = genAI.getGenerativeModel({
            model: "gemini-3.1-flash-lite",
        });

        // 🔥 1. Télécharger le PDF localement
        const fileUri = `${FileSystem.cacheDirectory}doc_${Date.now()}.pdf`;

        const download = await FileSystem.downloadAsync(docUrl, fileUri);

        if (download.status !== 200) {
            throw new Error("Téléchargement échoué");
        }

        // 🔥 2. Lire le fichier local
        const base64Data = await FileSystem.readAsStringAsync(fileUri, {
            encoding: FileSystem.EncodingType.Base64,
        });

        //const prompt = prompt0;

        // 🔥 3. Envoyer à Gemini
        const result = await model.generateContent([
            {
                inlineData: {
                    data: base64Data,
                    mimeType: "application/pdf",
                },
            },
            prompt,
        ]);

        const text = result.response.text();
        console.log(text)

        return {
            succes: true,
            error: null,
            pdfUri: fileUri, // ✅ maintenant ça marche
            data: JSON.parse(
                text.replace(/```json|```/g, "").trim()
            ),
        };

    } catch (error) {
        console.error("Erreur avec Gemini 3.1 :", error);

        return {
            succes: false,
            error: error,
            data: null,
            pdfUri: null,
        };
    }
}



