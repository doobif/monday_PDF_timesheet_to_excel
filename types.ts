
export interface Shift {
  id: string;
  date: string; // YYYY-MM-DD
  type: string; // Free text (Hebrew/English)
  hours: number;
  weekNumber: number;
}

export interface UserDetails {
  fullName: string;
  phoneNumber: string;
  month: string;
}
