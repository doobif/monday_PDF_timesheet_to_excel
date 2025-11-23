import React from 'react';
import { UserDetails } from '../types';
import { User, Phone, Calendar } from 'lucide-react';

interface Props {
  details: UserDetails;
  onChange: (details: UserDetails) => void;
}

export const UserDetailsForm: React.FC<Props> = ({ details, onChange }) => {
  const handleChange = (field: keyof UserDetails, value: string) => {
    onChange({ ...details, [field]: value });
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
      <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-blue-600">
        <User size={20} />
        פרטי עובד
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Full Name - Editable */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">שם מלא</label>
          <div className="relative">
            <input
              type="text"
              value={details.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
              className="w-full pr-10 pl-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="ישראל ישראלי"
              autoFocus
            />
            <User size={16} className="absolute right-3 top-3 text-gray-400" />
          </div>
        </div>

        {/* Phone Number - Read Only */}
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">מספר טלפון (מתוך ה-PDF)</label>
          <div className="relative">
            <input
              type="text"
              value={details.phoneNumber}
              readOnly
              disabled
              className="w-full pr-10 pl-3 py-2 border border-gray-200 bg-gray-50 text-gray-600 rounded-lg cursor-not-allowed"
              placeholder="ממתין לטעינת קובץ..."
            />
            <Phone size={16} className="absolute right-3 top-3 text-gray-400" />
          </div>
        </div>

        {/* Month - Read Only (Now Text for Hebrew strings) */}
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">חודש דיווח (מתוך ה-PDF)</label>
          <div className="relative">
            <input
              type="text"
              value={details.month}
              readOnly
              disabled
              className="w-full pr-10 pl-3 py-2 border border-gray-200 bg-gray-50 text-gray-600 rounded-lg cursor-not-allowed"
              placeholder="למשל: משמרות נובמבר 2025"
            />
            <Calendar size={16} className="absolute right-3 top-3 text-gray-400" />
          </div>
        </div>
      </div>
    </div>
  );
};