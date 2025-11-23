import React, { useState } from 'react';
import { UserDetails, Shift } from './types';
import { UserDetailsForm } from './components/UserDetailsForm';
import { AIParsingSection } from './components/AIParsingSection';
import { ShiftTable } from './components/ShiftTable';
import { generateExcel } from './utils/excelGenerator';
import { FileSpreadsheet, Plus } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { getWeekNumber } from './utils/dateUtils';
import { ParsedData } from './services/geminiService';

const App: React.FC = () => {
  // State
  const [userDetails, setUserDetails] = useState<UserDetails>({
    fullName: '',
    phoneNumber: '',
    month: '', // Initialized empty, will be filled with exact Hebrew text from PDF
  });
  
  const [shifts, setShifts] = useState<Shift[]>([]);
  
  // Manual Add State
  const [isAdding, setIsAdding] = useState(false);
  const [newShift, setNewShift] = useState<Partial<Shift>>({ hours: 8, type: '' });

  const handleDataParsed = (data: ParsedData) => {
    // 1. Append Shifts
    setShifts(prev => [...prev, ...data.shifts]);
    
    // 2. Update User Details (Phone & Month)
    // We preserve the name if already entered, but update phone/month from PDF
    setUserDetails(prev => ({
      ...prev,
      phoneNumber: data.metadata.phoneNumber || prev.phoneNumber,
      month: data.metadata.month || prev.month
    }));
  };

  const handleAddShift = () => {
    if (newShift.date && newShift.hours && newShift.type) {
      const shiftToAdd: Shift = {
        id: uuidv4(),
        date: newShift.date,
        hours: Number(newShift.hours),
        type: newShift.type,
        weekNumber: getWeekNumber(newShift.date),
      };
      setShifts([...shifts, shiftToAdd]);
      setIsAdding(false);
      setNewShift({ hours: 8, type: '' }); // Reset
    }
  };

  const handleDeleteShift = (id: string) => {
    setShifts(shifts.filter(s => s.id !== id));
  };

  const handleExport = () => {
    generateExcel(shifts, userDetails);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 mb-8 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white shadow-md">
              <FileSpreadsheet size={24} />
            </div>
            <h1 className="text-xl font-bold text-gray-800">מחולל דוחות שעות</h1>
          </div>
          <div className="text-xs text-gray-500 hidden sm:block">
            מופעל על ידי Google Gemini 2.5
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4">
        
        {/* User Details Form (Simplified) */}
        <UserDetailsForm details={userDetails} onChange={setUserDetails} />

        {/* AI Import (PDF Only) */}
        <AIParsingSection onDataParsed={handleDataParsed} />

        {/* Actions Bar */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">פירוט משמרות</h2>
          <div className="flex gap-3">
            <button 
              onClick={() => setIsAdding(!isAdding)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors text-sm sm:text-base"
            >
              <Plus size={18} />
              <span className="hidden sm:inline">הוסף ידנית</span>
              <span className="sm:hidden">הוספה</span>
            </button>
            <button 
              onClick={handleExport}
              disabled={shifts.length === 0}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm text-sm sm:text-base"
            >
              <FileSpreadsheet size={18} />
              <span className="hidden sm:inline">הורד לאקסל</span>
              <span className="sm:hidden">אקסל</span>
            </button>
          </div>
        </div>

        {/* Manual Add Form (Collapsible) */}
        {isAdding && (
          <div className="bg-white p-4 rounded-xl border border-gray-200 mb-4 animate-fade-in-down">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">תאריך</label>
                <input 
                  type="date" 
                  className="w-full p-2 border border-gray-300 rounded-md"
                  onChange={e => setNewShift({...newShift, date: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">סוג משמרת (טקסט חופשי)</label>
                <input 
                  type="text"
                  className="w-full p-2 border border-gray-300 rounded-md"
                  placeholder="למשל: בוקר, ערב, הפקה..."
                  value={newShift.type}
                  onChange={e => setNewShift({...newShift, type: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">שעות</label>
                <input 
                  type="number" 
                  step="0.5"
                  className="w-full p-2 border border-gray-300 rounded-md"
                  value={newShift.hours}
                  onChange={e => setNewShift({...newShift, hours: Number(e.target.value)})}
                />
              </div>
              <button 
                onClick={handleAddShift}
                className="bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 font-medium"
              >
                שמור
              </button>
            </div>
          </div>
        )}

        {/* Table */}
        <ShiftTable shifts={shifts} onDelete={handleDeleteShift} />

      </main>
    </div>
  );
};

export default App;