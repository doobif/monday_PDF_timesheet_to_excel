import React, { useState, useRef } from 'react';
import { Wand2, FileText, AlertCircle, FileUp, FileType } from 'lucide-react';
import { parseShiftsWithAI, ParsedData } from '../services/geminiService';

interface Props {
  onDataParsed: (data: ParsedData) => void;
}

export const AIParsingSection: React.FC<Props> = ({ onDataParsed }) => {
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      setError('אנא בחר קובץ PDF בלבד.');
      return;
    }

    setFileName(file.name);
    setLoading(true);
    setError('');
    setStatusMsg('קורא את קובץ ה-PDF...');

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64String = (reader.result as string).split(',')[1];
        setStatusMsg('הבינה המלאכותית מנתחת את המסמך לחילוץ פרטים ומשמרות...');
        
        try {
            const result = await parseShiftsWithAI({ type: 'pdf', content: base64String });
            
            if (result.shifts.length === 0) {
                setError('לא נמצאו נתוני משמרות תקינים בקובץ.');
            } else {
                onDataParsed(result);
                setStatusMsg('');
                // Note: We keep filename visible to show success state
            }
        } catch (innerErr) {
             throw new Error('שגיאה בפענוח הנתונים מה-PDF');
        } finally {
            setLoading(false);
        }
      };
      
      reader.onerror = () => {
        setError('שגיאה בקריאת הקובץ');
        setLoading(false);
      };
      
      reader.readAsDataURL(file);
    } catch (err) {
      setError('שגיאה כללית בטעינת הקובץ.');
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <h2 className="text-lg font-bold text-indigo-700 flex items-center gap-2">
          <Wand2 size={20} />
          טעינת נתונים
        </h2>
      </div>

      <div className="transition-all duration-300">
        <p className="text-sm text-gray-600 mb-3">
          העלה את קובץ ה-PDF שקיבלת (למשל ייצוא מ-Monday). המערכת תזהה אוטומטית את המשמרות, הטלפון וחודש הדיווח.
        </p>
        
        <div 
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer relative
            ${loading ? 'bg-gray-50 border-indigo-200' : 'bg-gray-50 border-gray-300 hover:bg-gray-100 hover:border-indigo-300'}
          `}
          onClick={() => !loading && fileInputRef.current?.click()}
        >
          <input 
            type="file" 
            ref={fileInputRef}
            className="hidden" 
            accept="application/pdf"
            onChange={handleFileUpload}
            disabled={loading}
          />
          
          <div className={`transition-opacity duration-300 ${loading ? 'opacity-50' : 'opacity-100'}`}>
            <FileType className="mx-auto text-indigo-400 mb-2" size={40} />
            <p className="text-gray-700 font-medium">לחץ לבחירת קובץ PDF</p>
            <p className="text-gray-400 text-xs mt-1">מקסימום 20MB</p>
          </div>

          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/60 rounded-xl z-10 backdrop-blur-[1px]">
                <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-2"></div>
                <p className="text-xs text-indigo-700 font-medium animate-pulse">{statusMsg}</p>
            </div>
          )}

          {!loading && fileName && (
            <div className="mt-4 inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full text-sm font-medium animate-fade-in">
              <FileText size={14} />
              {fileName}
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-start gap-2 text-red-700 text-sm animate-fade-in">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};