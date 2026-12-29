'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Layers,
  Play,
  Plus,
  LayoutGrid,
  List,
  MoonStar,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { clean, itemKey, type Item } from '@/lib/model';
import { compactTopicItems } from '@/lib/compact';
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
type FoundTopic = { topic: Topic; match?: Item; matchCount: number };
type OpenModal =
  | { type: 'add'; topic?: Topic }
  | { type: 'learn'; topic: Topic; startIndex: number }
  | { type: 'review'; cards: Item[] };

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
  // Keep the tutor's chapter order even when a general language section is
  // displayed with grammar instead of with its source lesson.
  for (const item of items) {
    const info = topicInfo(item.chapter);
    const id = info.chapter.toLowerCase();
    if (!topics.has(id)) topics.set(id, { ...info, items: [] });
  }
  let inTransportPronouns = false;
  for (const item of items) {
    if (item.chapter === 'Transportation and travel' && item.section)
      inTransportPronouns = item.section === 'Pronouns';
    else if (item.chapter !== 'Transportation and travel') inTransportPronouns = false;
    const displayChapter =
      item.chapter === 'Transportation and travel' && inTransportPronouns
        ? 'Korean grammar'
        : item.chapter;
    const info = topicInfo(displayChapter);
    const id = info.chapter.toLowerCase();
    // Keep earlier manual imports in storage, but don't show the same pair
    // again below the numbered lesson when it was already imported.
    const key = id + '|' + itemKey(item);
    if (item.chapterPosition) workbookPairs.add(key);
    else if (workbookPairs.has(key)) continue;
    topics.get(id)!.items.push(item);
  }
  return [...topics.values()]
    .filter((topic) => topic.items.length)
    .map((topic) => ({ ...topic, items: compactTopicItems(topic.items) }));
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

function itemMatches(item: Item, term: string) {
  if ([item.korean, pronunciation(item)].some((value) => clean(value).includes(term))) return true;
  const english = meaning(item);
  if (/^[a-z]{1,3}$/.test(term)) return english.toLowerCase().split(/[^a-z]+/).includes(term);
  return clean(english).includes(term);
}

function sectionTargets(topic: Topic) {
  const seen = new Set<string>();
  return topic.items.flatMap((item, index) => {
    const label =
      topic.label === 'Grammar'
        ? item.section === 'Pronouns'
          ? 'Pronouns'
          : /^\d+\.\d+\.\s+/.test(item.english)
          ? item.english.replace(/^\d+\.\d+\.\s+/, '')
          : !item.chapterPosition ? 'My notes' : ''
        : item.section?.split('\n')[0]?.replace(/:$/, '').trim() ||
          (!item.chapterPosition ? 'My notes' : '');
    if (!label || seen.has(label)) return [];
    seen.add(label);
    return [{ label, index }];
  });
}

function resumeIndex(topic: Topic, cursors: Record<string, string>) {
  return Math.max(0, topic.items.findIndex((item) => item.id === cursors[topic.chapter]));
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

function TopicCard({
  topic,
  open,
  start,
  match,
  matchCount = 0,
  resumeAt = 0,
}: {
  topic: Topic;
  open: () => void;
  start: () => void;
  match?: Item;
  matchCount?: number;
  resumeAt?: number;
}) {
  return (
    <section className="topic-card" data-topic={topic.chapter.toLowerCase()}>
      <button className="topic-card-open" onClick={open} aria-label={'Open ' + topic.label}>
        <TopicArt name={topic.label} />
        <span className="topic-card-copy">
          <strong>{topic.label}</strong>
          <small>{topic.korean} · {count(topic.items)}</small>
          {match && (
            <span className="topic-match">
              <span lang="ko">{match.korean}</span> · {meaning(match)}
              {matchCount > 1 && ` +${matchCount - 1}`}
            </span>
          )}
        </span>
        <ArrowRight size={19} aria-hidden="true" />
      </button>
      <button className={'card-learn' + (resumeAt ? ' resume' : '')} onClick={start}>
        <Play size={15} fill="currentColor" />
        {resumeAt ? 'Continue' : 'Learn'}
      </button>
    </section>
  );
}

function TopicView({
  topic,
  back,
  start,
  review,
  add,
  resumeAt,
  initialLast,
  initialItemId,
}: {
  topic: Topic;
  back: () => void;
  start: () => void;
  review: () => void;
  add: () => void;
  resumeAt: number;
  initialLast: boolean;
  initialItemId?: string;
}) {
  const targets = sectionTargets(topic);
  const sections = targets.length && targets[0].index === 0
    ? targets
    : [{ label: 'Getting started', index: 0 }, ...targets];
  const [sectionIndex, setSectionIndex] = useState(() => {
    if (initialLast) return sections.length - 1;
    const itemIndex = topic.items.findIndex((item) => item.id === initialItemId);
    return itemIndex < 0 ? 0 : Math.max(0, sections.findLastIndex((section) => section.index <= itemIndex));
  });
  const [list, setList] = useState(false);
  const [error, setError] = useState('');
  const selected = Math.min(sectionIndex, sections.length - 1);
  const begin = sections[selected].index;
  const end = sections[selected + 1]?.index ?? topic.items.length;
  const items = topic.items.slice(begin, end);
  function select(index: number) {
    stopSpeech();
    setError('');
    setSectionIndex(index);
    document.querySelector('.topic-detail')?.scrollIntoView({ block: 'start' });
  }
  return (
    <div className="topic-detail" data-topic={topic.chapter.toLowerCase()}>
      <button className="detail-back" onClick={back}><ArrowLeft size={18} /> All topics</button>
      <div className="detail-intro">
        <TopicArt name={topic.label} />
        <div><h1>{topic.label}</h1><p>{topic.korean} · {count(topic.items)}</p></div>
      </div>
      <div className="detail-actions">
        <button className="primary raised" onClick={start}><Play size={16} fill="currentColor" />{resumeAt ? 'Continue learning' : 'Start learning'}</button>
        <button className="quick" onClick={review}><MoonStar size={17} /> Review</button>
        <button className="quick" onClick={add}><Plus size={17} /> Add notes</button>
      </div>
      <div className="detail-section-head">
        <div><h2>Explore the lesson</h2><p>Choose a section for a quick look.</p></div>
        <div className="switch">
          <button aria-pressed={!list} onClick={() => { stopSpeech(); setList(false); }}><LayoutGrid size={17} /> Chart</button>
          <button aria-pressed={list} onClick={() => { stopSpeech(); setList(true); }}><List size={17} /> List</button>
        </div>
      </div>
      {sections.length > 1 && (
        <div className="section-tabs" role="tablist" aria-label={'Sections in ' + topic.label}>
          {sections.map((section, index) => (
            <button
              key={section.index}
              role="tab"
              aria-selected={selected === index}
              onClick={() => select(index)}
            >
              <span>{section.label}</span><small>{(sections[index + 1]?.index ?? topic.items.length) - section.index}</small>
            </button>
          ))}
        </div>
      )}
      <div className="section-panel" role="tabpanel">
        <div className="panel-heading"><h3>{sections[selected].label}</h3><span>{items.length} {items.length === 1 ? 'item' : 'items'}</span></div>
        {error && <p role="status" className="notice">{error}</p>}
        {list ? (
          <div className="entries">{items.map((item) => <Entry key={item.id} item={item} onError={setError} />)}</div>
        ) : (
          <CheatSheet items={items} label={topic.label} onError={setError} />
        )}
      </div>
      {sections.length > 1 && (
        <div className="section-pager">
          <button disabled={selected === 0} onClick={() => select(selected - 1)}><ArrowLeft size={16} /> Previous section</button>
          <span>{selected + 1} / {sections.length}</span>
          <button disabled={selected === sections.length - 1} onClick={() => select(selected + 1)}>Next section <ArrowRight size={16} /></button>
        </div>
      )}
    </div>
  );
}

function Modal({
  children,
  close,
  className,
}: {
  children: ReactNode;
  close: () => void;
  className?: string;
}) {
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
    <dialog ref={ref} className={className} aria-labelledby="modal-heading" onCancel={close}>
      <button className="icon-button close" aria-label="Close" onClick={close}>
        <X />
      </button>
      {children}
    </dialog>
  );
}

function Learn({
  topic,
  startIndex,
  close,
  backToTopic,
  onPosition,
}: {
  topic: Topic;
  startIndex: number;
  close: () => void;
  backToTopic: () => void;
  onPosition: (index: number | null) => void;
}) {
  const [index, setIndex] = useState(startIndex);
  const [error, setError] = useState('');
  const studyRef = useRef<HTMLDivElement>(null);
  const item = topic.items[index];
  const last = index === topic.items.length - 1;
  function move(to: number) {
    stopSpeech();
    setError('');
    setIndex(to);
    studyRef.current?.scrollTo(0, 0);
    onPosition(to || null);
  }
  return (
    <div className="lesson-layout">
      <div className="lesson-header">
        <h2 className="modal-title" id="modal-heading">
          <TopicArt name={topic.label} />
          {topic.label}
        </h2>
        <div className="progress">
          <progress max={topic.items.length} value={index + 1} aria-label="Lesson progress" />
          {index + 1} / {topic.items.length}
        </div>
        {index > 0 && (
          <button className="restart-lesson" onClick={() => move(0)}>
            Start over
          </button>
        )}
      </div>
      <div ref={studyRef} className="study lesson-study" aria-live="polite" aria-atomic="true">
        <Entry item={item} onError={setError} />
        {error && <p className="notice">{error}</p>}
      </div>
      <div className="lesson-footer">
        <button className="return-topic" onClick={backToTopic}>
          <ArrowLeft size={17} />
          Back to topic
        </button>
        <div className="actions">
          <button
            className="back"
            onClick={() => move(index - 1)}
            disabled={!index}
            aria-label="Previous"
          >
            <ArrowLeft />
          </button>
          <button
            className="primary raised"
            onClick={() => {
              if (last) {
                onPosition(null);
                close();
              } else move(index + 1);
            }}
          >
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
      </div>
    </div>
  );
}

function findTopic(chapter: string) {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-topic]')).find(
    (row) => row.dataset.topic === chapter.toLowerCase(),
  );
}

export function Haru({ workbook }: { workbook: string }) {
  const { data: saved, load, save, ready, error } = useStudy();
  const data = useMemo(
    () => (ready ? saved : withWorkbook(saved, workbook)),
    [ready, saved, workbook],
  );
  const topics = useMemo(() => groupTopics(data.items), [data.items]);
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const found = useMemo<FoundTopic[]>(() => {
    const term = clean(query);
    if (!term) return topics.map((topic) => ({ topic, match: undefined, matchCount: 0 }));
    return topics.flatMap<FoundTopic>((topic) => {
      if (clean([topic.label, topic.korean].join(' ')).includes(term))
        return [{ topic, match: undefined, matchCount: 0 }];
      const matches = topic.items.filter((item) => itemMatches(item, term));
      return matches.length
        ? [{ topic, match: matches[0], matchCount: matches.length }]
        : [];
    });
  }, [topics, query]);
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null);
  const [focusNotes, setFocusNotes] = useState(false);
  const [focusItemId, setFocusItemId] = useState<string>();
  const selectedTopic = topics.find((topic) => topic.chapter === selectedChapter);
  const [modal, setModal] = useState<OpenModal | null>(null);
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
    window.scrollTo({ top: 0 });
    const timer = setTimeout(() => setAdded(''), 2700);
    return () => clearTimeout(timer);
  }, [added]);
  const close = () => setModal(null);
  function remember(topic: Topic, index: number | null) {
    const itemId = index === null ? null : topic.items[index]?.id;
    void save((current) => {
      const lessonCursors = { ...current.lessonCursors };
      if (itemId) lessonCursors[topic.chapter] = itemId;
      else delete lessonCursors[topic.chapter];
      return { ...current, lessonCursors };
    });
  }
  function review(items: Item[]) {
    stopSpeech();
    setModal({ type: 'review', cards: reviewCards(items, data.progress, Date.now()) });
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
              setModal({ type: 'add' });
            }}
            disabled={!ready}
          >
            <Plus size={21} strokeWidth={3} />
            Add notes
          </button>
        </div>
      </header>
      <main className="wrap">
        {!selectedTopic && <div className="banner">
          <h1>My lessons</h1>
          <p>
            <span>
              <Layers size={19} />
              {topics.length} {topics.length === 1 ? 'topic' : 'topics'}
            </span>
            <b>·</b>
            <span>
              <BookOpen size={19} />
              {topics.reduce((total, topic) => total + topic.items.length, 0)} study cards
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
        </div>}
        {error && (
          <p role="alert" className="notice">
            {error}
          </p>
        )}
        {selectedTopic ? (
          <TopicView
            key={selectedTopic.chapter + ':' + selectedTopic.items.length + ':' + focusNotes + ':' + focusItemId}
            topic={selectedTopic}
            initialLast={focusNotes}
            initialItemId={focusItemId}
            back={() => { stopSpeech(); setSelectedChapter(null); setFocusNotes(false); setFocusItemId(undefined); window.scrollTo({ top: 0 }); }}
            resumeAt={resumeIndex(selectedTopic, data.lessonCursors)}
            start={() => { stopSpeech(); setModal({ type: 'learn', topic: selectedTopic, startIndex: resumeIndex(selectedTopic, data.lessonCursors) }); }}
            review={() => review(selectedTopic.items)}
            add={() => { stopSpeech(); setModal({ type: 'add', topic: selectedTopic }); }}
          />
        ) : (
          <>
            {topics.length > 0 && (
              <div className="browse-head">
                <div><h2>Explore topics</h2><p>Pick a topic, then choose a section.</p></div>
                <div className="topic-search">
                  <Search size={20} aria-hidden="true" />
                  <input
                    ref={searchRef}
                    type="search"
                    aria-label="Find a topic or phrase"
                    placeholder="Find a topic or phrase"
                    value={query}
                    onChange={(event) => { setQuery(event.target.value); stopSpeech(); }}
                  />
                  {query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); searchRef.current?.focus(); }}><X size={17} /></button>}
                </div>
              </div>
            )}
            {query.trim() && <p className="search-count" role="status">{found.length} {found.length === 1 ? 'topic' : 'topics'} found</p>}
            {topics.length === 0 && <p className="empty">Add your class notes to create your first topic.</p>}
            {topics.length > 0 && found.length === 0 && <p className="empty">No matching topics. Try another word or Korean phrase.</p>}
            <div className="topics-grid">
              {found.map(({ topic, match, matchCount }) => (
                <TopicCard
                  key={topic.chapter}
                  topic={topic}
                  match={match}
                  matchCount={matchCount}
                  resumeAt={resumeIndex(topic, data.lessonCursors)}
                  open={() => { stopSpeech(); setFocusNotes(false); setFocusItemId(match?.id); setSelectedChapter(topic.chapter); window.scrollTo({ top: 0 }); }}
                  start={() => { stopSpeech(); setModal({ type: 'learn', topic, startIndex: resumeIndex(topic, data.lessonCursors) }); }}
                />
              ))}
            </div>
          </>
        )}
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
        <Modal close={close} className={modal.type === 'learn' ? 'lesson-dialog' : undefined}>
          {modal.type === 'add' ? (
            <Notes
              target={modal.topic}
              onSave={(chapter) => {
                close();
                setFocusNotes(true);
                setFocusItemId(undefined);
                setSelectedChapter(chapter);
                setAdded(chapter);
              }}
            />
          ) : modal.type === 'review' ? (
            <Review cards={modal.cards} close={close} />
          ) : (
            <Learn
              topic={modal.topic}
              startIndex={modal.startIndex}
              close={close}
              onPosition={(index) => remember(modal.topic, index)}
              backToTopic={() => {
                const chapter = modal.topic.chapter;
                close();
                setSelectedChapter(chapter);
                requestAnimationFrame(() => {
                  const row = findTopic(chapter);
                  row?.scrollIntoView({ block: 'start' });
                  row?.querySelector<HTMLButtonElement>('.detail-back')?.focus({ preventScroll: true });
                });
              }}
            />
          )}
        </Modal>
      )}
    </>
  );
}
