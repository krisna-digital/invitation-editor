import { Link } from 'react-router-dom';
import { Badge, Card, Load } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync.js';
import { invitations, stats } from '@/services/data.js';
import { date } from '@/utils/object.js';

export default function Dashboard() {
  const q = useAsync(async () => ({ s: await stats(), recent: (await invitations.list()).slice(0, 6) }));
  return <><h1 className="text-2xl font-bold">Dashboard</h1><Load q={q}>{({ s, recent }) => <>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{[['Pelanggan', s.customers], ['Template', s.templates], ['Undangan', s.invitations], ['Terbit', s.published], ['Token aktif', s.tokens], ['Respons RSVP', s.rsvps]].map(([l, v]) => <Card key={l}><p className="text-xs text-stone-500">{l}</p><p className="text-3xl font-bold tabular-nums">{v}</p></Card>)}</div>
    <h2 className="font-semibold">Terakhir diubah</h2>
    {recent.map((i) => <Link key={i.id} to={`/invitations/${i.id}`}><Card className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="truncate font-medium">{i.title}</p><p className="text-xs text-stone-500">{i.customers?.name} · {date(i.updated_at)}</p></div><Badge tone={i.status === 'published' ? 'green' : undefined}>{i.status}</Badge></Card></Link>)}
  </>}</Load></>;
}
