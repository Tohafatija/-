
import { TranslationStrings } from './types';

export const TRANSLATIONS: Record<'en' | 'ar', TranslationStrings> = {
  en: {
    appName: "BabyFood Check",
    shortDesc: "Healthy food for your little one",
    scanBtn: "Scan Product",
    historyBtn: "History",
    communityBtn: "Community",
    tipsBtn: "Nutrition Tips",
    safeLabel: "Safe - Go ahead!",
    cautionLabel: "Caution - Use sparingly",
    unsafeLabel: "Not Recommended",
    reasonsTitle: "Why?",
    alternativesTitle: "Healthy Alternatives",
    allergensTitle: "Allergy Alerts",
    scanInstruction: "Point your camera at the ingredients label",
    analyzing: "Analyzing food safety...",
    backHome: "Back Home"
  },
  ar: {
    appName: "غذاء طفلك",
    shortDesc: "غذاء صحي وآمن لصغيرك",
    scanBtn: "فحص المنتج",
    historyBtn: "السجل",
    communityBtn: "المجتمع",
    tipsBtn: "نصائح غذائية",
    safeLabel: "آمن - ممتاز لطفلك",
    cautionLabel: "حذر - يستخدم باعتدال",
    unsafeLabel: "غير موصى به",
    reasonsTitle: "لماذا؟",
    alternativesTitle: "بدائل صحية",
    allergensTitle: "تنبيهات الحساسية",
    scanInstruction: "وجه الكاميرا نحو ملصق المكونات",
    analyzing: "جاري تحليل سلامة الغذاء...",
    backHome: "العودة للرئيسية"
  }
};
