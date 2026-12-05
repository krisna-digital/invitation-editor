import { useState } from 'react';
import { Button, Card, ErrorBox, Input, Label } from '@/components/ui';
import { useAction } from '@/hooks/useAction.js';
import { supabase, unwrap } from '@/services/supabase.js';
export default function Login() {
  const [f, setF] = useState({ email: '', password: '' });
  const act = useAction();
  return <main className="grid min-h-dvh place-items-center p-4"><Card className="w-full max-w-sm">
    <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); act.run(async () => unwrap(await supabase.auth.signInWithPassword(f))); }}>
      <h1 className="text-xl font-bold">Krisna Digital · Editor</h1>
      <Label text="Email"><Input type="email" required autoComplete="username" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Label>
      <Label text="Password"><Input type="password" required autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Label>
      <ErrorBox message={act.error} /><Button type="submit" disabled={act.busy}>{act.busy ? 'Masuk…' : 'Masuk'}</Button></form></Card></main>;
}
