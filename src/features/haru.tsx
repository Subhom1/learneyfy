'use client';

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Layers,
  Play,
  Plus,
  LayoutGrid,
  List,
  MoonStar,
  Sun,
  X,
} from 'lucide-react';
import { clean, itemKey, type Item } from '@/lib/model';
import { useStudy } from '@/lib/storage';
import { withWorkbook } from '@/lib/workbook';
import { loadNarration, stopSpeech } from '@/lib/speech';
import { reviewCards } from '@/lib/review';
import { Review } from './review';
import { CheatSheet } from './cheat-sheet';
import { AudioButton } from './audio';
import { meaning, pronunciation, topicInfo } from '@/lib/topics';
import { Flag, TopicArt } from './art';
import { Notes } from './notes';

type Topic = ReturnType<typeof topicInfo> & { items: Item[] };

function ThemeSwitch() {
  function toggleTheme() {
    const next = document.documentElement.dataset.theme !== 'dark';
    document.documentElement.dataset.theme = next ? 'dark' : 'light';
    try {
      localStorage.setItem('haru-theme', next ? 'dark' : 'light');
    } catch {
      // The switch still works when browser storage is unavailable.
    }
  }

  return (
    <button type="button" className="theme-switch" onClick={toggleTheme}>
      <MoonStar className="theme-moon" size={19} aria-hidden="true" />
      <Sun className="theme-sun" size={19} aria-hidden="true" />
      <span className="theme-dark-label">Dark mode</span>
      <span className="theme-light-label">Light mode</span>
    </button>
  );
}

function groupTopics(items: Item[]) {
  const topics = new Map<string, Topic>();
  const workbookPairs = new Set<string>();
  for (const item of items) {
    const info = topicInfo(item.chapter);
    const id = info.chapter.toLowerCase();
    // Keep earlier manual imports in storage, but don't show the same pair
    // again below the numbered lesson when it was already imported.
    const key = id + '|' + itemKey(item);
    if (item.chapterPosition) workbookPairs.add(key);
    else if (workbookPairs.has(key)) continue;
    if (!topics.has(id)) topics.set(id, { ...info, items: [] });
    topics.get(id)!.items.push(item);
  }
  return [...topics.values()];
}

function count(items: Item[]) {
  const words = items.every((item) => item.type === 'vocabulary');
  const noun = words
    ? 'word'
    : items.every((item) => item.type === 'sentence' || item.type === 'question')
      ? 'phrase'
      : 'item';
  return items.length + ' ' + noun + (items.length === 1 ? '' : 's');
}

function Entry({ item, onError }: { item: Item; onError: (message: string) => void }) {
  return (
    <>
      {item.chapterHeading && <h3 className="chapter-heading">{item.chapterHeading}</h3>}
      {item.section && <p className="section-title">{item.section}</p>}
      <div className={item.type === 'vocabulary' ? 'entry' : 'entry phrase'}>
        <AudioButton key={item.id} word={item.korean} onError={onError} />
        <strong lang="ko">{item.korean}</strong>
        <span className="roman">{pronunciation(item)}</span>
        <span className="meaning">{meaning(item)}</span>
      </div>
      {item.explanation && item.explanation !== item.english && (
        <p className="lesson-note">{item.explanation}</p>
      )}
    </>
  );
}

function TopicRow({
  topic,
  open,
  toggle,
  start,
  review,
  add,
}: {
  topic: Topic;
  open: boolean;
  toggle: () => void;
  start: () => void;
  review: () => void;
  add: () => void;
}) {
  const id = useId();
  const [list, setList] = useState(false);
  function chooseList(value: boolean) {
    stopSpeech();
    setError('');
    setList(value);
    findTopic(topic.chapter)?.scrollIntoView({ block: 'start' });
  }
  const [error, setError] = useState('');
  return (
    <section
      className={'topic' + (open ? ' expanded' : '')}
      aria-label={topic.label}
      data-topic={topic.chapter.toLowerCase()}
    >
      <div className="topic-head">
        <div className="row">
          <h2>
            <button
              className="toggle"
              aria-expanded={open}
              aria-controls={id}
              onClick={() => {
                setError('');
                setList(false);
                toggle();
              }}
            >
              <TopicArt name={topic.label} />
              <span className="topic-title">
                <span>
                  {topic.label} {topic.korean && <span lang="ko">{topic.korean}</span>}
                </span>
                <small>{count(topic.items)}</small>
              </span>
              <ChevronDown className="chevron" size={23} strokeWidth={2.6} />
            </button>
          </h2>
          <button className="learn raised" aria-label={'Learn ' + topic.label} onClick={start}>
            <Play size={16} fill="currentColor" strokeWidth={3} />
            Learn
          </button>
        </div>
        {open && (
          <div className="sheet-tools">
            <div className="switch">
              <button aria-pressed={!list} onClick={() => chooseList(false)}>
                <LayoutGrid size={17} />
                Cheat sheet
              </button>
              <button aria-pressed={list} onClick={() => chooseList(true)}>
                <List size={17} />
                List
              </button>
            </div>
            <div className="topic-shortcuts">
              <button className="quick" onClick={review}>
                <MoonStar size={17} />
                Review {Math.min(5, new Set(topic.items.map((i) => clean(i.korean))).size)}
              </button>
              <button
                className="quick topic-add"
                aria-label={'Add to ' + topic.label}
                onClick={add}
              >
                <Plus size={17} />
                Add notes
              </button>
            </div>
          </div>
        )}
        {open && error && (
          <p role="status" className="notice">
            {error}
          </p>
        )}
      </div>
      <div id={id} hidden={!open}>
        {open && !list && <CheatSheet items={topic.items} label={topic.label} onError={setError} />}
        {open && list && (
          <div className="entries">
            {topic.items.map((item) => (
              <Entry key={item.id} item={item} onError={setError} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Modal({ children, close }: { children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => {
      dialog.close();
      stopSpeech();
    };
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="modal-heading" onCancel={close}>
      <button className="icon-button close" aria-label="Close" onClick={close}>
        <X />
      </button>
      {children}
    </dialog>
  );
}

function Learn({ topic, close }: { topic: Topic; close: () => void }) {
  const [index, setIndex] = useState(0);
  const [error, setError] = useState('');
  const item = topic.items[index];
  const last = index === topic.items.length - 1;
  function move(to: number) {
    stopSpeech();
    setError('');
    setIndex(to);
  }
  return (
    <>
      <h2 className="modal-title" id="modal-heading">
        <TopicArt name={topic.label} />
        {topic.label}
      </h2>
      <div className="progress">
        <progress max={topic.items.length} value={index + 1} aria-label="Lesson progress" />
        {index + 1} / {topic.items.length}
      </div>
      <div className="study" aria-live="polite" aria-atomic="true">
        <Entry item={item} onError={setError} />
        {error && <p className="notice">{error}</p>}
      </div>
      <div className="actions">
        <button
          className="back"
          onClick={() => move(index - 1)}
          disabled={!index}
          aria-label="Previous"
        >
          <ArrowLeft />
        </button>
        <button className="primary raised" onClick={() => (last ? close() : move(index + 1))}>
          {last ? (
            <>
              Finish <Check />
            </>
          ) : (
            <>
              Next <ArrowRight />
            </>
          )}
        </button>
      </div>
    </>
  );
}

function findTopic(chapter: string) {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-topic]')).find(
    (row) => row.dataset.topic === chapter.toLowerCase(),
  );
}

export function Haru({ workbook }: { workbook: string }) {
  const { data: saved, load, ready, error } = useStudy();
  const data = useMemo(
    () => (ready ? saved : withWorkbook(saved, workbook)),
    [ready, saved, workbook],
  );
  const topics = useMemo(() => groupTopics(data.items), [data.items]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [modal, setModal] = useState<Topic | 'add' | Item[] | { addTo: Topic } | null>(null);
  const [added, setAdded] = useState('');
  useEffect(() => {
    void load(workbook);
    void loadNarration();
    // Some browsers start loading their voice list only after the first request.
    window.speechSynthesis?.getVoices();
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production')
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  }, [load, workbook]);
  useEffect(() => {
    if (!added) return;
    const row = findTopic(added);
    row?.scrollIntoView({ block: 'start' });
    row?.querySelector('button')?.focus({ preventScroll: true });
    const timer = setTimeout(() => setAdded(''), 2700);
    return () => clearTimeout(timer);
  }, [added]);
  const close = () => setModal(null);
  function review(items: Item[]) {
    stopSpeech();
    setModal(reviewCards(items, data.progress, Date.now()));
  }
  return (
    <>
      <header>
        <div className="wrap header-inner">
          <div className="brand">Haru</div>
          <div className="language">
            <Flag />
            <span>Korean</span>
          </div>
          <ThemeSwitch />
          <button
            className="primary raised add"
            onClick={() => {
              stopSpeech();
              setModal('add');
            }}
            disabled={!ready}
          >
            <Plus size={21} strokeWidth={3} />
            Add notes
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="banner">
          <h1>My lessons</h1>
          <p>
            <span>
              <Layers size={19} />
              {topics.length} {topics.length === 1 ? 'topic' : 'topics'}
            </span>
            <b>·</b>
            <span>
              <BookOpen size={19} />
              {topics.reduce((total, topic) => total + topic.items.length, 0)} words &amp; phrases
            </span>
          </p>
          {topics.length > 0 && (
            <button
              className="bedtime"
              onClick={() => review(topics.flatMap((t) => t.items))}
              disabled={!ready}
            >
              <MoonStar size={18} />
              Bedtime review
            </button>
          )}
        </div>
        {error && (
          <p role="alert" className="notice">
            {error}
          </p>
        )}
        {topics.length === 0 && (
          <p className="empty">Add your class notes to create your first topic.</p>
        )}
        {topics.map((topic) => (
          <TopicRow
            key={topic.chapter}
            topic={topic}
            open={expanded === topic.chapter}
            toggle={() => {
              stopSpeech();
              const opening = expanded !== topic.chapter;
              setExpanded(opening ? topic.chapter : null);
              requestAnimationFrame(() => {
                const el = findTopic(topic.chapter);
                if (!el) return;
                const top = el.getBoundingClientRect().top;
                if (top < 0 || opening) el.scrollIntoView({ block: 'start' });
              });
            }}
            start={() => {
              stopSpeech();
              setModal(topic);
            }}
            review={() => review(topic.items)}
            add={() => {
              stopSpeech();
              setModal({ addTo: topic });
            }}
          />
        ))}
        <footer>
          <a href="/credits.html" target="_blank" rel="noreferrer">
            Audio &amp; illustration credits
          </a>
        </footer>
        {added && (
          <div role="status" className="toast">
            <Check size={18} />
            Notes added
          </div>
        )}
      </main>
      {modal && (
        <Modal close={close}>
          {modal === 'add' || ('addTo' in modal && !Array.isArray(modal)) ? (
            <Notes
              target={modal !== 'add' ? modal.addTo : undefined}
              onSave={(chapter) => {
                close();
                setAdded(chapter);
              }}
            />
          ) : Array.isArray(modal) ? (
            <Review cards={modal} close={close} />
          ) : (
            <Learn topic={modal} close={close} />
          )}
        </Modal>
      )}
    </>
  );
}
