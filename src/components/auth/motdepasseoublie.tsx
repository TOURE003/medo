import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import Back from "@/api/api";
import Toast from "react-native-toast-message";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ActivityIndicator } from "react-native-paper";

export default function ForgotPassword({
  mailInitial = "",
  onSucces = () => {},
  onAnnul = () => {},
}) {
  const [page, setPage] = useState(0);
  const [id,setId]=useState(null)
  const [code, setCode]=useState(null)

  if (page === 0) {
    return (
      <ForgotPassword0
        mailInitial={mailInitial}
        onAnnul={onAnnul}
        onSucces={() => {
          setPage(1);
        }}
      />
    );
  }

  if (page === 1) {
    return <ForgotPassword1 onAnnul={onAnnul} onSucces={(id,code)=>{
        console.log(id,code)
        setId(id)
        setCode(code)
        setPage(2)
    }} />;
  }

  if (page === 2) {
    return <ForgotPassword2 id={id} code0={code} onAnnul={onAnnul} onSucces={onSucces} />;
  }
}

function ForgotPassword0({
  mailInitial = "",
  onSucces = () => {},
  onAnnul = () => {},
}) {
  const [email, setEmail] = useState(mailInitial);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setEmail(mailInitial);
  }, [mailInitial]);

  // Fonction de vérification du format de l'email
  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleResetRequest = async () => {
    if (!email) {
      Alert.alert("Erreur", "Veuillez entrer votre adresse email.");
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert(
        "Format invalide",
        "Veuillez entrer une adresse email valide.",
      );
      return;
    }

    setLoading(true);

    try {
      const reponse = await Back.appel(
        "envoiemailmotdepasseoublie",
        { mail: email },
        false,
      );
      if (reponse.response.data) {
        if (reponse.response.data.compte) {
          //succes
          onSucces();
        } else {
          Toast.show({
            text1: "Compte introuvable !",
            type: "error",
          });
        }
      }
    } catch (error) {
      Alert.alert("Erreur", "Une erreur est survenue, réessayez plus tard.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <Toast />
      <View style={styles.content}>
        {/* Icône et Titre */}
        <View style={styles.header}>
          <Ionicons name="lock-open-outline" size={60} color="#0a1a96" />
          <Text style={styles.title}>Mot de passe oublié ?</Text>
          <Text style={styles.subtitle}>
            Entrez votre email pour recevoir les instructions de
            réinitialisation.
          </Text>
        </View>

        {/* Champ de saisie */}
        <View style={styles.inputContainer}>
          <Ionicons
            name="mail-outline"
            size={20}
            color="#666"
            style={styles.inputIcon}
          />
          <TextInput
            style={styles.input}
            placeholder="Votre adresse email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        {/* Boutons */}
        <TouchableOpacity
          style={[styles.btnPrimary, loading && { opacity: 0.7 }]}
          onPress={handleResetRequest}
          disabled={loading}
        >
          {!loading? <Text style={styles.btnText}>Envoyer le code</Text> : <ActivityIndicator color="white"/>}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnCancel}
          onPress={() => {
            onAnnul();
          }}
        >
          <Text style={styles.btnCancelText}>Annuler</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

function ForgotPassword1({ onSucces = (id,code) => {}, onAnnul = () => {} }) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Fonction de vérification du format de l'email

  const handleResetRequest = async () => {
    if (!code) {
      Alert.alert("Erreur", "Veuillez entrer votre adresse email.");
      return;
    }

    if (code.length < 3) {
      Alert.alert("Format invalide", "Veuillez entrer une code valide.");
      return;
    }

    setLoading(true);

    try {
      const reponse = await Back.appel(
        "verificationcodeoptmotpasseoublie",
        { code: code },
        false,
      );
      if (reponse.response.data) {
        if (reponse.response.data.id) {
            onSucces(reponse.response.data.id,reponse.response.data.code)
        }
      }
    } catch (error) {
      Alert.alert("Erreur", "Une erreur est survenue, réessayez plus tard.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <Toast />
      <View style={styles.content}>
        {/* Icône et Titre */}
        <View style={styles.header}>
          <Ionicons name="lock-open-outline" size={60} color="#0a1a96" />
          <Text style={styles.title}>Mot de passe oublié ?</Text>
          <Text style={styles.subtitle}>
            Vérifiez votre mail et saisissez les 4 chiffres.
          </Text>
        </View>

        {/* Champ de saisie */}
        <View style={styles.inputContainer}>
          <Ionicons
            name="mail-outline"
            size={20}
            color="#666"
            style={styles.inputIcon}
          />
          <TextInput
            style={{ ...styles.input, textAlign: "center" }}
            placeholder="code otp : 1234"
            keyboardType="numeric"
            autoCapitalize="none"
            value={code}
            onChangeText={setCode}
          />
        </View>

        {/* Boutons */}
        <TouchableOpacity
          style={[styles.btnPrimary, loading && { opacity: 0.7 }]}
          onPress={handleResetRequest}
          disabled={loading}
        >
          {!loading? <Text style={styles.btnText}>Vérifiez le code</Text> : <ActivityIndicator color="white"/>}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnCancel}
          onPress={() => {
            onAnnul();
          }}
        >
          <Text style={styles.btnCancelText}>Annuler</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

function ForgotPassword2({id=null, code0=null, onSucces = () => {}, onAnnul = () => {} }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [seCode,setSecode]=useState(false)

  const handleResetRequest = async () => {
    // Vérification simple
    if (password.length < 4) {
      Alert.alert("Erreur", "Le mot de passe est trop court.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Erreur", "Les mots de passe ne sont pas identiques.");
      return;
    }

    setLoading(true);

    try {
      const reponse = await Back.appel(
        "changementmotpasseoublie", // Assure-toi que le nom de l'action est correct
        { 
          id: id, 
          password: password,
          code: Number(code0) // On renvoie le code reçu en props pour validation serveur
        },
        false,
      );
      
      if(reponse.response.data) {
       if (reponse.response.data.jeton0) {
        await AsyncStorage.setItem("jeton",reponse.response.data.jeton)
        await AsyncStorage.setItem("jeton0",reponse.response.data.jeton0)
        onSucces()
       }
      } else {
        Alert.alert("Erreur", "Impossible de modifier le mot de passe.");
      }
    } catch (error) {
      Alert.alert("Erreur", "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <Toast />
      <View style={styles.content}>
        <View style={styles.header}>
          <Ionicons name="shield-checkmark-outline" size={60} color="#0a1a96" />
          <Text style={styles.title}>Nouveau mot de passe</Text>
          <Text style={styles.subtitle}>
            Choisissez un mot de passe sécurisé pour votre compte.
          </Text>
        </View>

        {/* Nouveau mot de passe */}
        <View style={styles.inputContainer}>
          <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
          <TextInput
            style={{ ...styles.input, textAlign: "center" }}
            placeholder="Nouveau mot de passe"
            secureTextEntry={!seCode}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity onPress={()=>{
            setSecode(!seCode)
          }}
          >
            <Ionicons name= {seCode? "eye-off" : "eye"} size={20} color="#666" style={styles.inputIcon} />
          </TouchableOpacity>
        </View>

        {/* Confirmation */}
        <View style={styles.inputContainer}>
          <Ionicons name="lock-closed" size={20} color="#666" style={styles.inputIcon} />
          <TextInput
            style={{ ...styles.input, textAlign: "center" }}
            placeholder="Confirmer le mot de passe"
            secureTextEntry={!seCode}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        </View>

        <TouchableOpacity
          style={[styles.btnPrimary, loading && { opacity: 0.7 }]}
          onPress={handleResetRequest}
          disabled={loading}
        >
          {!loading? <Text style={styles.btnText}>Enrégistrer</Text> : <ActivityIndicator color="white"/>}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnCancel}
          onPress={onAnnul}
        >
          <Text style={styles.btnCancelText}>Annuler</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginTop: 20,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginTop: 10,
    lineHeight: 20,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    borderRadius: 12,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    marginBottom: 25,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 55,
    fontSize: 16,
    color: "#333",
  },
  btnPrimary: {
    backgroundColor: "#0a1a96",
    height: 55,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
    elevation: 3,
  },
  btnText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  btnCancel: {
    height: 55,
    justifyContent: "center",
    alignItems: "center",
  },
  btnCancelText: {
    color: "#666",
    fontSize: 15,
    fontWeight: "500",
  },
});
