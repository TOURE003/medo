import axios from 'axios';
import Back from "@/api/api"



export default async function fetchYouTubeVideos(keywords = ["cours et exercie"], maxResultsPerKeyword: number = 15) {


  try {
    const motCle = keywords.join(" ")
    let videoUrls = []
    const reponse = await Back.appel("cacheyoutube/listelien", { cle: motCle })
    //console.log("why",reponse.response.data)
    if (reponse.response.data) {
      if (reponse.response.data.length === 0) {

        let cle
        const reponse0 = await Back.appel("cle", { cle: "fetchYouTubeVideos" }, false)
        if (!reponse0.response.data) {
          return []
        }
        cle = reponse0.response.data.cle

        const YOUTUBE_API_KEY = cle;

        console.log("consultation youtube")
        const responseY = await axios.get(
          `https://www.googleapis.com/youtube/v3/search`,
          {
            params: {
              part: "snippet",
              q: `${motCle} cours exercice corrigé`,
              type: "video",
              maxResults: maxResultsPerKeyword,
              key: YOUTUBE_API_KEY,
              videoCategoryId: "27",
              videoDuration: "medium",
              order: "relevance",
              videoEmbeddable: true,
            },
          }
        );

        if (responseY.data) {
          Back.appel("cacheyoutube/ajoutlien", { cle: motCle, value: JSON.stringify(responseY.data) })

          responseY.data.items.forEach((item: any) => {
            if (item.id && item.id.videoId) {
              // const videoUrl = `https://www.youtube.com/watch?v=${item.id.videoId}`;
              // Éviter les doublons si plusieurs mots-clés pointent vers la même vidéo

              videoUrls.push(item);

            }
          });

          //console.log(videoUrls)


          return videoUrls

        } else {
          return []
        }

      } else {
        let liens = reponse.response.data[0].value
        liens = JSON.parse(liens)
        liens.items.forEach((item: any) => {
          if (item.id && item.id.videoId) {
            // const videoUrl = `https://www.youtube.com/watch?v=${item.id.videoId}`;
            // Éviter les doublons si plusieurs mots-clés pointent vers la même vidéo

            videoUrls.push(item);

          }
        });

        //console.log(videoUrls)

        return videoUrls
      }
    } else {
      return []
    }
  } catch (error) {
    console.log(error)
    return []
  }
}

