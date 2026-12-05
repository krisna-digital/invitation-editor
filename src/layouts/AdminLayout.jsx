import { NavLink, Outlet } from 'react-router-dom';
import { Images, LayoutDashboard, LayoutTemplate, LogOut, Mail, Users } from 'lucide-react';
import { supabase } from '@/services/supabase.js';
const NAV = [['/', 'Dashboard', LayoutDashboard], ['/invitations', 'Undangan', Mail], ['/templates', 'Template', LayoutTemplate], ['/customers', 'Pelanggan', Users], ['/library', 'Media', Images]];
export default function AdminLayout() {
  return <div className="min-h-dvh md:flex">
    <aside className="sticky top-0 z-20 border-b border-stone-200 bg-white md:h-dvh md:w-56 md:shrink-0 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between px-4 py-3"><strong>Krisna Digital</strong><button type="button" className="grid h-11 w-11 place-items-center" onClick={() => supabase.auth.signOut()} aria-label="Keluar"><LogOut size={18} /></button></div>
      <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:grid">{NAV.map(([to, l, I]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm ${isActive ? 'bg-stone-900 text-white' : 'hover:bg-stone-100'}`}><I size={16} />{l}</NavLink>)}</nav>
    </aside>
    <main className="mx-auto grid w-full min-w-0 max-w-4xl grid-cols-1 content-start gap-4 p-4 md:p-8"><Outlet /></main>
  </div>;
}
