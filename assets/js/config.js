/**
 * Application configuration.
 * Central place for constants and feature flags.
 */

export const CONFIG = {
  appName: 'کارگاه',
  appVersion: '0.1.0',

  /**
   * حالت توسعه:
   * - true  → پنل تنظیمات پس‌زمینه (Dev Panel) فعال می‌شود.
   * - false → برای انتشار نهایی.
   *
   * همچنین با افزودن ?dev=1 به انتهای آدرس صفحه، پنل به‌صورت اجباری فعال می‌شود.
   */
  devMode: false,

  auth: {
    /**
     * آدرس ویدیوی پیش‌فرض پس‌زمینه.
     * برای پس‌زمینه دائمی، فایل MP4 یا WebM را در مسیر زیر قرار دهید:
     *   assets/media/videos/auth-background.mp4
     * سپس مقدار زیر را تنظیم کنید:
     *   defaultVideoUrl: 'assets/media/videos/auth-background.mp4'
     *
     * اگر خالی باشد، پس‌زمینه گرادیانی نرم نمایش داده می‌شود.
     */
    defaultVideoUrl: 'assets/media/videos/auth-background.mp4',

    /** حداکثر حجم فایل ویدیو برای آپلود محلی (بایت). */
    maxVideoFileSize: 50 * 1024 * 1024, // 50MB

    /** حداقل طول رمز عبور. */
    minPasswordLength: 8,
  },
};