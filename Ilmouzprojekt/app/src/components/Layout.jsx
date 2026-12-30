import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LuLayoutDashboard, LuUsers, LuLayers, LuBookOpen, LuWallet, LuFileSpreadsheet, LuPencil, LuSun, LuMoon, LuLogOut, LuInfo } from 'react-icons/lu';
import EditModal from './EditModal';
import { useAuth } from '../context/AuthContext';

const LINKS = [['/', 'Bosh sahifa', LuLayoutDashboard], ['/students', 'O‘quvchilar', LuUsers],
  ['/groups', 'Guruhlar', LuLayers], ['/courses', 'Kurslar', LuBookOpen],
  ['/payments', 'To‘lovlar', LuWallet],
  ['/reports', 'Hisobotlar', LuFileSpreadsheet]],
  ['/about', 'Biz haqimizda', LuInfo];

export default function Layout() {
  const { profile, user, logout } = useAuth();
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  const [editing, setEditing] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <div className="shell">
      <aside className="nav">
        <b className="brand"><span>L</span>ILMO</b>
        <nav>{LINKS.map(([to, t, Icon]) => <NavLink key={to} to={to} end><Icon />{t}</NavLink>)}</nav>
        <div className="user">
          <span>{profile.full_name || user.email}</span>
          <button className="icon" title="Ismni tahrirlash" onClick={() => setEditing(true)}><LuPencil /></button>
          <button className="icon" title="Mavzu" onClick={() => setDark(!dark)}>{dark ? <LuSun /> : <LuMoon />}</button>
          <button className="icon" title="Chiqish" onClick={logout}><LuLogOut /></button>
        </div>
      </aside>
      <main className="page"><Outlet /></main>
      {editing && <EditModal table="profiles" row={profile} fields={[{ key: 'full_name', label: 'Ismingiz' }]}
        onClose={() => setEditing(false)} onSaved={() => window.location.reload()} />}
    </div>
  );
}
