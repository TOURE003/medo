import Back from "@/api/api"
import AsyncStorage from "@react-native-async-storage/async-storage";

class EnvoiNotif {
  async likefichier(auteurId, fichierId) {
    Back.appel("notification/likesfichiers", {
      userId: auteurId, 
      fichierId: fichierId,
    });
  }

  async publie(fichierId) {
    Back.appel("notification/metadata",{fichierId:fichierId}); 
  }

  async commentaire(fichierId,commentaire,idComParent){
    Back.appel("notification/commentaire",{fichierId,commentaire,idComParent})
  }

  async reponseCommentaire(fichierId,commentaire,idParentCommentaire){
    Back.appel("notification/reponsecommentaire",{fichierId,commentaire,idParentCommentaire})
  }

  async lecture(){
    const data= await AsyncStorage.getItem("notificationScrodo")
    const reponse= await Back.appel("notification/lecture",{web:false},false)
    console.log(reponse.response.data)
    if (reponse.response.data) {
      if (!data) {
        AsyncStorage.setItem("notificationScrodo",JSON.stringify(reponse.response.data))
        return reponse.response.data
      }else{
        let tablData=JSON.parse(data)
        tablData=[...tablData,...reponse.response.data]
        AsyncStorage.setItem("notificationScrodo",JSON.stringify(tablData))
        return tablData
      }
    }

    if (data) {
       return JSON.parse(data)
    }else{
      return []
    }
   
  }
}

export default new EnvoiNotif();
