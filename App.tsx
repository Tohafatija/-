
import React, { useState, useEffect } from 'react';
import { Camera, History, Users, BookOpen, Globe, Baby, Sparkles, Loader2, Heart, ShieldCheck, PlayCircle } from 'lucide-react';
import { Language, AnalysisResult } from './types';
import { TRANSLATIONS } from './constants';
import Scanner from './components/Scanner';
import ResultView from './components/ResultView';
import HistoryList from './components/HistoryList';
import { analyzeBabyFood } from './services/geminiService';

type ViewState = 'home' | 'history' | 'result';

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('ar');
  const [view, setView] = useState<ViewState>('home');
  const [isScanning, setIsScanning] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<AnalysisResult[]>([]);

  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('babyfood_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('babyfood_history', JSON.stringify(history));
  }, [history]);

  const toggleLang = () => setLang(prev => prev === 'en' ? 'ar' : 'en');

  const handleCapture = async (base64: string) => {
    setIsScanning(false);
    setIsAnalyzing(true);
    setResult(null);
    try {
      const analysis = await analyzeBabyFood(base64, lang);
      const resultWithTimestamp = { ...analysis, timestamp: Date.now() };
      setResult(resultWithTimestamp);
      setHistory(prev => [resultWithTimestamp, ...prev].slice(0, 50)); // Keep last 50
      setView('result');
    } catch (err) {
      alert(lang === 'ar' ? "فشل التحليل. يرجى محاولة تصوير المكونات بوضوح." : "Analysis failed. Please try capturing the ingredients clearly.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearHistory = () => {
    if (window.confirm(lang === 'ar' ? 'هل أنت متأكد من مسح السجل بالكامل؟' : 'Are you sure you want to clear the entire history?')) {
      setHistory([]);
    }
  };

  const Logo = () => (
    <div className="flex flex-col items-center justify-center p-2">
      <div className="flex flex-col items-center">
        <div className="relative w-12 h-12 flex items-center justify-center scale-110">
           <div className="absolute inset-0 bg-green-50 rounded-full opacity-60"></div>
           <svg viewBox="0 0 100 100" className="w-10 h-10 drop-shadow-sm">
              <path 
                d="M50 25 C65 10, 95 25, 50 75 C5 25, 35 10, 50 25" 
                fill="none" 
                stroke="#64B974" 
                strokeWidth="5" 
                strokeLinecap="round"
              />
              <path 
                d="M50 85 L50 45 M50 65 L75 45 M50 75 L25 55" 
                stroke="#C5A059" 
                strokeWidth="5" 
                strokeLinecap="round" 
              />
              <path d="M50 45 Q55 35 60 45" stroke="#64B974" strokeWidth="2" fill="none" />
           </svg>
        </div>
        <div className="text-center mt-1 -space-y-1">
          <span className="text-[11px] font-black text-gray-800 block tracking-tight">Dr. Faid</span>
          <span className="text-[13px] font-black text-[#64B974] block">د. فيض</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen flex flex-col font-sans bg-[#FDFBF7] ${isRtl ? 'rtl' : 'ltr'}`}>
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-gray-100 px-6 py-2 flex justify-between items-center sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-2">
          <button onClick={() => setView('home')}>
            <Logo />
          </button>
          <div className="h-8 w-[1px] bg-gray-200 mx-2"></div>
          <div>
            <h1 className="text-lg font-black text-gray-800 leading-tight">{t.appName}</h1>
            <p className="text-[10px] text-green-600 font-bold uppercase tracking-wider">{t.shortDesc}</p>
          </div>
        </div>
        <button 
          onClick={toggleLang}
          className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 transition-all shadow-sm"
        >
          <Globe size={14} className="text-green-600" />
          {lang === 'en' ? 'العربية' : 'English'}
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-40">
        {isAnalyzing ? (
          <div className="h-[70vh] flex flex-col items-center justify-center p-8 space-y-6 text-center">
            <div className="relative">
              <div className="w-28 h-28 border-[6px] border-green-50 border-t-green-500 rounded-full animate-spin"></div>
              <ShieldCheck className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-green-500 animate-pulse" size={44} />
            </div>
            <div className="space-y-2">
              <p className="text-2xl font-black text-gray-800">{t.analyzing}</p>
              <p className="text-base text-gray-500 max-w-xs mx-auto">
                {isRtl 
                  ? 'يتم الفحص وفقاً للمعايير الصحية العالمية وتوصيات د. محمد فائد.' 
                  : 'Screening according to international health standards and Dr. Faid\'s guidelines.'}
              </p>
            </div>
          </div>
        ) : view === 'result' && result ? (
          <ResultView result={result} lang={lang} onBack={() => setView(history.length > 0 ? 'history' : 'home')} />
        ) : view === 'history' ? (
          <HistoryList 
            history={history} 
            lang={lang} 
            onSelect={(item) => {
              setResult(item);
              setView('result');
            }}
            onClear={clearHistory}
            onBack={() => setView('home')}
          />
        ) : (
          <div className="p-6 space-y-8 animate-fade-in max-w-2xl mx-auto w-full">
            {/* Hero Card */}
            <div className="bg-gradient-to-br from-green-50 via-white to-amber-50 p-8 rounded-[44px] border border-white shadow-2xl shadow-green-100/40 relative overflow-hidden group">
              <div className="relative z-10 space-y-5">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-green-500/10 text-green-700 rounded-full text-xs font-bold uppercase tracking-widest border border-green-500/10">
                  <ShieldCheck size={14} />
                  {isRtl ? 'صحة طفلك أولوية' : 'Your baby\'s health is a priority'}
                </div>
                <h2 className="text-3xl font-black text-gray-900 leading-[1.15]">
                  {isRtl ? 'غذاء طفلك أمانة.. افحصيه الآن 🍼' : 'Your baby\'s food is a trust.. Check it now 🍼'}
                </h2>
                <p className="text-gray-600 text-lg leading-relaxed max-w-[300px]">
                  {isRtl ? 'استخدمي الماسح الذكي للكشف عن المواد الحافظة، الملونات، والسكريات الخفية.' : 'Use the smart scanner to detect preservatives, colorings, and hidden sugars.'}
                </p>
                <button 
                  onClick={() => setIsScanning(true)}
                  className="bg-[#1A1A1A] text-white px-10 py-5 rounded-3xl font-black flex items-center gap-4 shadow-2xl shadow-gray-400 active:scale-95 transition-all hover:bg-black hover:-translate-y-1"
                >
                  <Camera size={28} />
                  <span className="text-xl uppercase">{t.scanBtn}</span>
                </button>
              </div>
              <div className="absolute -bottom-16 -right-16 w-80 h-80 bg-green-400/10 rounded-full blur-3xl group-hover:bg-green-400/20 transition-all duration-700"></div>
              <div className="absolute top-12 right-8 w-40 h-40 opacity-[0.05] rotate-12 pointer-events-none group-hover:rotate-0 transition-transform duration-700">
                 <Logo />
              </div>
            </div>

            {/* Test App Section */}
            <div className="bg-white p-2 rounded-[36px] shadow-lg border border-gray-100 overflow-hidden">
               <div className="flex items-center gap-4 p-4 border-b border-gray-50">
                  <div className="w-12 h-12 bg-pink-100 rounded-2xl flex items-center justify-center">
                    <PlayCircle className="text-pink-500" size={28} />
                  </div>
                  <div>
                    <h3 className="font-black text-gray-800 text-lg">{isRtl ? 'اختبري التطبيق' : 'Test the App'}</h3>
                    <p className="text-gray-400 text-xs">{isRtl ? 'جربي الفحص الآن' : 'Try scanning now'}</p>
                  </div>
               </div>
               <div className="p-6 text-center space-y-4">
                  <p className="text-gray-500 text-sm leading-relaxed">
                    {isRtl 
                      ? 'لا تملكي عبوة طعام بجانبك؟ يمكنك الضغط على الزر أدناه لبدء تجربة فحص حية.' 
                      : 'Don\'t have a food pack nearby? You can click the button below to start a live test experience.'}
                  </p>
                  <button 
                    onClick={() => setIsScanning(true)}
                    className="w-full bg-pink-50 text-pink-600 py-4 rounded-2xl font-black text-lg hover:bg-pink-100 transition-colors border-2 border-pink-100/50"
                  >
                    {isRtl ? 'ابدأي التجربة الآن' : 'Start Experience Now'}
                  </button>
               </div>
            </div>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-2 gap-5">
              <button className="bg-white p-6 rounded-[36px] border border-gray-100 shadow-md flex flex-col items-center gap-3 hover:shadow-xl transition-all group border-b-4 border-b-blue-500/10">
                <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-3xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                   <Users size={32} />
                </div>
                <div className="text-center">
                  <span className="font-black text-gray-800 text-base block leading-none">{t.communityBtn}</span>
                  <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider mt-1 block">{isRtl ? 'خبرات الأمهات' : 'Moms Experience'}</span>
                </div>
              </button>
              <button className="bg-white p-6 rounded-[36px] border border-gray-100 shadow-md flex flex-col items-center gap-3 hover:shadow-xl transition-all group border-b-4 border-b-orange-500/10">
                <div className="w-16 h-16 bg-orange-50 text-orange-500 rounded-3xl flex items-center justify-center group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
                   <BookOpen size={32} />
                </div>
                <div className="text-center">
                  <span className="font-black text-gray-800 text-base block leading-none">{t.tipsBtn}</span>
                  <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider mt-1 block">{isRtl ? 'مقالات طبية' : 'Medical Articles'}</span>
                </div>
              </button>
            </div>

            {/* Dr Faid Health Tips */}
            <section className="space-y-6">
              <div className="flex justify-between items-center px-4">
                <div className="flex items-center gap-3">
                  <div className="w-1.5 h-6 bg-green-500 rounded-full"></div>
                  <h3 className="font-black text-gray-900 text-2xl">{isRtl ? 'توصيات د. فيض' : 'Dr. Faid Insights'}</h3>
                </div>
                <button className="text-green-600 font-black text-sm hover:underline">{isRtl ? 'عرض الكل' : 'View all'}</button>
              </div>
              <div className="grid grid-cols-1 gap-5">
                {[
                  { 
                    title: isRtl ? 'السكريات المستترة' : 'Hidden Sugars', 
                    desc: isRtl ? 'انتبهي للمصطلحات مثل "مالتوديكسترين" فهي سكر متخفي يؤثر على المناعة.' : 'Watch out for terms like "Maltodextrin", it is hidden sugar that affects immunity.',
                    icon: <Sparkles className="text-amber-600" size={24} />,
                    color: 'bg-amber-50',
                    border: 'border-amber-100'
                  },
                  { 
                    title: isRtl ? 'الزيوت المهدرجة' : 'Hydrogenated Oils', 
                    desc: isRtl ? 'سموم قاتلة لنمو الدماغ والجهاز العصبي للرضيع، تجنبيها تماماً.' : 'Deadly toxins for brain development and nervous system, avoid completely.',
                    icon: <ShieldCheck className="text-red-500" size={24} />,
                    color: 'bg-red-50',
                    border: 'border-red-100'
                  }
                ].map((tip, i) => (
                  <div key={i} className={`bg-white p-6 rounded-[32px] border ${tip.border} flex gap-6 items-center hover:shadow-lg transition-all cursor-pointer group`}>
                    <div className={`w-14 h-14 ${tip.color} rounded-[20px] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                       {tip.icon}
                    </div>
                    <div>
                      <h4 className="font-black text-gray-900 text-lg leading-none">{tip.title}</h4>
                      <p className="text-gray-500 text-base mt-2 leading-relaxed">{tip.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Floating Bottom Navigation */}
      <div className="fixed bottom-10 left-8 right-8 z-40 max-w-md mx-auto">
        <nav className="bg-[#1A1A1A]/95 backdrop-blur-xl text-white px-10 py-5 rounded-[48px] flex justify-between items-center shadow-[0_20px_50px_rgba(0,0,0,0.3)] border border-white/5">
          <button 
            onClick={() => setView('history')}
            className={`p-2 transition-all flex flex-col items-center group ${view === 'history' ? 'text-green-500' : 'text-white/40 hover:text-white'}`}
          >
            <History size={28} className="group-hover:-translate-y-1 transition-transform" />
            <span className="text-[11px] mt-1 font-black uppercase tracking-widest">{isRtl ? 'السجل' : 'Logs'}</span>
          </button>
          
          <button 
            onClick={() => {
              setResult(null);
              setIsScanning(true);
            }}
            className="relative group -mt-10 scale-110"
          >
            <div className="absolute -inset-6 bg-green-500/30 rounded-full blur-2xl group-hover:bg-green-500/50 transition-all"></div>
            <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center relative z-10 shadow-2xl shadow-green-500/40 active:scale-90 hover:scale-105 transition-all border-4 border-[#1A1A1A]">
              <Camera size={38} className="text-white" />
            </div>
          </button>

          <button className="p-2 text-white/40 hover:text-white transition-all flex flex-col items-center group">
            <Users size={28} className="group-hover:-translate-y-1 transition-transform" />
            <span className="text-[11px] mt-1 font-black uppercase tracking-widest">{isRtl ? 'المجتمع' : 'Feed'}</span>
          </button>
        </nav>
      </div>

      {isScanning && (
        <Scanner 
          instruction={t.scanInstruction}
          onClose={() => setIsScanning(false)}
          onCapture={handleCapture}
        />
      )}

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        ::-webkit-scrollbar {
          width: 0px;
        }
        body {
          -webkit-tap-highlight-color: transparent;
        }
      `}</style>
    </div>
  );
};

export default App;
