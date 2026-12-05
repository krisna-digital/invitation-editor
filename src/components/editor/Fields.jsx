import { Input, Label, Select, Textarea } from '../ui';
import MediaField from '../MediaPicker.jsx';
import { FONTS } from '@/shared/config.js';

const toLocal = (iso) => { const d = new Date(iso); if (Number.isNaN(+d)) return ''; return new Date(+d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
/** spec: [key, label, type, options] */
export default function Fields({ spec, value, onChange, scope }) {
  return <div className="grid grid-cols-2 gap-3">{spec.map(([key, label, type = 'text', opt]) => {
    const v = value[key] ?? '';
    const set = (x) => onChange(key, x);
    const wide = ['text', 'area', 'url', 'media', 'datetime', 'font'].includes(type);
    let c;
    if (type === 'media') c = <MediaField label={label} kind={opt} scope={scope} value={v} onChange={set} />;
    else if (type === 'check') c = <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5" checked={Boolean(v)} onChange={(e) => set(e.target.checked)} />{label}</label>;
    else if (type === 'color') c = <Label text={label}><span className="flex gap-1">
      <input type="color" aria-label={label} className="h-11 w-12 shrink-0" value={/^#[0-9a-f]{6}$/i.test(v) ? v : '#888888'} onChange={(e) => set(e.target.value)} />
      <Input value={v} placeholder="bawaan" onChange={(e) => set(e.target.value)} /></span></Label>;
    else c = <Label text={label}>{
      type === 'area' ? <Textarea value={v} onChange={(e) => set(e.target.value)} />
      : type === 'select' ? <Select options={opt} value={v} onChange={(e) => set(typeof opt[0] === 'number' ? Number(e.target.value) : e.target.value)} />
      : type === 'font' ? <Select options={[['', 'Ikuti tema'], ...FONTS]} value={v} onChange={(e) => set(e.target.value)} />
      : type === 'num' ? <Input type="number" min={opt?.[0]} max={opt?.[1]} step={opt?.[2] ?? 1} value={v} onChange={(e) => set(e.target.value === '' ? 0 : Number(e.target.value))} />
      : type === 'datetime' ? <Input type="datetime-local" value={toLocal(v)} onChange={(e) => e.target.value && set(new Date(e.target.value).toISOString())} />
      : <Input value={v} placeholder={type === 'url' ? 'https://…' : ''} onChange={(e) => set(e.target.value)} />}</Label>;
    return <div key={key} className={`min-w-0 ${wide ? 'col-span-2' : ''}`}>{c}</div>;
  })}</div>;
}
