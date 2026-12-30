import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Crud from './components/Crud';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Sign from './pages/Sign';
import ResetPassword from './pages/ResetPassword';
import About from './pages/About';
import { PAGES } from './lib/pages';
import './styles/app.css';
import './styles/responsive.css';
import './styles/polish.css';

const Reports = lazy(() => import('./pages/Reports'));

function AdminOnly() {
  const { user, profile, loading, logout } = useAuth();
  if (loading) return <div className="center"><div className="loader" />Yuklanmoqda…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (profile?.role !== 'admin') {
    return (
      <div className="center">
        <h1>Ruxsat yo‘q</h1>
        <p>Bu bo‘lim hozircha faqat admin uchun.</p>
        <button className="btn" onClick={logout}>Chiqish</button>
      </div>
    );
  }
  return <Layout />;
}

function GuestOnly() {
  const { user, loading } = useAuth();
  if (loading && !user) return null;
  return user ? <Navigate to="/" replace /> : <Outlet />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestOnly />}>
          <Route path="/login" element={<Login />} />
          <Route path="/sign" element={<Sign />} />
        </Route>
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route element={<AdminOnly />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/reports" element={<Suspense fallback={<div className="loader" />}><Reports /></Suspense>} />
          <Route path="/about" element={<About />} />
          {Object.entries(PAGES).map(([table, page]) => (
            <Route key={table} path={`/${table}`}
              element={<Crud key={table} table={table} {...page} />} />
          ))}
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
        
      </Routes>
    </BrowserRouter>
  );
}
