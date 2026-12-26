import { useMemo, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { prepareNotes } from '@/lib/intake';
import { importNotes, useStudy } from '@/lib/storage';
import { topicInfo } from '@/lib/topics';

export function Notes({
  onSave,
  target,
}: {
  onSave: (chapter: string) => void;
  target?: { chapter: string; label: string };
}) {
  const { data, save, error } = useStudy();
  const [raw, setRaw] = useState('');
  const [names, setNames] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const { groups, duplicates, warnings } = useMemo(
    () => prepareNotes(raw, data.items, target?.chapter),
    [raw, data.items, target?.chapter],
  );
  const existing = new Map(
    data.items.map((item) => {
      const info = topicInfo(item.chapter);
      return [info.label.toLowerCase(), info];
    }),
  );
  function destination(group: string) {
    const label = Object.hasOwn(names, group) ? names[group] : group;
    return existing.get(label.trim().toLowerCase()) ?? topicInfo(label);
  }
  const entries = Array.from(groups.entries());
  const drafts = entries.flatMap(([group, items]) =>
    items.map((item) => ({ ...item, chapter: destination(group).chapter })),
  );
  const valid = drafts.length > 0 && drafts.every((item) => item.chapter.trim());
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    const saved = await save((current) => importNotes(current, drafts, raw, warnings));
    if (saved) onSave(drafts[0].chapter);
    else setBusy(false);
  }
  return (
    <form onSubmit={submit}>
      <h2 className="modal-title" id="modal-heading">
        {target ? `Add to ${target.label}` : 'Add notes'}
      </h2>
      <label className="instructions" htmlFor="notes">
        Paste your Korean and English notes. Pronunciation is optional.
        {target && ` Everything here will go into ${target.label}.`}
      </label>
      <textarea
        autoFocus
        id="notes"
        rows={6}
        value={raw}
        onChange={(event) => setRaw(event.target.value)}
        placeholder={
          target
            ? '삼촌 — Sam-chon — Uncle\n가족과 함께 살아요. — I live with my family.'
            : '가족 — Ga-jok — Family\n삼촌 — Uncle\n\nWeather\n비 — Bi — Rain'
        }
      />
      {entries.length > 0 && !target && (
        <div className="preview">
          <strong>Topics</strong> <span>Change a name to move the words.</span>
          <datalist id="topics">
            {Array.from(existing.values(), (info) => (
              <option key={info.chapter} value={info.label} />
            ))}
          </datalist>
          {entries.map(([group, items]) => (
            <label key={group}>
              <span>
                {items
                  .slice(0, 3)
                  .map((item) => item.korean)
                  .join(', ')}
                {items.length > 3 ? ' +' + (items.length - 3) : ''}
              </span>
              <input
                aria-label={'Topic for ' + items[0].korean}
                list="topics"
                value={Object.hasOwn(names, group) ? names[group] : group}
                onChange={(event) => setNames({ ...names, [group]: event.target.value })}
                required
              />
            </label>
          ))}
        </div>
      )}
      {entries.length > 0 && target && (
        <p className="hint" role="status">
          {drafts.length} {drafts.length === 1 ? 'new item' : 'new items'} for {target.label}
        </p>
      )}
      {duplicates > 0 && (
        <p className="hint">
          {duplicates} duplicate{duplicates === 1 ? '' : 's'} skipped.
        </p>
      )}
      {warnings.length > 0 && (
        <details className="hint">
          <summary>
            {warnings.length} {warnings.length === 1 ? 'line' : 'lines'} skipped. Check for missing
            meanings.
          </summary>
          {warnings.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </details>
      )}
      {raw.trim() && !drafts.length && !duplicates && (
        <p className="notice" role="status">
          Include Korean and an English meaning on each line, like 삼촌 — Uncle.
        </p>
      )}
      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button type="submit" className="primary raised" disabled={!valid || busy}>
          <Plus size={20} />
          {busy ? 'Saving…' : 'Add to lessons'}
        </button>
      </div>
    </form>
  );
}
