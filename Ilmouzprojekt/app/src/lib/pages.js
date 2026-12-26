export const PAGES = {
  students: { title: 'O‘quvchilar', fields: [
    { key: 'first_name', label: 'Ism' },
    { key: 'last_name', label: 'Familiya' },
    { key: 'phone', label: 'Telefon', type: 'tel', optional: true },
    { key: 'group_id', label: 'Guruh', ref: 'groups', optional: true },
    { key: 'joined_on', label: 'Qo‘shilgan sana', type: 'date' },
  ] },
  groups: { title: 'Guruhlar', fields: [
    { key: 'name', label: 'Guruh nomi' },
    { key: 'course_id', label: 'Kurs', ref: 'courses' },
  ] },
  courses: { title: 'Kurslar', fields: [
    { key: 'name', label: 'Kurs nomi' },
    { key: 'monthly_fee', label: 'Oylik narx (so‘m)', type: 'number', min: 0 },
  ] },
  payments: { title: 'To‘lovlar', fields: [
    { key: 'student_id', label: 'O‘quvchi', ref: 'students' },
    { key: 'amount', label: 'Summa (so‘m)', type: 'number', min: 1 },
    { key: 'month', label: 'Qaysi oy uchun', type: 'date' },
    { key: 'paid_on', label: 'To‘lov sanasi', type: 'date' },
    { key: 'note', label: 'Izoh', optional: true },
  ] },
};

export const nameOf = (r) => r.name ?? `${r.first_name} ${r.last_name}`;
// o', o’, o‘ bir xil hisoblanadi
export const norm = (s) => s.toLowerCase().replace(/['’‘ʻʼ`]/g, '');
export const today = () => new Date().toLocaleDateString('sv');
