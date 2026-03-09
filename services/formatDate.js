// frontend/services/formatDate.js

const MONTHS_SHORT = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.',
                      'ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];

// แปลง ISO string หรือ "YYYY-MM-DD" → Date object ที่ถูกต้อง (ไม่ shift timezone)
const parseDate = (str) => {
  if (!str) return null;
  // ถ้าเป็น "YYYY-MM-DD" ให้ parse เป็น local time ตรงๆ ไม่ใช่ UTC
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  // ISO string เช่น "2026-03-07T17:00:00.000Z" → แปลงเป็น local
  return new Date(str);
};

// "7 มี.ค. 2569"
export const formatDate = (str) => {
  const d = parseDate(str);
  if (!d || isNaN(d)) return '-';
  const buddhistYear = d.getFullYear() + 543;
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${buddhistYear}`;
};

// day: "07", month: "มี.ค."  (สำหรับ date column ใน card)
export const formatDateParts = (str) => {
  const d = parseDate(str);
  if (!d || isNaN(d)) return { day: '--', month: '---' };
  return {
    day:   String(d.getDate()).padStart(2, '0'),
    month: MONTHS_SHORT[d.getMonth()],
  };
};