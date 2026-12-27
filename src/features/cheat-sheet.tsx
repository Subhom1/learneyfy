import { Fragment } from 'react';
import { Lightbulb } from 'lucide-react';
import type { Item } from '@/lib/model';
import { meaning, pronunciation } from '@/lib/topics';
import { AudioButton } from './audio';
import { Picture, Portrait } from './picture';

const tips: Record<string, string> = {
  Greetings: 'Saying goodbye? Use 가세요 when the other person leaves and 계세요 when they stay.',
  Food: '밥 can mean cooked rice or a meal. Listen for 먹어요 (eat) and 먹었어요 (ate).',
  Drinks: 'Swap the drink in 커피를 마셔요 (I drink coffee). Use 물을 for water.',
  Hobbies: '제 취미는 means “my hobby is”. Try finishing it with 요리예요 (cooking).',
  'Cooking & making': '요리하다 means to cook. 만들다 means to make something, including food.',
  Transportation: 'Put the vehicle before 타요 (ride). Try 버스를 타요 for “I take the bus”.',
  Work: '회사 is a company. 회사에 다녀요 means “I work at a company”.',
  'Shopping & clothes': 'Use 입어요 for clothes and 신어요 for shoes or socks.',
  Feelings: '기분이 어때요? asks how you feel now. 어땠어요? asks how you felt.',
  'Daily life': 'Listen for 배고파요 (I’m hungry) and 배불러요 (I’m full).',
  'Days & time': 'Look for 요일 at the end of each weekday. Add 에 to say “on” that day.',
  'Numbers & age': 'For 20 years old, say 스무 살. Use 스물 when counting 20 by itself.',
  Celebrations: 'Pair 추석 (Chuseok) with 송편, the rice cakes eaten for the holiday.',
  Communication: '전화 means a phone call. 전화해요 means “call” or “make a call”.',
  'Names & places': '어느 나라 means “which country”. Add 에서 to ask where something happened.',
  Verbs: 'Compare the dictionary form 먹다 with 먹어요 (eat) and 먹었어요 (ate).',
  Grammar: 'Check the end of the noun. Use 은 after a final consonant and 는 after a vowel.',
  'Question words': '뭐 asks “what”, 어느 asks “which”, and 어떤 asks “what kind of”.',
};
type Props = { items: Item[]; label: string; onError: (message: string) => void };
const siblings = [
  ['brother', '형', 'Hyeong', '오빠', 'O-ppa'],
  ['sister', '누나', 'Nu-na', '언니', 'Eon-ni'],
];

function Siblings({ items, onError }: Omit<Props, 'label'>) {
  return (
    <div className="siblings">
      <h3>Older siblings</h3>
      <p>
        Choose your column, then the sibling you mean. The labels describe who uses the word,
        regardless of the recorded voice.
      </p>
      <table aria-label="Older siblings by speaker">
        <thead>
          <tr>
            <td>
              Talking
              <br />
              about
            </td>
            <th scope="col">
              <Portrait role="boy" />
              Male speaker
            </th>
            <th scope="col">
              <Portrait role="girl" />
              Female speaker
            </th>
          </tr>
        </thead>
        <tbody>
          {siblings.map(([role, male, romanM, female, romanF]) => (
            <tr key={role}>
              <th scope="row">
                <Portrait role={role} />
                Older {role}
              </th>
              {[
                [male, romanM],
                [female, romanF],
              ].map(([word, roman]) => {
                const item = items.find((i) => i.korean === word);
                return (
                  <td key={word}>
                    <AudioButton className="sibling" word={word} onError={onError}>
                      <strong lang="ko">{word}</strong>
                      <span className="roman">{item ? pronunciation(item) : roman}</span>
                    </AudioButton>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        For younger siblings, everyone uses <b lang="ko">동생</b> (sibling), <b lang="ko">남동생</b>{' '}
        (brother) or <b lang="ko">여동생</b> (sister).
      </p>
    </div>
  );
}

export function CheatSheet({ items, label, onError }: Props) {
  const tip = Object.hasOwn(tips, label) ? tips[label] : null;
  return (
    <div className="sheet">
      {label === 'Family' && <Siblings items={items} onError={onError} />}
      {tip && (
        <p className="tip">
          <Lightbulb size={19} />
          <span>{tip}</span>
        </p>
      )}
      <div className="tiles">
        {items.map((item) => {
          const wide =
            item.korean.length > 8 ||
            item.english.length > 38 ||
            item.explanation ||
            item.type !== 'vocabulary';
          return (
            <Fragment key={item.id}>
              {item.section && <h3 className="section-title">{item.section}</h3>}
              <AudioButton
                className={wide ? 'tile wide' : 'tile'}
                word={item.korean}
                onError={onError}
              >
                <Picture item={item} label={label} />
                <span className="tile-copy">
                  <strong lang="ko">{item.korean}</strong>
                  <span className="roman">{pronunciation(item)}</span>
                  <span className="meaning">{meaning(item)}</span>
                </span>
              </AudioButton>
              {item.explanation && item.explanation !== item.english && (
                <p className="lesson-note">{item.explanation}</p>
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
