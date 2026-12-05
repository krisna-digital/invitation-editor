// Komponen bergaya shadcn/ui (Radix + Tailwind), disalin ke dalam proyek.
import * as D from '@radix-ui/react-dialog';
import { cva } from 'class-variance-authority';
import { motion } from 'motion/react';
import { Loader2, X } from 'lucide-react';

const button = cva('inline-flex shrink-0 items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-default', {
  variants: {
    variant: { default: 'bg-stone-900 text-white hover:bg-stone-700', outline: 'border border-stone-300 bg-white hover:bg-stone-100', ghost: 'hover:bg-stone-200', danger: 'text-red-700 hover:bg-red-50' },
    size: { default: 'min-h-11 px-4', sm: 'min-h-10 px-3', icon: 'h-11 w-11' },
  },
  defaultVariants: { variant: 'default', size: 'default' },
});
export const Button = ({ variant, size, className = '', type = 'button', ...p }) => <motion.button type={type} whileTap={{ scale: 0.96 }} className={`${button({ variant, size })} ${className}`} {...p} />;
const field = 'min-h-11 w-full min-w-0 rounded-lg border border-stone-300 bg-white px-3 text-base sm:text-sm outline-none focus:border-stone-900';
export const Input = (p) => <input className={field} {...p} />;
export const Textarea = (p) => <textarea className={`${field} py-2`} rows={3} {...p} />;
export const Select = ({ options, ...p }) => <select className={field} {...p}>{options.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{l}</option>; })}</select>;
export const Label = ({ text, children }) => <label className="grid min-w-0 gap-1 text-xs font-medium text-stone-600">{text}{children}</label>;
export const Card = ({ className = '', ...p }) => <div className={`rounded-2xl border border-stone-200 bg-white p-4 ${className}`} {...p} />;
export const Badge = ({ tone, children }) => <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${tone === 'green' ? 'bg-emerald-100 text-emerald-800' : tone === 'red' ? 'bg-red-100 text-red-800' : 'bg-stone-100 text-stone-700'}`}>{children}</span>;
export function Dialog({ open, onClose, title, children, wide }) {
  return <D.Root open={open} onOpenChange={(o) => !o && onClose()}><D.Portal>
    <D.Overlay className="fixed inset-0 z-40 bg-black/50" />
    <D.Content aria-describedby={undefined} className={`fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto rounded-t-2xl bg-white p-4 shadow-xl sm:inset-auto sm:left-1/2 sm:top-1/2 sm:w-[94vw] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl ${wide ? 'sm:max-w-3xl' : 'sm:max-w-md'}`}>
      <div className="mb-3 flex items-center justify-between gap-2"><D.Title className="text-lg font-semibold">{title}</D.Title><D.Close asChild><Button variant="ghost" size="icon" aria-label="Tutup"><X size={18} /></Button></D.Close></div>
      {children}
    </D.Content></D.Portal></D.Root>;
}
export const Spinner = () => <div className="grid place-items-center p-10"><Loader2 className="animate-spin" aria-label="Memuat" /></div>;
export const ErrorBox = ({ message, retry }) => message ? <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">{message}{retry && <Button size="sm" variant="outline" onClick={retry}>Coba lagi</Button>}</div> : null;
export const Empty = ({ children }) => <p className="rounded-2xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500">{children}</p>;
export function Load({ q, children }) { return q.loading ? <Spinner /> : q.error ? <ErrorBox message={q.error} retry={q.reload} /> : children(q.data); }
