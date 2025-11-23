import React from 'react';
import { Shift } from '../types';
import { formatDateIL } from '../utils/dateUtils';
import { Trash2, Clock, CalendarDays } from 'lucide-react';

interface Props {
  shifts: Shift[];
  onDelete: (id: string) => void;
}

export const ShiftTable: React.FC<Props> = ({ shifts, onDelete }) => {
  const totalHours = shifts.reduce((sum, s) => sum + s.hours, 0);

  if (shifts.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300 text-gray-500">
        <CalendarDays size={48} className="mx-auto mb-3 opacity-20" />
        <p>הטבלה ריקה. הוסף משמרות ידנית או השתמש בייבוא החכם.</p>
      </div>
    );
  }

  // Helper to get color for common shifts, or default for custom ones
  const getBadgeStyle = (type: string) => {
    const t = type.trim();
    if (t === 'בוקר') return 'bg-orange-100 text-orange-800';
    if (t === 'ערב') return 'bg-purple-100 text-purple-800';
    if (t === 'לילה') return 'bg-blue-100 text-blue-800';
    return 'bg-gray-100 text-gray-800'; // Default for everything else
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-right">
          <thead className="bg-gray-50 text-gray-700 font-medium">
            <tr>
              <th className="px-4 py-3">תאריך</th>
              <th className="px-4 py-3">שבוע</th>
              <th className="px-4 py-3">סוג משמרת</th>
              <th className="px-4 py-3">שעות</th>
              <th className="px-4 py-3">פעולות</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {shifts.map((shift) => (
              <tr key={shift.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-medium">{formatDateIL(shift.date)}</td>
                <td className="px-4 py-3 text-gray-500">{shift.weekNumber}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getBadgeStyle(shift.type as string)}`}>
                    {shift.type}
                  </span>
                </td>
                <td className="px-4 py-3 font-semibold">{shift.hours}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => onDelete(shift.id)}
                    className="text-red-400 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-gray-50 font-bold text-gray-900 border-t border-gray-200">
            <tr>
              <td colSpan={3} className="px-4 py-3">סיכום כללי</td>
              <td className="px-4 py-3 flex items-center gap-2">
                <Clock size={16} className="text-blue-600" />
                {totalHours} שעות
              </td>
              <td className="px-4 py-3">
                {shifts.length} משמרות
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};