// =========================================================
// config.js — پیکربندی کاروسل و ویدیو
// =========================================================

export const CONFIG = {
  video: {
    src: "assets/media/videos/auth-background.mp4",
  },

  carousel: {
    interval: 4500, // میلی‌ثانیه
    transitionMs: 600,

    slides: [
      {
        id: "slide-01",
        image: "assets/media/images/auth/1.jpg",
        title: "پروژه‌هات رو هوشمندانه مدیریت کن",
        description:
          "از ایده تا اجرا، تمام مراحل پروژه‌هات رو در یک فضای یکپارچه دنبال کن.",
      },
      {
        id: "slide-02",
        image: "assets/media/images/auth/2.jpg",
        title: "برای هدف‌هات برنامه‌ریزی کن",
        description:
          "زمان، وظایف و عادت‌هات رو با نظم و تمرکز بیشتری مدیریت کن.",
      },
      {
        id: "slide-03",
        image: "assets/media/images/auth/3.jpg",
        title: "با دوستانت پیشرفت کن",
        description:
          "پروژه‌های مشترک بساز، دوستانت رو دعوت کن و با هم به اهدافتون برسید.",
      },
    ],
  },
};