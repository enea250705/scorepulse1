import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: {
    translation: {
      home: "Home",
      fixtures: "Fixtures",
      favorites: "Favorites",
      standings: "Standings",
      alerts: "Alerts",
      search: "Search teams, players...",
      live: "Live",
      finished: "Finished",
      scheduled: "Scheduled",
      today: "Today",
      tomorrow: "Tomorrow",
      yesterday: "Yesterday",
    },
  },
  it: {
    translation: {
      home: "Casa",
      fixtures: "Partite",
      favorites: "Preferiti",
      standings: "Classifiche",
      alerts: "Avvisi",
      search: "Cerca squadre, giocatori...",
      live: "Live",
      finished: "Finita",
      scheduled: "Programmata",
      today: "Oggi",
      tomorrow: "Domani",
      yesterday: "Ieri",
    },
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "en",
    fallbackLng: "en",
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;