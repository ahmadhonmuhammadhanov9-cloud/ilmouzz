import { LuUsers, LuLayers, LuWallet, LuTriangleAlert, LuFileSpreadsheet, LuShieldCheck } from 'react-icons/lu';
import '../styles/about.css';

const VAZIFALAR = [
  [LuUsers, 'O‘quvchilar', 'Ma’lumotlarni tartibli saqlash va tahrirlash'],
  [LuLayers, 'Kurs va guruhlar', 'Kurslar, guruhlar va oylik narxlar'],
  [LuWallet, 'Oylik to‘lovlar', 'Har bir oy alohida qayd etiladi'],
  [LuTriangleAlert, 'Qarzdorlik', 'Qarz avtomatik hisoblanadi'],
  [LuFileSpreadsheet, 'Hisobotlar', 'Ma’lumotlarni Excelga yuklash'],
  [LuShieldCheck, 'Xavfsizlik', 'Har bir account faqat o‘z ma’lumotini ko‘radi'],
];

export default function About() {
  return (
    <article className="about">
      <header className="about-hero">
        <h1>Ilmo</h1>
        <span>demo 1.0</span>
      </header>

      <section className="about-intro">
        <h2>Ilmo haqida</h2>
        <p>Ilmo — o‘quv markazlari faoliyatini raqamli boshqarish uchun yaratilgan web-platforma.
          U o‘quvchilar, kurslar, guruhlar va to‘lovlarni bir joyga jamlaydi.</p>
      </section>

      <h2>Vazifalari</h2>
      <div className="about-grid">
        {VAZIFALAR.map(([Icon, title, text], i) => (
          <div className="about-item" key={title} style={{ '--i': i }}>
            <Icon />
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </div>

      <footer>
        <p>Powered by <b>OnlyCode</b></p>
        <p>Creator: <b>Ahmadxon Muhammadhanov</b></p>
      </footer>
    </article>
  );
}
