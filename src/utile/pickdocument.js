import * as DocumentPicker from "expo-document-picker";

export default async function pickDocument() {
  try {
    return await DocumentPicker.getDocumentAsync({
    type: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    copyToCacheDirectory: true,
  });
  } catch (error) {
    return {error:true}
  }
}