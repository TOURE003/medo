import { lienServer } from "@/config/config";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import * as AppleAuthentication from "expo-apple-authentication";
import * as Network from "expo-network";

import { GoogleSignin } from "@react-native-google-signin/google-signin";

class Back {
  constructor(baseLink = lienServer) {
    this.serverLien = baseLink;
  }

  async token(deleted = false) {
    if (deleted) {
      await AsyncStorage.removeItem("jeton");
      await AsyncStorage.removeItem("jeton0");
      return null;
    }
    const jeton = await AsyncStorage.getItem("jeton");
    return jeton;
  }

  async actualiseToken() {
    console.log("autorefest token :");
    const token = await AsyncStorage.getItem("jeton0");
    const response = await axios.post(
      this.serverLien + "auth/actualiseToken",
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
    const responseData = response.data;
    //console.log(responseData);
    if (responseData.data.accessToken !== undefined) {
      await AsyncStorage.setItem("jeton", responseData.data.accessToken);
    }
    return responseData.data;
  }

  async appel(lienRoute = "", body = {}, save = true) {
    //console.log(lienRoute)
    try {
      const isOnLine = await this.ping();

      // 🔴 MODE OFFLINE
      if (!isOnLine) {
        if (!save) {
          return {
            response: { data: null },
            error: "Pas de connexion et aucune donnée en cache",
            isOnLine: false,
          };
        }

        const localData = await AsyncStorage.getItem(
          lienRoute + JSON.stringify(body),
        );

        if (localData !== null) {
          return {
            response: JSON.parse(localData),
            error: null,

            isOnLine: false, // 🔥 très utile
          };
        }

        // ❌ rien en cache
        return {
          response: { data: null },
          error: "Pas de connexion et aucune donnée en cache",
          isOnLine: false,
        };
      }

      // 🟢 MODE ONLINE
      let token = await this.token();
      let response = await axios.post(this.serverLien + lienRoute, body, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      let responseData = response.data;

      if (!responseData.data && save) {
        const localData = await AsyncStorage.getItem(
          lienRoute + JSON.stringify(body),
        );
        if (localData !== null) {
          responseData = JSON.parse(localData);
        }
      }

      if (responseData.token !== undefined) {
        // console.log("erreur token");

        const resp = await this.actualiseToken();
        if (resp.token !== undefined) {
          return {
            response: { data: null },
            error: "erreur de token",
            isOnLine: true,
          };
        }

        token = await this.token();
        response = await axios.post(this.serverLien + lienRoute, body, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        responseData = response.data;
      }

      // 💾 Sauvegarde locale
      try {
        if (save) {
          AsyncStorage.setItem(
            lienRoute + JSON.stringify(body),
            JSON.stringify(responseData),
          );
        } else {
          AsyncStorage.removeItem(lienRoute + JSON.stringify(body));
        }
      } catch (error) {
        console.log("Erreur cache:", error);
      }

      return {
        response: responseData,
        error: null,
        isOnLine: true,
      };
    } catch (error) {
      return {
        response: { data: null },
        error: error.message || error,
        isOnLine: true,
      };
    }
  }

  async connectionEmailPassword(mail = "", motDePasse = "") {
    const ping = await this.ping();

    if (!ping) {
      return {
        isOnLine: false,
        succes: false,
        error: null,
        message: "Vérifiez votre connexion Internet",
        data: null,
      };
    }

    try {
      const response = await axios.post(
        this.serverLien + "auth/connectionmailpassword",
        { email: mail, password: motDePasse },
      );
      const responseData = response.data;
      if (!responseData.success) {
        //console.log(responseData.message);
        return {
          isOnLine: true,
          succes: false,
          error: null,
          message: "mail ou password incorrect",
          data: responseData,
        };
      }
      try {
        await AsyncStorage.setItem("jeton0", responseData.jeton0);
        await AsyncStorage.setItem("jeton", responseData.jeton);
        //console.log(responseData.message);
        return {
          isOnLine: true,
          succes: true,
          error: null,
          message: "Connecter avec succès",
          data: responseData,
        };
      } catch (error) {
        //console.log(error);
        return {
          isOnLine: true,
          succes: false,
          error: error,
          message: "Erreur de stoquage des jétons d'authentification",
          data: responseData,
        };
      }
    } catch (error) {
      //console.log(error);
      return {
        isOnLine: true,
        succes: false,
        error: error,
        message: "Erreur inconu",
        data: null,
      };
    }
  }

  async connectionphonePassword(contact = "", motDePasse = "") {
    const ping = await this.ping();

    if (!ping) {
      return {
        isOnLine: false,
        succes: false,
        error: null,
        message: "Vérifiez votre connexion Internet",
        data: null,
      };
    }

    try {
      const response = await axios.post(
        this.serverLien + "auth/connectionPhonePassword",
        { contact: contact, password: motDePasse },
      );
      const responseData = response.data;
      if (!responseData.success) {
        //console.log(responseData.message);
        return {
          isOnLine: true,
          succes: false,
          error: null,
          message: "contact ou password incorrect",
          data: responseData,
        };
      }
      try {
        await AsyncStorage.setItem("jeton0", responseData.jeton0);
        await AsyncStorage.setItem("jeton", responseData.jeton);
        //console.log(responseData.message);
        return {
          isOnLine: true,
          succes: true,
          error: null,
          message: "Connecter avec succès",
          data: responseData,
        };
      } catch (error) {
        //console.log(error);
        return {
          isOnLine: true,
          succes: false,
          error: error,
          message: "Erreur de stoquage des jétons d'authentification",
          data: responseData,
        };
      }
    } catch (error) {
      //console.log(error);
      return {
        isOnLine: true,
        succes: false,
        error: error,
        message: "Erreur inconu",
        data: null,
      };
    }
  }

  async connectionApple() {
    const ping = await this.ping();

    if (!ping) {
      return {
        isOnLine: false,
        succes: false,
        error: null,
        message: "Vérifiez votre connexion Internet",
        data: null,
      };
    }

    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      //console.log(credential);

      const response = await axios.post(lienServer + "auth/apple", {
        credential,
      });

      const responseData = response.data;
      if (!responseData.success) {
        //console.log(responseData.message);
        return {
          isOnLine: true,
          succes: false,
          error: null,
          message: "Impossible de vérifier votre identité",
          data: responseData,
        };
      }
      try {
        await AsyncStorage.setItem("jeton0", responseData.jeton0);
        await AsyncStorage.setItem("jeton", responseData.jeton);
        //console.log(responseData.message);
        return {
          isOnLine: true,
          succes: true,
          error: null,
          message: "Connecter avec succès",
          data: responseData,
        };
      } catch (error) {
        //console.log(error);
        return {
          isOnLine: true,
          succes: false,
          error: error,
          message: "Erreur de stoquage des jétons d'authentification",
          data: responseData,
        };
      }
      // 🔥 envoyer au backend
      //await sendToBackend(credential.identityToken);
    } catch (e) {
      if (e.code === "ERR_CANCELED") {
        //console.log("Utilisateur a annulé");
        return {
          isOnLine: true,
          succes: false,
          error: null,
          message: "Utilisateur a annulé",
          data: null,
        };
      } else {
        //console.log(e);
        return {
          isOnLine: true,
          succes: false,
          error: e,
          message: "Erreur inconu",
          data: null,
        };
      }
    }
  }

  async connectionGoogle() {
    GoogleSignin.configure({
      webClientId:
        "89750270612-iu1gqhtf4bhsdlapflp2qdu9q50gj0ck.apps.googleusercontent.com", // Indispensable
      iosClientId:
        "89750270612-0790sitd4rtmtv3582156v6ibapq6fhl.apps.googleusercontent.com",
      offlineAccess: true,
    });

    try {
      await GoogleSignin.hasPlayServices();
      const response = await GoogleSignin.signIn();
      // Le jeton qui prouve l'identité à ton serveur
      const idToken = response.data.idToken;
      const reponse = await this.appel(
        "auth/google",
        { token: idToken },
        false,
      );

      if (reponse.response?.success) {
        await AsyncStorage.setItem("jeton0", reponse.response?.jeton0);
        await AsyncStorage.setItem("jeton", reponse.response?.jeton);
        //console.log(reponse.response?.message);
        return true;
      }

      return false;
    } catch (error) {
      console.log("Erreur Google :", error);
      return false;
    }
  }

  async creationComptTemporeleMail(name = "", email = "", password = "") {
    if (!this.ping()) {
      return {
        isOnLine: false,
        succes: false,
        error: null,
        message: "Vérifiez votre connexion Internet",
        data: null,
      };
    }
    try {
      const response = await axios.post(
        lienServer + "auth/creationcomptetemporairemail",
        { name: name, email: email, password: password },
      );
      const data = response.data;
      return {
        isOnLine: true,
        succes: data.succes,
        error: null,
        message: "",
        data: data,
      };
    } catch (error) {
      return {
        isOnLine: true,
        succes: false,
        error: error,
        message: "Erreur inconnu",
        data: null,
      };
    }
  }

  async confirmeMail(code) {
    if (!this.ping()) {
      return {
        isOnLine: false,
        succes: false,
        error: null,
        message: "Vérifiez votre connexion Internet",
        data: null,
      };
    }
    try {
      const response = await axios.post(lienServer + "auth/confirmemail", {
        code: code,
      });
      const data = response.data;
      //console.log(data);
      return {
        isOnLine: true,
        succes: data.succes,
        error: null,
        message: "",
        data: data,
      };
      //return data.succes;
    } catch (error) {
      return {
        isOnLine: true,
        succes: false,
        error: error,
        message: "Erreur inconnu",
        data: null,
      };
    }
  }

  async deconnection() {
    try {
      await AsyncStorage.removeItem("jeton");
      await AsyncStorage.removeItem("jeton0");
      await AsyncStorage.clear();
      return {
        isOnLine: null,
        succes: true,
        error: null,
        message: "Déconnecter",
        data: null,
      };
    } catch (error) {
      return {
        isOnLine: null,
        succes: false,
        error: error,
        message: "Déconnecter",
        data: null,
      };
    }
  }

  async isConnect() {
    const token = await AsyncStorage.getItem("jeton0");
    if (token) {
      return true;
    }
    return false;
  }

  async user() {
    const token = await AsyncStorage.getItem("jeton0");
    if (!token) {
      return {
        error: "Pas d'utilisateur",
        isOnLine: true,
        response: null,
        user: null,
      };
    }

    let userCache = await AsyncStorage.getItem(
      "auth/user" + JSON.stringify({}),
    );

    if (userCache) {
      //console.log("userdans le cache")
      const reponse = {
        response: JSON.parse(userCache),
        error: null,
        isOnLine: null,
      };
      return {
        isOnLine: true,
        error: null,
        user: reponse.response.data,
        response: reponse,
      };
    }

    const reponse = await this.appel("auth/user");
    //console.log(reponse)
    if (!reponse.error) {
      return {
        isOnLine: true,
        error: null,
        user: reponse.response.data,
        response: reponse,
      };
    }
    return {
      error: "Pas d'utilisateur",
      isOnLine: reponse.isOnLine,
      response: reponse.response,
      user: null,
    };
  }

  async ping(timeOut = 1000) {
    try {
      const status = await Network.getNetworkStateAsync();
      //console.log(status);

      // ⚠️ fallback si null
      if (!status.isConnected) {
        return false;
      }

      // appel serveur avec timeout
      const response = await axios.post(
        this.serverLien + "ping",
        {},
        { timeout: timeOut }, // 3 secondes max
      );

      // vérifier la réponse
      if (response.status === 200) {
        return true;
      }

      return false;
    } catch (e) {
      console.log("Ping error:", e.message);
      return false;
    }
  }

  async pingInter(time = 1000) {
    return this.ping(time);
  }
}

export default new Back();
