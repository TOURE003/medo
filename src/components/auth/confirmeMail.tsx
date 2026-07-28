import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ImageBackground,
  SafeAreaView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {ActivityIndicator, MD2Colors } from "react-native-paper";
import useBack from "@/hooks/api";
import { Image } from "expo-image";

type Props = {
  onSuccess?: () => void;
  onPresseAnnuler?: () => void;
  email?: string;
};

export default function ConfirmeMailScreen({
  email = "",
  onSuccess,
  onPresseAnnuler,
}: Props) {
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState(false);
  const [errorM, setErrorM] = useState(false);
  const [messageError, setMessageError] = useState("");

  const { confirmeMail, isLoading, mailSigin } = useBack();

  function verifMailMotDePass() {
    if (!code) {
      setCodeError(true);
      setMessageError("Saisissez le code de vérification");
      return false;
    }
    setCodeError(false);
    setMessageError("");
    return true;
  }

  async function confirmation() {
    if (!verifMailMotDePass()) return;

    const reponse = await confirmeMail(code);
    console.log(reponse);

    if (!reponse.succes) {
      setErrorM(true);

      if (!reponse.isOnLine) {
        setMessageError("Vérifiez votre connexion internet");
        return;
      }

      if (reponse.error) {
        setMessageError("Erreur logiciel, réessayez plus tard !");
        return;
      }

      if (reponse.data.status === 200) {
        setCodeError(true);
        setMessageError("Code de confirmation incorrect !");
        return;
      }

      setMessageError("Erreur logiciel, réessayez plus tard !");
      return;
    }

    const reponseCon = await mailSigin(
      reponse.data.acces.email,
      reponse.data.acces.password,
    );

    if (!reponseCon.succes) {
      setMessageError("Erreur logiciel, réessayez plus tard !");
      return;
    }

    console.log(reponseCon);
    setErrorM(false);
    onSuccess?.();
  }

  return (
    <ImageBackground
      source={require("@/assets/img/backImage.jpeg")}
      style={styles.background}
    >
      <View style={styles.overlay}>
        <SafeAreaView style={styles.container}>
          <View style={styles.header}>
           <Image source={require("@/assets/img/icon.png")} style={{height:130,width:130}}/>
            <Text style={styles.brandName}>Scrodo</Text>
            {(codeError || errorM) && (
              <Text style={[styles.welcomeSubtitle, { color: "red" }]}>
                {messageError}
              </Text>
            )}
          </View>

          <View style={styles.welcomeSection}>
            <Text style={styles.welcomeTitle}>Vérification</Text>
            <Text style={styles.welcomeSubtitle}>
              Accédez à plus de 100 mille documents !
            </Text>
          </View>

          <View style={styles.form}>
            <View
              style={
                codeError ? styles.inputContainerError : styles.inputContainer
              }
            >
              <TextInput
                placeholder="1234"
                value={code}
                onChangeText={setCode}
                style={{ ...styles.input, textAlign: "center" }}
                editable={!isLoading}
              />
            </View>

            <Text style={styles.welcomeSubtitle}>
              Nous avons envoyé un code de vérification à 4 chiffres à votre
              adresse e-mail. Veuillez le saisir ci-dessous pour continuer.
            </Text>
            <Text style={{ ...styles.welcomeSubtitle, color: "blue" }}>
              {email}
            </Text>

            <TouchableOpacity
              onPress={confirmation}
              style={styles.loginButton}
              disabled={isLoading}
            >
              <LinearGradient
                colors={["#0a1a96", "#3142c9"]}
                style={styles.gradient}
              >
                {isLoading ? (
                  <ActivityIndicator color={MD2Colors.white} />
                ) : (
                  <Text style={styles.loginText}>Vérifier</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onPresseAnnuler}
              style={styles.socialButton}
              disabled={isLoading}
            >
              <Text style={{ ...styles.loginText, color: "black" }}>
                Annuler
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.63)",
    padding: 20,
    paddingTop: 55,
  },
  container: {
    flex: 1,
    paddingHorizontal: 30,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 20,
  },
  brandName: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#333",
  },
  welcomeSection: {
    alignItems: "center",
    marginBottom: 10,
  },
  welcomeTitle: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 2,
  },
  welcomeSubtitle: {
    color: "#666",
    textAlign: "center",
  },
  form: { marginBottom: 20 },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.8)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 5,
    paddingHorizontal: 15,
    height: 55,
  },
  inputContainerError: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.8)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e81b1b",
    marginBottom: 5,
    paddingHorizontal: 15,
    height: 55,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  loginButton: {
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 10,
  },
  gradient: {
    paddingVertical: 15,
    alignItems: "center",
  },
  loginText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  socialButton: {
    backgroundColor: "#fff",
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "center",
    height: 44,
    maxHeight: 50,
  },
});
