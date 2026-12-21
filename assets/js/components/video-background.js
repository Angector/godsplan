// =========================================================
// video-background.js — تضمین پخش ویدیوی پس‌زمینه
// =========================================================

export function initVideoBackground() {
  const video = document.getElementById("authBgVideo");
  if (!video) return;

  // برخی مرورگرها نیاز دارند این ویژگی‌ها از طریق پراپرتی هم ست شوند
  video.muted = true;
  video.playsInline = true;
  video.loop = true;
  video.autoplay = true;

  const tryPlay = () => {
    const promise = video.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch(() => {
        /* اگر autoplay مسدود شد، در اولین تعامل کاربر تلاش مجدد می‌شود */
      });
    }
  };

  if (video.readyState >= 2) {
    tryPlay();
  } else {
    video.addEventListener("loadeddata", tryPlay, { once: true });
  }

  // تلاش مجدد در اولین تعامل کاربر (سیاست‌های سخت‌گیرانه autoplay)
  const resumeOnInteraction = () => {
    if (video.paused) tryPlay();
    window.removeEventListener("pointerdown", resumeOnInteraction);
    window.removeEventListener("keydown", resumeOnInteraction);
    window.removeEventListener("touchstart", resumeOnInteraction);
  };

  window.addEventListener("pointerdown", resumeOnInteraction, { once: true });
  window.addEventListener("keydown", resumeOnInteraction, { once: true });
  window.addEventListener("touchstart", resumeOnInteraction, { once: true });
}