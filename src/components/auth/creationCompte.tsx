import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ImageBackground,
  SafeAreaView,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { User, Lock, EyeOff, Eye, UserCircle } from "lucide-react-native";
import { Avatar, ActivityIndicator, MD2Colors } from "react-native-paper";
import * as AppleAuthentication from "expo-apple-authentication";
import useBack from "@/hooks/api";
import LoginScreen from "@/components/auth/connection";
import Back from "@/api/api";
import { Image } from "expo-image";
import Toast from "react-native-toast-message";

const couleur = "#0a1a96";
export default function HH() {
  return <LoginScreen />;
}

export function SigInScreen({
  onSuccesMail,
  onSeconnecter,
  onSucces,
}: {
  onSuccesMail?: () => void;
  onSeconnecter?: () => void;
  onSucces?: () => void;
}) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mailError, setMailError] = useState(false);
  const [nameError, setNameError] = useState(false);
  const [passError, setPassError] = useState(false);
  const [errorM, seterrorM] = useState(false);
  const [messageError, setmessageError] = useState("");

  const {
    isLoading,
    mailBusy,
    googleSigIn,

    rqGoogleReady,
    //faceBookSigIn,
    //rqFaceBookReady,
    appleSigIn,
    creatMailCompt,
    createBusy,
  } = useBack();

  function verifNomMailMotDePass() {
    const regexMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name) {
      setNameError(true);
      setmessageError("Saisissez votre nom complet");
      return false;
    }

    if (!regexMail.test(email)) {
      setMailError(true);
      setmessageError("Email invalide");
      return false;
    }

    if (!password) {
      setPassError(true);
      setmessageError("Saisissez le mot de passe");
      return false;
    }

    if (password.length < 5) {
      setPassError(true);
      setmessageError("Le mot de passe doit contenir au moins 5 caractères");
      return false;
    }

    setMailError(false);
    setPassError(false);
    setmessageError("");
    return true;
  }

  async function connectionAvecMail() {
    if (!verifNomMailMotDePass()) return;

    const reponse = await creatMailCompt(name, email, password);
    console.log(reponse);
    if (!reponse.succes) {
      seterrorM(true);

      if (!reponse.isOnLine) {
        setmessageError("Vérifiez votre connexion internet");
        return;
      }

      if (reponse.error) {
        setmessageError("Erreur logiciel, réessayez plus tard !");
        return;
      }
      if (reponse.data.status === 200) {
        setmessageError("L'utilisateur existe déjà !");
        return;
      }

      setmessageError("Erreur logiciel, réessayez plus tard !");
      return;
    }

    seterrorM(false);
    onSuccesMail?.();
    //setEmail("");
    //setPassword("");
  }

  async function connectionGoogle() {
    const reponse = await Back.connectionGoogle();
    console.log(reponse);
    if (!reponse) {
      seterrorM(true);
      setmessageError("Echec de connexion avec Google");
      return;
    }
    seterrorM(false);
    onSucces?.();
  }

  /* async function connectionFacebook() {
    const reponse = await faceBookSigIn();

    if (!reponse.succes) {
      seterrorM(true);

      if (!reponse.isOnLine) {
        setmessageError("Vérifiez votre connexion internet");
        return;
      }

      setmessageError("Echec de connexion avec Facebook");
      return;
    }

    seterrorM(false);
    onSucces?.();
  }*/

  async function connectionApple() {
    const reponse = await Back.connectionApple();
    if (reponse.succes) {
      seterrorM(false);
      onSucces?.();
    } else {
      seterrorM(true);
      setmessageError("Une erreur s'est produite");
      Toast.show({
        type: "error",
        text1: "Une erreur s'est produite",
        text2: "Veuillez réessayer plus tard.", // Ajoute ton message secondaire ici
      });
    }
  }

  return (
    <ImageBackground
      source={require("@/assets/img/backImage.jpeg")}
      style={styles.background}
    >
      <View style={styles.overlay}>
        <SafeAreaView style={styles.container}>
          <View style={styles.header}>
            <Image
              source={require("@/assets/img/icon.png")}
              style={{ height: 130, width: 130 }}
            />
            <Text style={styles.brandName}>Scrodo</Text>

            {(mailError || passError || errorM || nameError) && (
              <Text style={{ ...styles.welcomeSubtitle, color: "red" }}>
                {messageError}
              </Text>
            )}
          </View>

          <View style={styles.welcomeSection}>
            <Text style={styles.welcomeTitle}>Créez un compte</Text>
            <Text style={styles.welcomeSubtitle}>
              Accédez à plus de 100 mille documents !
            </Text>
          </View>

          <View style={styles.form}>
            <View
              style={
                nameError ? styles.inputContainerError : styles.inputContainer
              }
            >
              <UserCircle size={20} style={styles.icon} />
              <TextInput
                placeholder="Nom complet"
                value={name}
                onChangeText={setName}
                style={styles.input}
                editable={!isLoading}
              />
            </View>
            <View
              style={
                mailError ? styles.inputContainerError : styles.inputContainer
              }
            >
              <User size={20} style={styles.icon} />
              <TextInput
                placeholder="Email"
                value={email}
                onChangeText={setEmail}
                style={styles.input}
                editable={!isLoading}
              />
            </View>

            <View
              style={
                passError ? styles.inputContainerError : styles.inputContainer
              }
            >
              <Lock size={20} style={styles.icon} />
              <TextInput
                placeholder="Mot de passe"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                style={styles.input}
                editable={!isLoading}
              />

              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={connectionAvecMail}
              style={styles.loginButton}
              disabled={isLoading}
            >
              <LinearGradient
                colors={[couleur, "#265aa2"]}
                style={styles.gradient}
              >
                {createBusy ? (
                  <ActivityIndicator color={MD2Colors.white} />
                ) : (
                  <Text style={styles.loginText}>Créer</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
            <View style={styles.signupContainer}>
              <Text style={styles.noAccountText}>Jai déjà un compte.</Text>
              <TouchableOpacity onPress={onSeconnecter} disabled={isLoading}>
                <Text style={styles.signupLink}> Se connecter</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.socialSection}>
            <Text style={styles.orText}>Ou Continuez avec</Text>

            <TouchableOpacity
              onPress={connectionGoogle}
              disabled={!rqGoogleReady}
              style={{
                padding: 16,
                backgroundColor: "#ffffff",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-around",
                borderRadius: 10,
                borderColor: couleur,
                borderWidth: 1,
              }}
            >
              <Avatar.Image
                style={{
                  backgroundColor: "none",
                  position: "absolute",
                  left: 10,
                }}
                size={30}
                source={require("@/assets/img/Logo_google.png")}
              />

              <Text
                style={{ color: couleur, fontSize: 16, fontWeight: "bold" }}
              >
                Google
              </Text>
            </TouchableOpacity>

            {/*<TouchableOpacity
              onPress={connectionFacebook}
              disabled={!rqFaceBookReady}
              style={styles.socialButton}
            >
              <Avatar.Image
                style={{ backgroundColor: "none" }}
                size={34}
                source={require("@/assets/img/logo_facebook.webp")}
              />

              <Text>Facebook</Text>
            </TouchableOpacity>*/}

            <View
              style={{
                borderRadius: 10,
                overflow: "hidden",
                marginTop: 10,
                borderWidth: Platform.OS === "ios" ? 1 : 0,
              }}
            >
              <AppleAuthentication.AppleAuthenticationButton
                buttonType={
                  AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN
                }
                buttonStyle={
                  AppleAuthentication.AppleAuthenticationButtonStyle
                    .WHITE_OUTLINE
                }
                style={{ height: 50 }}
                onPress={connectionApple}
              />
            </View>
          </View>
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  form: {
    marginBottom: 20,
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.63)",
    padding: 20,
    //paddingTop: 55,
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

  logoPlaceholder: {
    width: 80,
    height: 80,
    backgroundColor: "#dddddd00",
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    //marginBottom: 10,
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

  icon: {
    marginRight: 10,
  },

  forgotPassword: {
    color: "#008b8b",
    textAlign: "center",
    fontWeight: "600",
    marginBottom: 10,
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

  signupContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 10,
  },

  noAccountText: {
    color: "#666",
  },

  signupLink: {
    color: "#008b8b",
    fontWeight: "bold",
  },

  socialSection: {},

  orText: {
    textAlign: "center",
    color: "#888",
    marginBottom: 5,
  },

  socialButton: {
    backgroundColor: "#fff",
    //paddingVertical: 15,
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

  appleButton: {
    backgroundColor: "#000",
  },

  appleText: {
    color: "#fff",
  },

  socialButtonText: {
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 10,
    color: "black",
  },
});
