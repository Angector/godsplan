export const CONFIG = {
  appName: 'کارگاه',
  appVersion: '0.2.0',

  devMode: false,

  auth: {
    /**
     * ویدیوی اصلی پس‌زمینه — مسیر دقیق فایل خودت.
     * اگر فایل جای دیگری است، همین مقدار را تغییر بده.
     */
    defaultVideoUrl: 'assets/media/videos/auth-background.mp4',

    /**
     * مسیرهای جایگزین در صورت ۴۰۴.
     * قبل از نمایش fallback گرادیانی امتحان می‌شوند.
     */
    videoFallbacks: [
      'assets/media/videos/auth-background.webm',
      'assets/media/videos/background.mp4',
      'assets/media/videos/bg.mp4',
    ],

    maxVideoFileSize: 50 * 1024 * 1024,
    minPasswordLength: 8,
    videoCrop: 1.04,
  },
};