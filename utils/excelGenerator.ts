import * as XLSX from 'xlsx';
import { Shift, UserDetails } from '../types';
import { formatDateIL } from './dateUtils';

export const generateExcel = (shifts: Shift[], userDetails: UserDetails) => {
  // 1. Prepare Data
  const sortedShifts = [...shifts].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const totalHours = sortedShifts.reduce((sum, s) => sum + s.hours, 0);
  const totalShifts = sortedShifts.length;

  // 2. Create Worksheet Structure
  // We will build an array of arrays (AOH) to create the sheet
  const wsData: any[][] = [
    ['כרטיס עבודה חודשי'], // Title
    [], // Spacer
    ['שם מלא:', userDetails.fullName],
    ['מספר טלפון:', userDetails.phoneNumber],
    ['חודש דיווח:', userDetails.month],
    [], // Spacer
    ['מספר שבוע', 'סוג משמרת', 'תאריך', 'כמות שעות'], // Headers
  ];

  // Add rows
  sortedShifts.forEach(shift => {
    wsData.push([
      shift.weekNumber,
      shift.type,
      formatDateIL(shift.date),
      shift.hours
    ]);
  });

  // Add Footer totals
  wsData.push([]);
  wsData.push(['', '', 'סה"כ שעות:', totalHours]);
  wsData.push(['', '', 'סה"כ משמרות:', totalShifts]);

  // 3. Create Workbook and Worksheet
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Style hint: Set column widths (approximate)
  ws['!cols'] = [{ wch: 15 }, { wch: 20 }, { wch: 20 }, { wch: 15 }];

  // RTL Hint for Excel (Workbook View)
  wb.Workbook = {
    Views: [{ RTL: true }]
  };

  XLSX.utils.book_append_sheet(wb, ws, 'דיווח שעות');

  // 4. Download
  const fileName = `WorkCard_${userDetails.fullName}_${userDetails.month}.xlsx`;
  XLSX.writeFile(wb, fileName);
};