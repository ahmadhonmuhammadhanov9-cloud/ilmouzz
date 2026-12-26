import { supabase } from './supabaseClient';

// Supabase bir so‘rovda ko‘pi bilan 1000 qator qaytaradi, shuning uchun bo‘lib olamiz
export async function fetchAll(table) {
  const rows = [];
  for (;;) {
    const { data, error } = await supabase.from(table).select('*')
      .order('id').range(rows.length, rows.length + 999);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

export const som = (n) => `${Number(n || 0).toLocaleString('ru-RU')} so‘m`;

export async function toExcel(file, sheets) {
  let XLSX;
  try {
    XLSX = await import('xlsx');
  } catch {
    return window.alert('Excel yuklanmadi. Internetni tekshiring.');
  }
  const book = XLSX.utils.book_new();
  for (const [name, rows] of Object.entries(sheets)) {
    XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(rows), name);
  }
  XLSX.writeFile(book, `${file}.xlsx`);
}
