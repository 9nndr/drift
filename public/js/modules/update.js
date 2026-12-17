import { translations, t } from "../i18n/index.js";
import { Share } from "../utils/index.js";
import { showInfoModal } from "./modals.js";
import {
  currentLang,
  howToUseBtn,
  aboutAppBtn,
  shareAppBtn,
} from "./core.js";

howToUseBtn?.addEventListener("click", () => {
  const lang = translations[currentLang];
  const steps = lang["howtouse-steps"]
    .map((s, i) => `${i + 1}. ${s}`)
    .join("<br><br>");
  showInfoModal(lang["label-howtouse"], steps);
});

aboutAppBtn?.addEventListener("click", () => {
  const lang = translations[currentLang];
  showInfoModal(lang["label-about"], lang["about-text"]);
});

shareAppBtn?.addEventListener("click", async () => {
  const lang = translations[currentLang];
  if (window.Capacitor?.isNativePlatform?.() && Share) {
    await Share.share({
      title: "Drift App",
      text: lang["share-msg"],
      dialogTitle: "Share Drift",
    });
  } else {
    if (navigator.share) {
      navigator.share({
        title: "Drift App",
        text: lang["share-msg"],
        });
    } else {
      showToast(t("toast-share-not-supported"));
    }
  }
});
