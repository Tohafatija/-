
import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, ChevronLeft, ChevronRight, Info, AlertCircle, Share2, Baby, Calendar } from 'lucide-react';
import { AnalysisResult, SafetyStatus, Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface ResultViewProps {
  result: AnalysisResult;
  lang: Language;
  onBack: () => void;
}

const ResultView: React.FC<ResultViewProps> = ({ result, lang, onBack }) => {
  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';

  const statusColors = {
    [SafetyStatus.SAFE]: "bg-green-100 text-green-700 border-green-200",
    [SafetyStatus.CAUTION]: "bg-yellow-100 text-yellow-700 border-yellow-200",
    [SafetyStatus.UNSAFE]: "bg-red-100 text-red-700 border-red-200"
  };

  const statusIcons = {
    [SafetyStatus.SAFE]: <CheckCircle2 className="w-12 h-12" />,
    [SafetyStatus.CAUTION]: <AlertTriangle className="w-12 h-12" />,
    [SafetyStatus.UNSAFE]: <XCircle className="w-12 h-12" />
  };

  const statusLabels = {
    [SafetyStatus.SAFE]: t.safeLabel,
    [SafetyStatus.CAUTION]: t.cautionLabel,
    [SafetyStatus.UNSAFE]: t.unsafeLabel
  };

  const handleShare = async () => {
    const shareText = lang === 'ar'
      ? `لقد قمت بفحص "${result.productName}" باستخدام تطبيق BabyFood Check. النتيجة: ${statusLabels[result.status]}. صحة طفلي أولوية! 🍼✨`
      : `I just checked "${result.productName}" using the BabyFood Check app. Result: ${statusLabels[result.status]}. My baby's health is a priority! 🍼✨`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: t.appName,
          text: shareText,
          url: window.location.href,
        });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.error("Error sharing:", err);
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${shareText}\n${window.location.href}`);
        alert(lang === 'ar' ? "تم نسخ النتيجة للمشاركة بنجاح!" : "Result copied to clipboard!");
      } catch (err) {
        console.error("Clipboard copy failed:", err);
      }
    }
  };

  return (
    <div className={`p-6 max-w-2xl mx-auto space-y-6 pb-20 animate-fade-in ${isRtl ? 'rtl' : 'ltr'}`}>
      <div className="flex justify-between items-center mb-2">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-bold group"
        >
          {isRtl ? <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform"/> : <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform"/>}
          {t.backHome}
        </button>

        <button 
          onClick={handleShare}
          className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-2xl text-gray-800 font-black hover:bg-gray-50 shadow-sm transition-all active:scale-95 hover:shadow-md border-b-4 border-b-pink-100"
        >
          <Share2 size={18} className="text-pink-500" />
          <span className="text-sm uppercase tracking-wider">{lang === 'ar' ? 'مشاركة النتيجة' : 'Share Result'}</span>
        </button>
      </div>

      <div className={`rounded-[44px] p-10 border-2 flex flex-col items-center text-center space-y-6 shadow-xl relative overflow-hidden ${statusColors[result.status]}`}>
        <div className="bg-white/40 p-5 rounded-full backdrop-blur-md shadow-inner">
          {statusIcons[result.status]}
        </div>
        <div>
          <h2 className="text-3xl font-black mb-2 tracking-tight">{result.productName}</h2>
          <p className="text-xl font-black opacity-90">{statusLabels[result.status]}</p>
        </div>
        
        {/* Enhanced Age Suitability Badge */}
        <div className="flex flex-col items-center gap-2 w-full max-w-xs">
          <div className="flex items-center gap-2 px-6 py-3 bg-white/70 rounded-[24px] shadow-sm border border-white/40 backdrop-blur-sm w-full justify-center group hover:scale-105 transition-transform duration-300">
             <div className="p-1.5 bg-blue-100 rounded-lg text-blue-600">
               <Baby size={18} />
             </div>
             <div className="flex flex-col items-start rtl:items-end">
               <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 leading-none mb-1">
                 {lang === 'ar' ? 'الفئة العمرية' : 'Age Suitability'}
               </span>
               <span className="text-sm font-black text-gray-800 leading-none">
                 {result.ageSuitability}
               </span>
             </div>
          </div>
          
          {/* Visual indicator for age relevance (conceptual) */}
          <div className="w-full h-1.5 bg-black/5 rounded-full overflow-hidden mt-1">
             <div className="h-full bg-blue-400 rounded-full w-2/3 animate-pulse opacity-50"></div>
          </div>
        </div>
      </div>

      {result.allergenAlerts && result.allergenAlerts.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-[32px] p-7 flex gap-5 shadow-sm">
          <div className="bg-white rounded-2xl p-2 shrink-0 h-fit shadow-sm">
            <AlertCircle className="text-orange-500" size={24} />
          </div>
          <div>
            <h3 className="font-black text-orange-900 text-lg">{t.allergensTitle}</h3>
            <ul className="list-disc list-inside text-orange-800 text-base mt-2 space-y-1">
              {result.allergenAlerts.map((item, idx) => <li key={idx} className="font-bold">{item}</li>)}
            </ul>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-[36px] p-8 shadow-md border border-gray-100 transition-transform hover:-translate-y-1">
          <h3 className="font-black text-gray-900 flex items-center gap-3 mb-5 text-xl">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
              <Info size={22} className="text-blue-500" />
            </div>
            {t.reasonsTitle}
          </h3>
          <ul className="space-y-4">
            {result.reasons.map((reason, idx) => (
              <li key={idx} className="text-gray-600 text-base flex gap-3 leading-relaxed font-medium">
                <span className="text-blue-400 font-black">•</span>
                {reason}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-[36px] p-8 shadow-md border border-gray-100 transition-transform hover:-translate-y-1">
          <h3 className="font-black text-gray-900 flex items-center gap-3 mb-5 text-xl">
            <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
              <CheckCircle2 size={22} className="text-green-500" />
            </div>
            {t.alternativesTitle}
          </h3>
          <ul className="space-y-4">
            {result.alternatives.map((alt, idx) => (
              <li key={idx} className="text-gray-700 text-base flex gap-3 leading-relaxed font-black">
                <span className="text-green-500">★</span>
                {alt}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-white rounded-[36px] p-8 border border-gray-100 shadow-sm">
        <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-5 border-b border-gray-50 pb-3">
          {lang === 'ar' ? 'المكونات التي تم تحليلها' : 'Analyzed Ingredients'}
        </h3>
        <div className="flex flex-wrap gap-2.5">
          {result.ingredients.map((ing, idx) => (
            <span key={idx} className="px-5 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-black text-gray-800 shadow-sm hover:bg-green-50 hover:border-green-200 transition-colors">
              {ing}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ResultView;
