
import React from 'react';
import { Trash2, ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle, XCircle, Clock } from 'lucide-react';
import { AnalysisResult, SafetyStatus, Language } from '../types';

interface HistoryListProps {
  history: AnalysisResult[];
  lang: Language;
  onSelect: (result: AnalysisResult) => void;
  onClear: () => void;
  onBack: () => void;
}

const HistoryList: React.FC<HistoryListProps> = ({ history, lang, onSelect, onClear, onBack }) => {
  const isRtl = lang === 'ar';

  const statusIcons = {
    [SafetyStatus.SAFE]: <CheckCircle2 className="text-green-500" size={20} />,
    [SafetyStatus.CAUTION]: <AlertTriangle className="text-yellow-500" size={20} />,
    [SafetyStatus.UNSAFE]: <XCircle className="text-red-500" size={20} />
  };

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return '';
    return new Date(timestamp).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className={`p-6 max-w-2xl mx-auto space-y-6 animate-fade-in ${isRtl ? 'rtl' : 'ltr'}`}>
      <div className="flex justify-between items-center">
        <button onClick={onBack} className="flex items-center gap-2 text-gray-600 font-bold hover:text-gray-900">
          {isRtl ? <ChevronRight size={20}/> : <ChevronLeft size={20}/>}
          {lang === 'ar' ? 'الرئيسية' : 'Home'}
        </button>
        {history.length > 0 && (
          <button 
            onClick={onClear}
            className="flex items-center gap-1 text-red-500 text-sm font-bold hover:bg-red-50 px-3 py-1.5 rounded-xl transition-colors"
          >
            <Trash2 size={16} />
            {lang === 'ar' ? 'مسح السجل' : 'Clear All'}
          </button>
        )}
      </div>

      <h2 className="text-2xl font-black text-gray-800">
        {lang === 'ar' ? 'سجل الفحص' : 'Scan History'}
      </h2>

      {history.length === 0 ? (
        <div className="bg-white rounded-[32px] p-12 text-center border border-dashed border-gray-200 space-y-4">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto">
            <Clock className="text-gray-300" size={32} />
          </div>
          <p className="text-gray-400 font-medium">
            {lang === 'ar' ? 'لا يوجد سجل فحص بعد' : 'No scan history yet'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item, index) => (
            <button
              key={item.timestamp || index}
              onClick={() => onSelect(item)}
              className="w-full bg-white p-5 rounded-[24px] border border-gray-100 shadow-sm flex items-center justify-between hover:border-green-200 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="shrink-0">
                  {statusIcons[item.status]}
                </div>
                <div className="text-left rtl:text-right">
                  <h4 className="font-black text-gray-800 group-hover:text-green-600 transition-colors">
                    {item.productName}
                  </h4>
                  <p className="text-[11px] text-gray-400 font-medium">
                    {formatDate(item.timestamp)}
                  </p>
                </div>
              </div>
              {isRtl ? <ChevronLeft size={18} className="text-gray-300" /> : <ChevronRight size={18} className="text-gray-300" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryList;
