
import { getFileSize } from "@/components/pdfword/pdfwordpicker";
import { uploadToScrodoCloud } from "@/utile/upload";
import convertDocxToPdf from "@/utile/wordtopdfadobe";
import pdfToImage from "@/utile/pdfImage";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Back from "@/api/api"
import docs from "@/utile/docs";


export async function envoieFichier(
  titrePublication:string="",
  onLoad?: (table: number[], index: number) => void,
  onLoadIndex?: (pr: number, index: number) => void,
  onLoadTerminate?: (data: object) => void,
  onLoadError?: (error: any) => void,
) {
  console.log("envoie");
   //await gestionFichierEnvoie([],null,true)

  /*if (!(await Back.pingInter(3000))) {
    onLoadError?.({ error: null, isOnLin: false, file: true, message: "Vérifiez votre connexion" })
    return
  }*/

 
  try {
    let dataLocal = await gestionFichierTemporaire();
    if (!dataLocal || !dataLocal.length ) {
      onLoadError?.({ error: null, isOnLine: true, file: null, message: "👉 Ajoutez un fichier avant de continuer 📄" })
      return;
    }

    let tablSize = [];
    let d;
    let tailePdf;
    let tailePage0;
    let tailWord;
    for (let i = 0; i < dataLocal.length; i++) {
      d = dataLocal[i];
      tailePdf = await getFileSize(d.pdfUri);
      tailePage0 = await getFileSize(d.pdfToImg?.data?.page0);
      tailWord = await getFileSize(d.wordUri);
      tablSize.push(tailePdf + tailePage0 + tailWord);
    }

    let dataFinal = [];
    for (let i = 0; i < dataLocal.length; i++) {
      let donne = dataLocal[i];
      if (!donne.word) {
        let existe = false;
        let donneCach = await gestionFichierEnvoie();
        if (donneCach) {
          existe = donneCach.find((item) => item.pdfUri === donne.pdfUri);
        }

        if (!existe) {
          let lienImagePage0;
          let lienPdf = await uploadToScrodoCloud(
            donne.pdfUri,
            donne.name,
            (pr) => {
              onLoadIndex?.(pr, i);
            },
          );

          if (!lienPdf.success) {
            onLoadError?.({ error: null, isOnLine: lienPdf.isOnline, file: true, message: "👉 Serveur indisponible, réessayez dans quelques instants ⏳" })
            return
          }

          if (donne.pdfToImg) {
            lienImagePage0 = await uploadToScrodoCloud(
              donne.pdfToImg?.data?.page0,
              "pagedeGarde_scrodo.png",
              (pr) => {
                onLoadIndex?.(pr, i);
              },
            );
            if (!lienImagePage0.success) {
              onLoadError?.({ error: null, isOnLine: lienImagePage0.isOnline, file: true, message: "👉 Serveur indisponible, réessayez dans quelques instants ⏳" })
              return
            }
          }
          let resultat = {
            pdfUri: donne.pdfUri,
            wordUri: "",
            page0Uri: donne.pdfToImg?.data?.page0,
            lienPdf: lienPdf,
            lienWord: "",
            lienImagePage0: lienImagePage0,
            type: "pdf",
          };
          let cach = await gestionFichierEnvoie([resultat]);
          dataFinal.push(resultat);
        } else {
          dataFinal.push(existe);
        }
      } else {
        if (donne.pdfUri) {
          let existe = false;
          let donneCach = await gestionFichierEnvoie();
          if (donneCach) {
            existe = donneCach.find((item) => item.wordUri === donne.wordUri);
          }

          if (!existe) {
            let lienImagePage0;
            let lienPdf = await uploadToScrodoCloud(
              donne.pdfUri,
              "wordtopdf_scrodo.pdf",
              (pr) => {
                onLoadIndex?.(pr, i);
              },
            );

            if (!lienPdf.success) {
              onLoadError?.({ error: null, isOnLine: lienPdf.isOnline, file: true, message: "👉 Serveur indisponible, réessayez dans quelques instants ⏳" })
              return
            }


            let lienWord = await uploadToScrodoCloud(
              donne.wordUri,
              donne.name,
              (pr) => {
                onLoadIndex?.(pr, i);
              },
            );

            if (!lienWord.success) {
              onLoadError?.({ error: null, isOnLine: lienWord.isOnline, file: true, message: "👉 Serveur indisponible, réessayez dans quelques instants ⏳" })
              return
            }

            if (donne.pdfToImg) {
              lienImagePage0 = await uploadToScrodoCloud(
                donne.pdfToImg?.data?.page0,
                "pagedeGarde_scrodo.png",
                (pr) => {
                  onLoadIndex?.(pr, i);
                },
              );
              if (!lienImagePage0.success) {
                onLoadError?.({ error: null, isOnLine: lienImagePage0.isOnline, file: true, message: "👉 Serveur indisponible, réessayez dans quelques instants ⏳" })
                return
              }

            }
            let resultat = {
              pdfUri: donne.pdfUri,
              wordUri: donne.wordUri,
              page0Uri: donne.pdfToImg?.data?.page0,
              lienPdf: lienPdf,
              lienWord: lienWord,
              lienImagePage0: lienImagePage0,
              type: "word",
            };
            let cach = await gestionFichierEnvoie([resultat]);
            dataFinal.push(resultat);
          } else {
            dataFinal.push(existe);
          }
        } else {
          let existe = false;
          let donneCach = await gestionFichierEnvoie();
          if (donneCach) {
            existe = donneCach.find((item) => item.wordUri === donne.wordUri);
          }
          //tentative de convertionjhjh
          if (!existe) {
            let page0Image;
            let wordTopdf = await convertDocxToPdf(donne.wordUri);
            let pdfUri = wordTopdf.data ? wordTopdf.data : "";
            if (wordTopdf.succes) {
              page0Image = (await pdfToImage(pdfUri)).data.page0;
              let lienImagePage0;
              let lienPdf = await uploadToScrodoCloud(
                pdfUri,
                "wordtopdf_scrodo.pdf",
                (pr) => {
                  onLoadIndex?.(pr, i);
                },
              );

              if (!lienPdf.success) {
                onLoadError?.({ error: null, isOnLine: lienPdf.isOnline, file: true, message: "👉 Serveur indisponible, réessayez dans quelques instants ⏳" })
                return
              }

              let lienWord = await uploadToScrodoCloud(
                donne.wordUri,
                donne.name,
                (pr) => {
                  onLoadIndex?.(pr, i);
                },
              );

              if (!lienWord.success) {
                onLoadError?.({ error: null, isOnLine: lienWord.isOnline, file: true, message: "👉 Serveur indisponible, réessayez dans quelques instants ⏳" })
                return
              }

              if (page0Image) {
                lienImagePage0 = await uploadToScrodoCloud(
                  page0Image,
                  "pagedeGarde_scrodo.png",
                  (pr) => {
                    onLoadIndex?.(pr, i);
                  },
                );
                if (!lienImagePage0.success) {
                  onLoadError?.({ error: null, isOnLine: lienImagePage0, file: true, message: "👉 Serveur indisponible, réessayez dans quelques instants ⏳" })
                  return
                }
              }
              let resultat = {
                pdfUri: wordTopdf.data,
                wordUri: donne.wordUri,
                page0Uri: page0Image,
                lienPdf: lienPdf,
                lienWord: lienWord,
                lienImagePage0: lienImagePage0,
                type: "word",
              };
              let cach = await gestionFichierEnvoie([resultat]);
              dataFinal.push(resultat);
            } else {
              let lienWord = await uploadToScrodoCloud(
                donne.wordUri,
                donne.name,
                (pr) => {
                  onLoadIndex?.(pr, i);
                },
              );
              if (!lienWord.success) {
                  onLoadError?.({ error: null, isOnLine: lienWord.isOnline, file: true, message: "👉 Serveur indisponible, réessayez dans quelques instants ⏳" })
                  return
                }
              let resultat = {
                pdfUri: "",
                wordUri: donne.wordUri,
                page0Uri: "",
                lienPdf: "",
                lienWord: lienWord,
                lienImagePage0: "",
                type: "word",
              };
              let cach = await gestionFichierEnvoie([resultat]);
              dataFinal.push(resultat);
            }
          } else {
            dataFinal.push(existe);
          }
          //console.log(wordTopdf);
        }
      }
      onLoadIndex?.(1, i);
      onLoad?.(tablSize, i);
    }
    //console.log(dataFinal);
    
    const repSer= await Back.appel("fichiers/reception",{metaDonnes:dataFinal,title:titrePublication},false)
    
    if (!repSer.error) {
      if (repSer.response.succes) {
        //console.log('kjklhlkhkl')
        docs(true)
        onLoadTerminate?.(dataFinal);
        return
      }
    }
    onLoadError?.({ error: true, isOnLine: repSer.isOnLine, file: true, message: "👉 Erreur lors de l’envoi, veuillez réessayer ⏳" })
    
  } catch (error) {
    console.log("envoie fichier", error)
    //await gestionFichierEnvoie([], null, true);
    onLoadError?.({ error: error, isOnLin: true, file: true, message: "👉 Une erreur inattendue s’est produite" })
  }
}


export async function gestionFichierTemporaire(
  donneAjoute = [],
  indexASupprimer = null,
  clean = false,
) {
  if (clean) {
    try {
      await AsyncStorage.removeItem("fichierTemporaire");
      return [];
    } catch (error) {
      console.log("Erreur stockage :", error);
      return [];
    }
  }

  try {
    const value = await AsyncStorage.getItem("fichierTemporaire");

    let data = value ? JSON.parse(value) : [];

    let newData = [...data];

    // 🔒 Normaliser en tableau
    if (!Array.isArray(donneAjoute)) {
      donneAjoute = [donneAjoute];
    }

    // ✅ Cas 1 : suppression
    if (indexASupprimer !== null) {
      if (indexASupprimer >= 0 && indexASupprimer < newData.length) {
        newData.splice(indexASupprimer, 1);
      }
    }

    // ✅ Cas 2 : ajout
    else if (donneAjoute.length > 0) {
      newData = [...newData, ...donneAjoute];
    }

    await AsyncStorage.setItem("fichierTemporaire", JSON.stringify(newData));

    return newData;
  } catch (error) {
    console.log("Erreur stockage :", error);
    return [];
  }
}

export async function gestionFichierEnvoie(
  donneAjoute = [],
  indexASupprimer = null,
  clean = false,
) {
  if (clean) {
    try {
      await AsyncStorage.removeItem("fichierEnvoie");
      return [];
    } catch (error) {
      console.log("Erreur stockage :", error);
      return [];
    }
  }

  try {
    const value = await AsyncStorage.getItem("fichierEnvoie");

    let data = value ? JSON.parse(value) : [];

    let newData = [...data];

    // 🔒 Normaliser en tableau
    if (!Array.isArray(donneAjoute)) {
      donneAjoute = [donneAjoute];
    }

    // ✅ Cas 1 : suppression
    if (indexASupprimer !== null) {
      if (indexASupprimer >= 0 && indexASupprimer < newData.length) {
        newData.splice(indexASupprimer, 1);
      }
    }

    // ✅ Cas 2 : ajout
    else if (donneAjoute.length > 0) {
      newData = [...newData, ...donneAjoute];
    }

    await AsyncStorage.setItem("fichierEnvoie", JSON.stringify(newData));

    return newData;
  } catch (error) {
    console.log("Erreur stockage :", error);
    return [];
  }
}