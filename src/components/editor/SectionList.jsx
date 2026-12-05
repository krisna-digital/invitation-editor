import { useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, Plus, Settings2, Trash2 } from 'lucide-react';
import { Button, Select } from '../ui';
import { move } from '@/utils/object.js';
import { SECTION_TYPES, newSection, uid } from '@/shared/config.js';

const reId = (s) => { const c = structuredClone(s); return { ...c, id: uid('sec'), name: `${s.name} (salinan)`, elements: c.elements.map((e) => ({ ...e, id: uid('el') })), ornaments: c.ornaments.map((o) => ({ ...o, id: uid('or') })) }; };
export default function SectionList({ sections, set, selected, onSelect }) {
  const [type, setType] = useState('text');
  const edit = (fn) => set((c) => ({ ...c, sections: fn(c.sections) }));
  return (
    <div className="grid gap-2">
      <Button variant={selected ? 'outline' : 'default'} onClick={() => onSelect(null)}><Settings2 size={16} />Tema, pembuka & musik</Button>
      {sections.map((s, i) => (
        <div key={s.id} className={`rounded-xl border ${selected === s.id ? 'border-stone-900 bg-stone-50' : 'border-stone-200'}`}>
          <button type="button" onClick={() => onSelect(s.id)} className={`block min-h-11 w-full truncate px-3 text-left text-sm font-medium ${s.visible ? '' : 'opacity-40'}`}>{i + 1}. {s.name}</button>
          {selected === s.id && <div className="flex justify-between px-1 pb-1">
            <Button size="icon" variant="ghost" aria-label="Naikkan" onClick={() => edit((a) => move(a, i, -1))}><ArrowUp size={16} /></Button>
            <Button size="icon" variant="ghost" aria-label="Turunkan" onClick={() => edit((a) => move(a, i, 1))}><ArrowDown size={16} /></Button>
            <Button size="icon" variant="ghost" aria-label={s.visible ? 'Sembunyikan' : 'Tampilkan'} onClick={() => edit((a) => a.map((x) => x.id === s.id ? { ...x, visible: !x.visible } : x))}>{s.visible ? <Eye size={16} /> : <EyeOff size={16} />}</Button>
            <Button size="icon" variant="ghost" aria-label="Gandakan" onClick={() => edit((a) => [...a.slice(0, i + 1), reId(s), ...a.slice(i + 1)])}><Copy size={16} /></Button>
            <Button size="icon" variant="danger" aria-label="Hapus section" onClick={() => { if (confirm(`Hapus section "${s.name}"?`)) { edit((a) => a.filter((x) => x.id !== s.id)); onSelect(null); } }}><Trash2 size={16} /></Button>
          </div>}
        </div>))}
      <div className="mt-2 flex gap-2"><Select aria-label="Jenis section" options={Object.entries(SECTION_TYPES)} value={type} onChange={(e) => setType(e.target.value)} />
        <Button onClick={() => { const n = newSection(type); edit((a) => [...a, n]); onSelect(n.id); }}><Plus size={16} />Tambah</Button></div>
    </div>
  );
}
