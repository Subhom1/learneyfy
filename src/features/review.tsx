import { useState } from 'react';
import { Check, MoonStar, RotateCcw } from 'lucide-react';
import type { Item } from '@/lib/model';
import { recordRecall, reviewPrompt } from '@/lib/review';
import { useStudy } from '@/lib/storage';
import { stopSpeech } from '@/lib/speech';
import { pronunciation, topicInfo } from '@/lib/topics';
import { AudioButton } from './audio';
import { Picture } from './picture';

export function Review({ cards, close }: { cards: Item[]; close: () => void }) {
  const [index, setIndex] = useState(0);
  const [again, setAgain] = useState<Item[]>([]);
  const [shown, setShown] = useState(false);
  const [error, setError] = useState('');
  const retry = index >= cards.length;
  const item = retry ? again[index - cards.length] : cards[index];
  const save = useStudy((state) => state.save);
  function answer(ok: boolean) {
    stopSpeech();
    setError('');
    // Keep the first rating for scheduling, even if the immediate retry goes well.
    if (!retry) {
      void save((data) => ({
        ...data,
        progress: recordRecall(data.progress, item.id, ok, Date.now()),
      }));
      if (!ok) setAgain([...again, item]);
    }
    setShown(false);
    setIndex(index + 1);
  }
  return (
    <>
      <h2 className="modal-title" id="modal-heading">
        <MoonStar color="var(--accent)" />
        Bedtime review
      </h2>
      {!item ? (
        <>
          <div className="study review" role="status">
            <MoonStar size={64} color="var(--accent)" />
            <h3>잘 자요 · Sleep well</h3>
            <p>
              You reviewed {cards.length} {cards.length === 1 ? 'card' : 'cards'}.
            </p>
            {again.length > 0 && <p>We’ll start with the tricky ones next time.</p>}
          </div>
          <div className="actions">
            <button className="primary raised" onClick={close}>
              Done <Check />
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="progress">
            <progress
              max={retry ? again.length : cards.length}
              value={retry ? index - cards.length + 1 : index + 1}
              aria-label="Review progress"
            />
            {retry
              ? 'Retry ' + (index - cards.length + 1) + ' / ' + again.length
              : index + 1 + ' / ' + cards.length}
          </div>
          <div className="study review" aria-live="polite" aria-atomic="true">
            <Picture item={item} label={topicInfo(item.chapter).label} />
            <h3>{reviewPrompt(item)}</h3>
            {shown ? (
              <div className="answer">
                <strong lang="ko">{item.korean}</strong>
                <span className="roman">{pronunciation(item)}</span>
                <AudioButton word={item.korean} onError={setError} />
              </div>
            ) : (
              <p>How would you say it in Korean?</p>
            )}
            {error && <p className="notice">{error}</p>}
          </div>
          <div className="actions">
            {!shown ? (
              <button className="primary raised" onClick={() => setShown(true)}>
                Show answer
              </button>
            ) : retry ? (
              <button className="primary raised" onClick={() => answer(true)}>
                Continue <Check />
              </button>
            ) : (
              <>
                <button className="again raised" onClick={() => answer(false)}>
                  <RotateCcw size={18} />
                  Again
                </button>
                <button className="primary raised" onClick={() => answer(true)}>
                  <Check size={19} />
                  Got it
                </button>
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}
