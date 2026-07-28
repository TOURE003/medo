
import * as FileSystem from "expo-file-system/legacy";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default async function downloadFile(id = 0, url = "", onProgress = (p: number) => { }) {

  try {

    const lienL = await AsyncStorage.getItem(url);

    if (lienL) {
      if (await FileSystem.getInfoAsync(lienL)) {
        return lienL;
      }
    }



    // 🔥 nom dynamique depuis l’URL
    const extenion0 = url.split(".");
    const extenion = extenion0[extenion0.length - 1];
    const fileName = `file-${Date.now()}.${extenion}`;
    const fileUri = FileSystem.documentDirectory + fileName;

    const downloadResumable = FileSystem.createDownloadResumable(
      url,
      fileUri,
      {},
      (progress) => {
        if (progress.totalBytesExpectedToWrite) {
          const percent =
            progress.totalBytesWritten / progress.totalBytesExpectedToWrite;

          onProgress(percent);
        }
      },
    );

    const result = await downloadResumable.downloadAsync();

    console.log("Fichier téléchargé :", result.uri);
    AsyncStorage.setItem(url, result.uri);
    AsyncStorage.setItem(id + "scrodFiles", result.uri);
    return result.uri;
  } catch (error) {
    console.log("Erreur téléchargement :", error);
    return null;
  }
}