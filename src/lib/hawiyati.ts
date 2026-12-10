/** روابط تطبيق هويتي (Kuwait Mobile ID / PACI) */
export const HAWIYATI_IOS_STORE = "https://apps.apple.com/app/kuwait-mobile-id/id1445391234";
export const HAWIYATI_ANDROID_STORE =
  "https://play.google.com/store/apps/details?id=kw.gov.paci.PACIMobileID";

export function isAppleDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPhone|iPad|iPod/i.test(navigator.userAgent);
}

export function isAndroidDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android/i.test(navigator.userAgent);
}

/** يفتح التطبيق إن وُجد، وإلا متجر التطبيقات حسب الجهاز */
export function openHawiyatiApp(platform: "ios" | "android" | "auto" = "auto") {
  const target =
    platform === "ios" ? "ios" : platform === "android" ? "android" : isAppleDevice() ? "ios" : "android";

  const storeUrl = target === "ios" ? HAWIYATI_IOS_STORE : HAWIYATI_ANDROID_STORE;
  window.location.href = storeUrl;
}