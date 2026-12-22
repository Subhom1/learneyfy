import { Volume2 } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { playKorean, type Source } from '@/lib/speech';

export function AudioButton({
  word,
  onError,
  children,
  className = 'audio',
}: {
  word: string;
  onError: (message: string) => void;
  children?: ReactNode;
  className?: string;
}) {
  const [source, setSource] = useState<Source>();
  const timer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function showSource(value: Source) {
    window.clearTimeout(timer.current);
    setSource(value);
    timer.current = window.setTimeout(() => setSource(undefined), 2300);
  }
  return (
    <button
      className={className}
      aria-label={children ? undefined : 'Listen to ' + word}
      onClick={() => void playKorean(word, showSource, onError)}
    >
      {children}
      <Volume2 size={19} aria-hidden="true" />
      {source && (
        <small className="source" role="status">
          {source}
        </small>
      )}
    </button>
  );
}
