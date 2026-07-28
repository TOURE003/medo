import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";
import Constants from "expo-constants";
import Back from "@/api/api";
import { router } from "expo-router";
import { useEffect } from "react";

/**
 * Fonction pour obtenir le Token Expo Push
 * À appeler lors de la connexion de l'utilisateur
 */
export async function registerForPushNotificationsAsync() {
  const user = await Back.user();

  if (!user.user) {
    return null;
  }

  let token;

  // 1. Ton ID de projet EAS
  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ?? // Chemin pour SDK récents
    Constants.easConfig?.projectId; // Chemin de secours

  if (!projectId) {
    throw new Error("Project ID non trouvé dans la configuration !");
  }

  // 2. Vérification de l'appareil (Pas de notifications sur simulateur)
  if (!Device.isDevice) {
    console.log(
      "Les notifications ne fonctionnent que sur un appareil physique",
    );
    return null;
  }

  // 3. Gestion des permissions
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.log("Échec de l'obtention de la permission de notification");
    return null;
  }

  // 4. Récupération du Token avec le ProjectId
  try {
    token = (
      await Notifications.getExpoPushTokenAsync({
        projectId: projectId,
      })
    ).data;
    //console.log("Token récupéré avec succès :", token);
  } catch (error) {
    console.error("Erreur lors de la récupération du token :", error);
    return null;
  }

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  // 5. Configuration spécifique pour Android
  if (Platform.OS === "android") {
    Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  Back.appel("auth/enregistrementtokennotifsrveur", { token: token });
  actionsNotif();
  return token;
}

export function useActionsNotif(actions) {
  // 1. Cas app ouverte / background
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data;

        console.log("Notif cliquée (live) :", data);
        actions(data);
      },
    );

    return () => subscription.remove();
  }, [actions]);

  // 2. Cas app fermée → ouverture via notif
  const lastResponse = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!lastResponse) return;

    const data = lastResponse.notification.request.content.data;

    console.log("Notif cliquée (app fermée) :", data);
    actions(data);
  }, [lastResponse, actions]);
}

let subscription;
function actionsNotif() {
  Notifications.getLastNotificationResponseAsync().then((response) => {
    if (response) {
      const data = response.notification.request.content.data;
      console.log("App ouverte depuis notif fermée :", data);
      actions(data);
    }
    return
  });

  subscription = null;
  subscription = Notifications.addNotificationResponseReceivedListener(
    (response) => {
      const data = response.notification.request.content.data;

      console.log("Notif cliquée :", data);
      actions(data);

      // 👉 exemple action
    },
  );

  return () => subscription.remove();
}

export function actions(data = { type: "lecture", id: 71 }) {
  console.log("donné notif",data);
  if (data.type === "lecture") {
    router.push({
      pathname: "/pages/lecture/lecture",
      params: { fichier: JSON.stringify({ id: data.id }) },
    });
  } else if (data.type === "comment") {
    router.push({
      pathname: "/pages/lecture/lecture",
      params: { fichier: JSON.stringify({ id: data.id, commentOpen: true,idCom0:data.idcom}) },
    });
  } else if (data.type === "profil") {
    router.replace("/(tabs)/profil");   
  }
}

//console.log = () => {};
