import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { Button, Spinner } from '@/components/ui';
import AdminLayout from '@/layouts/AdminLayout.jsx';
import Login from './Login.jsx';
import { configured, supabase } from '@/services/supabase.js';
import { isAdmin } from '@/services/data.js';

const Dashboard = lazy(() => import('./Dashboard.jsx'));
const Customers = lazy(() => import('./Customers.jsx'));
const Templates = lazy(() => import('./Templates.jsx'));
const Invitations = lazy(() => import('./Invitations.jsx'));
const InvitationDetail = lazy(() => import('./InvitationDetail.jsx'));
const Library = lazy(() => import('./Library.jsx'));
const EditorPage = lazy(() => import('./EditorPage.jsx'));

function useAuth() {
  const [state, setState] = useState({ loading: true });
  const [userId, setUserId] = useState(undefined);
  useEffect(() => { if (!configured) return; const { data } = supabase.auth.onAuthStateChange((_e, s) => setUserId(s?.user.id ?? null)); return () => data.subscription.unsubscribe(); }, []);
  useEffect(() => {
    if (userId === undefined) return;
    if (!userId) return setState({});
    setState({ loading: true });
    isAdmin(userId).then((admin) => setState({ userId, admin })).catch((e) => setState({ userId, error: e.message }));
  }, [userId]);
  return state;
}
export default function App() {
  const auth = useAuth();
  if (!configured) return <p className="p-8">Editor belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.</p>;
  if (auth.loading) return <Spinner />;
  if (!auth.userId) return <Login />;
  if (!auth.admin) return <div className="grid gap-3 p-8"><p>{auth.error || 'Akun ini bukan administrator.'}</p><Button onClick={() => supabase.auth.signOut()}>Keluar</Button></div>;
  return <MotionConfig reducedMotion="user"><Suspense fallback={<Spinner />}><Routes>
    <Route element={<AdminLayout />}>
      <Route index element={<Dashboard />} /><Route path="customers" element={<Customers />} /><Route path="templates" element={<Templates />} />
      <Route path="invitations" element={<Invitations />} /><Route path="invitations/:id" element={<InvitationDetail />} /><Route path="library" element={<Library />} />
    </Route>
    <Route path="invitations/:id/edit" element={<EditorPage target="invitation" />} />
    <Route path="templates/:id/edit" element={<EditorPage target="template" />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></Suspense></MotionConfig>;
}
