import { useState } from 'react';
import { Button, Card } from '@/components/ui';
import { MediaGrid } from '@/components/MediaPicker.jsx';
export default function Library() {
  const [kind, setKind] = useState('ornament');
  return <><h1 className="text-2xl font-bold">Pustaka Media</h1><p className="text-sm text-stone-500">File global yang dapat dipakai semua template dan undangan. File bersifat publik bagi siapa pun yang mengetahui URL-nya.</p>
    <div className="flex flex-wrap gap-2">{[['ornament', 'Ornamen'], ['image', 'Foto'], ['audio', 'Musik'], ['video', 'Video']].map(([k, l]) => <Button key={k} size="sm" variant={kind === k ? 'default' : 'outline'} onClick={() => setKind(k)}>{l}</Button>)}</div>
    <Card><MediaGrid key={kind} kind={kind} scope={{}} /></Card></>;
}
