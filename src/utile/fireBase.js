// fireBase.js
//import {auth } from "@/config/firebaseConfig";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithCredential,
} from "firebase/auth";


class FireBase {
  constructor() {
    // Initialise Firebase
   // this.auth = auth;
  }

  /**
   * Crée un utilisateur avec email et mot de passe
   * @param {string} email
   * @param {string} password
   * @returns {Promise} Firebase user ou erreur
   */
  async registerEmail(email, password) {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        this.auth,
        email,
        password,
      );
      console.log("Utilisateur créé :", userCredential.user.uid);
      
      return {error: null,user:userCredential.user}
    } catch (error) {
      console.error("Erreur création utilisateur :", error.code, error.message);
      return {error:error,user:null};
    }
  }

  /**
   * Connecte un utilisateur existant avec email et mot de passe
   * @param {string} email
   * @param {string} password
   * @returns {Promise} Firebase user ou erreur
   */
  async loginEmail(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(
        this.auth,
        email,
        password,
      );
      console.log("Utilisateur connecté :", userCredential.user.uid);
      return {error: null,user:userCredential.user}
    } catch (error) {
      console.error("Erreur création utilisateur :", error.code, error.message);
      return {error:error,user:null};
    }
  }

   async loginWithGoogleToken(idToken) {
    try {
      const credential = GoogleAuthProvider.credential(idToken);

      const userCredential = await signInWithCredential(
        this.auth,
        credential
      );

      return { error: null, user: userCredential.user };
    } catch (error) {
      return { error, user: null };
    }
  }

  /**
   * Déconnecte l'utilisateur actuel
   * @returns {Promise<void>}
   */
  async logout() {
    try {
      await signOut(this.auth);
      console.log("Utilisateur déconnecté");
      return {error:null,success:true};
    } catch (error) {
      console.error(
        "Erreur lors de la déconnexion :",
        error.code,
        error.message,
      );
      return {error:true,success:false};
    }
  }
}


// Indispensable pour fermer le browser automatiquement sur Android



// Export d’une instance unique
export const fireBase = new FireBase();
