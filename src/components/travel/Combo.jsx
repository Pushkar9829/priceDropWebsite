import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cx } from '../ui';

/** Searchable select: a button that opens a filterable list (keyboard: ↑ ↓ Enter Esc). */
export default function Combo({ labelId, options, value, onChange, anyLabel }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [hi, setHi] = useState(0);
  const box = useRef(null);
  const input = useRef(null);
  const listId = useId();

  const current = options.find((o) => o.id === value);
  const shown = !current || current.id === 'any' || current.id === 'all' ? anyLabel : current.label;
  const filtered = useMemo(() => {
    const t = text.trim().toLowerCase();
    return options.filter((o) => !t || (o.id === 'any' || o.id === 'all' ? anyLabel : o.label).toLowerCase().includes(t));
  }, [options, text, anyLabel]);

  useEffect(() => {
    if (!open) return undefined;
    setText('');
    setHi(Math.max(0, options.findIndex((o) => o.id === value)));
    setTimeout(() => input.current?.focus(), 0);
    const onDown = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open, options, value]);

  const pick = (o) => {
    onChange(o.id);
    setOpen(false);
  };
  const onKey = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHi((h) => Math.min(filtered.length - 1, h + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHi((h) => Math.max(0, h - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[hi]) pick(filtered[hi]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={labelId}
        onClick={() => setOpen((o) => !o)}
        className="tv-combo"
      >
        <span className={cx('truncate', shown === anyLabel && 'tv-muted')}>{shown}</span>
        <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
      </button>
      {open && (
        <div className="tv-popover">
          <input
            ref={input}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setHi(0);
            }}
            onKeyDown={onKey}
            placeholder="Type a city or place"
            aria-label="Filter places"
            className="h-11 w-full border-b border-(--tv-border) px-3 text-sm outline-none"
          />
          <ul id={listId} role="listbox" className="max-h-64 overflow-y-auto p-1">
            {filtered.length ? (
              filtered.map((o, i) => (
                <li key={o.id} role="option" aria-selected={value === o.id}>
                  <button type="button" data-active={hi === i} onMouseEnter={() => setHi(i)} onClick={() => pick(o)} className="tv-option">
                    <Check className={cx('size-4 tv-primary', value === o.id ? 'opacity-100' : 'opacity-0')} />
                    {o.id === 'any' || o.id === 'all' ? anyLabel : o.label}
                  </button>
                </li>
              ))
            ) : (
              <li className="px-3 py-4 text-center text-sm tv-muted">No matching place. Try a nearby city.</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
