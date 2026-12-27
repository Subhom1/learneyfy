import { picture } from '@/lib/pictures';
import type { Item } from '@/lib/model';

export function Picture({ item, label }: { item: Item; label: string }) {
  const number = label === 'Numbers & age' ? item.english.match(/^(\d+),/)?.[1] : undefined;
  if (number) {
    return (
      <svg className="picture" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="3" y="3" width="42" height="42" rx="12" fill="#e9ddff" />
        <text x="24" y="33" textAnchor="middle" fill="#6942c6" fontWeight="900" fontSize="25">
          {number}
        </text>
      </svg>
    );
  }
  const day = '월화수목금토일'.indexOf(item.korean[0]);
  if (day >= 0 && item.korean.slice(1).startsWith('요일')) {
    return (
      <svg className="picture" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="3" y="6" width="42" height="39" rx="8" fill="#e9ecf6" />
        <path
          d="M3 19V13Q3 6 11 6H37Q45 6 45 13V19Z"
          fill={['#8855df', '#547ff4', '#159aac', '#21a975', '#e69036', '#e07450', '#df517a'][day]}
        />
        <path d="M14 4v7M34 4v7" stroke="#394468" strokeWidth="4" strokeLinecap="round" />
        <text x="24" y="36" textAnchor="middle" fill="#394468" fontWeight="950" fontSize="14">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][day]}
        </text>
      </svg>
    );
  }
  const cue = picture(item, label);
  if (/^[a-z]+$/.test(cue)) return <Portrait role={cue} />;
  const code = [...cue]
    .filter((c) => c !== '\uFE0F')
    .map((c) => c.codePointAt(0)!.toString(16))
    .join('-');
  return (
    <svg className="picture" viewBox="0 0 36 36" aria-hidden="true">
      <use href={'/pictures.svg#i' + code} />
    </svg>
  );
}

export function Portrait({ role }: { role: string }) {
  const female = ['girl', 'mother', 'sister'].includes(role);
  const young = role === 'boy' || role === 'girl';
  const glasses = role === 'brother' || role === 'father';
  const hair = role === 'mother' ? '#723c40' : female ? '#4b3147' : '#292942';
  const shirt =
    role === 'girl' ? '#fb795b' : role === 'boy' ? '#5080ee' : female ? '#a16aea' : '#109d91';
  return (
    <svg className="picture" viewBox="0 0 80 80" aria-hidden="true">
      {female && (
        <path fill={hair} d="M11 60Q16 51 14 29C15-4 65-4 66 29Q64 51 69 60Q40 77 11 60" />
      )}
      {role === 'girl' && (
        <g fill={hair}>
          <circle cx="18" cy="16" r="11" />
          <circle cx="62" cy="16" r="11" />
        </g>
      )}
      <path fill={shirt} d="M13 78Q16 58 40 58Q64 58 67 78Z" />
      <path fill="white" d="M27 60Q40 55 53 60Q41 79 27 60" />
      <g fill="#ffce9d">
        <rect x="34" y="52" width="12" height="13" rx="6" />
        <circle cx="17" cy="39" r="6" />
        <circle cx="63" cy="39" r="6" />
        <rect x="16" y="10" width="48" height="50" rx="22" />
      </g>
      <path
        fill={hair}
        d={
          young
            ? 'M14 37Q7 6 39 5Q71 5 66 37L59 29L55 19L54 28L35 28L33 18L29 29L19 29Z'
            : 'M15 38Q7 11 28 9Q48 -4 63 13Q71 23 64 37Q54 30 49 17Q44 28 19 30Z'
        }
      />
      <g fill="#312942">
        <ellipse cx="30" cy="38" rx="2.5" ry="3.3" />
        <ellipse cx="50" cy="38" rx="2.5" ry="3.3" />
      </g>
      <g fill="#ff937d">
        <ellipse cx="24" cy="45" rx="4" ry="2.6" />
        <ellipse cx="56" cy="45" rx="4" ry="2.6" />
      </g>
      <path
        d="M35 47Q40 53 45 47"
        fill="none"
        stroke="#a7493d"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {glasses && (
        <g stroke={hair} strokeWidth="2" fill="none">
          <circle cx="29" cy="38" r="8" />
          <circle cx="51" cy="38" r="8" />
          <path d="M37 37h6m-29-2 7 2m38 0 7-2" />
        </g>
      )}
      {role === 'sister' && (
        <path d="M19 21l8-6m-4 9 8-6" stroke="#ffcf4d" strokeWidth="3" strokeLinecap="round" />
      )}
    </svg>
  );
}
