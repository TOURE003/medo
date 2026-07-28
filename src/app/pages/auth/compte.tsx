import { useState } from "react";
import LoginScreen from "@/components/auth/connection";
import { SigInScreen } from "@/components/auth/creationCompte";
import ConfirmeMailScreen from "@/components/auth/confirmeMail";
import PageDemandeMail from "@/components/auth/motdepasseoublie";

import {registerForPushNotificationsAsync} from "@/utile/intialisation"

//import { usePostHog } from "posthog-react-native";

export default function Compte({ onSucces }: { onSucces?: () => void }) {
  const [page, setPage] = useState(0);

  const [mailMotOublie, setMailMotOublie] = useState("");
  //const posthog = usePostHog();

  return (
    <>
      {page === 0 ? (
        <LoginScreen
          onPresseMotOublie={(text) => {
            setMailMotOublie(text);
            setPage(3);
          }}
          onSuccess={()=>{
            registerForPushNotificationsAsync()
            onSucces?.()
          }}
          onPresseCreer={() => {
            setPage(1);
          }}
        />  
      ) : page === 1 ? (
        <SigInScreen
          onSucces={()=>{
            registerForPushNotificationsAsync()
            onSucces?.()
          }}
          onSuccesMail={() => {
            setPage(2);
          }}
          onSeconnecter={() => {
            setPage(0);
          }}
        />
      ) : page === 2 ? (
        <ConfirmeMailScreen
          onSuccess={() => {
            //posthog.identify("reponse.data.acces.email");
            //posthog.capture("email_confirmed");
            onSucces?.();
          }}
          onPresseAnnuler={() => {
            setPage(1);
          }}
        />
      ) : (
        <PageDemandeMail
          onAnnul={() => {
            setPage(0);
          }}
          mailInitial={mailMotOublie}
          onSucces={()=>{
            registerForPushNotificationsAsync()
            onSucces?.()
          }}
        />
      )}
    </>
  );
}
