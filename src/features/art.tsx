import {
  BookOpen,
  CookingPot,
  PartyPopper,
  MapPin,
  MessagesSquare,
  Puzzle,
  Zap,
  CircleHelp,
  BriefcaseBusiness,
  CalendarDays,
  Hash,
  CloudSun,
  GraduationCap,
  MoonStar,
  PawPrint,
  ShoppingBag,
  Trees,
  type LucideIcon,
} from 'lucide-react';

export function Flag() {
  return (
    <svg className="flag" aria-hidden="true" viewBox="0 0 36 25">
      <rect x=".5" y=".5" width="35" height="24" rx="4" fill="white" stroke="#dedfea" />
      <g transform="translate(18 12.5) rotate(33.69)">
        <circle r="6" fill="#14499b" />
        <path d="M-6 0a6 6 0 0 1 12 0a3 3 0 0 0-6 0a3 3 0 0 1-6 0" fill="#f43154" />
        <path d="M-12-3v6m2-6v6m2-6v6" stroke="#242237" strokeWidth="1.15" />
        <path d="M8-3v6m2-6v6m2-6v6" stroke="#242237" strokeWidth="1.15" strokeDasharray="2.6 .8" />
      </g>
      <g transform="translate(18 12.5) rotate(-33.69)" stroke="#242237" strokeWidth="1.15">
        <path d="M-12-3v6m4-6v6m18-6v6" />
        <path d="M-10-3v6m18-6v6m4-6v6" strokeDasharray="2.6 .8" />
      </g>
    </svg>
  );
}

const art = {
  Family: (
    <>
      <rect x="34" y="12" width="6" height="12" rx="2" fill="#ef5278" />
      <path d="M10 24L26 10L42 24V42Q42 45 39 45H13Q10 45 10 42" fill="#ffb772" />
      <path d="M10 25L26 11L42 25V39Q42 42 39 42H13Q10 42 10 39" fill="#ffdb8d" />
      <path
        d="M7 25L24 9Q26 7 28 9L45 25"
        stroke="#db395c"
        strokeWidth="6.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M7 23L24 7Q26 5 28 7L45 23"
        stroke="#ff5d7c"
        strokeWidth="6.5"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M21 45V36A5 5 0 0 1 31 36V45" fill="#b46b52" />
      <path d="M26 29C13 22 22 16 26 21C30 16 39 22 26 29" fill="#ff4968" />
      <path d="M5 45q-4-7 3-7q3-6 7 0q5 0 3 7M35 45q-2-7 3-7q4-6 7 0q6 0 3 7" fill="#64c993" />
    </>
  ),
  Greetings: (
    <>
      <g transform="rotate(-26 26 28)" strokeLinecap="round">
        <path
          d="M12 32V16M20 31V9M28 31V7M36 31V13M34 38L44 25"
          stroke="#f59d21"
          strokeWidth="8.5"
        />
        <path d="M8 24H40V34C40 54 8 53 8 33" fill="#f59d21" />
        <path
          d="M12 30V15M20 30V8M28 29V6M36 29V12M33 37L43 24"
          stroke="#ffce39"
          strokeWidth="7.5"
        />
        <path d="M8 23H39V32C39 51 8 50 8 32" fill="#ffce39" />
        <path d="M26 37Q26 28 36 28" stroke="#ef9b27" fill="none" strokeWidth="2.6" />
      </g>
      <path
        d="M33 4q6 1 9 6m-8 0 3 3M5 36q1 6 7 9"
        stroke="#ffab23"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  Transportation: (
    <>
      <path
        d="M8 30H5V20H47V30H44"
        fill="none"
        stroke="#2764ad"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M14 39v5m24-5v5" stroke="#324576" strokeWidth="7" strokeLinecap="round" />
      <rect x="8" y="5" width="36" height="37" rx="7" fill="#2285df" />
      <rect x="8" y="5" width="36" height="33" rx="7" fill="#47baff" />
      <rect x="11" y="14" width="30" height="15" rx="3" fill="#35477e" />
      <path d="M15 27L23 16H30L22 27ZM25 27L33 16H36L28 27Z" fill="#526ca6" />
      <path d="M20 10H32" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="15" cy="34" r="3" fill="#ffef83" />
      <circle cx="37" cy="34" r="3" fill="#ffef83" />
    </>
  ),
  Food: (
    <>
      <path d="M28 28L42 4M33 29L49 9" stroke="#b56641" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M7 29Q3 19 13 18Q13 11 22 13Q30 8 35 17Q45 18 44 29" fill="#fff" />
      <circle cx="19" cy="22" r="7" fill="#ffbe20" />
      <circle cx="35" cy="24" r="6" fill="#5ed88e" />
      <path d="M5 25H47Q46 41 33 43V46H19V43Q6 41 5 25" fill="#e5543d" />
      <path d="M5 25H47C42 45 10 45 5 25" fill="#ff805a" />
      <path d="M6 26H46" stroke="#fc4b40" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  Drinks: (
    <>
      <path d="M33 17H41C52 17 48 34 36 34" stroke="#49ba98" strokeWidth="5" fill="none" />
      <path d="M6 14H39V31A14 13 0 0 1 25 44H20Q6 44 6 30" fill="#5fd1a5" />
      <ellipse cx="22.5" cy="14" rx="16.5" ry="5" fill="#fff" />
      <ellipse cx="22.5" cy="15" rx="14" ry="3" fill="#9c6745" />
      <path
        d="M13 24q0 11 6 12"
        stroke="#aff7d2"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  Hobbies: (
    <>
      <path d="M39 32C28 25 30 48 18 44C-4 38 3 5 26 5C52 5 54 39 39 32" fill="#b086ff" />
      {['#ff5773', '#ffda52', '#3bdf9f', '#7160ed'].map((color, index) => (
        <circle
          key={color}
          fill={color}
          cx={[14, 15, 26, 38][index]}
          cy={[30, 17, 12, 19][index]}
          r="5"
        />
      ))}
    </>
  ),
  'Daily life': (
    <>
      <path
        d="M26 3V49M3 26H49M10 10L42 42M10 42L42 10"
        stroke="#ffac29"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="26" cy="26" r="18" fill="#fffae1" />
      <circle cx="26" cy="26" r="15" fill="#ffc729" />
    </>
  ),
  Feelings: <path d="M26 46C-14 19 13-6 26 12C40-6 66 19 26 46" fill="#ff6289" />,
};

const colors: Record<string, string> = {
  Family: '#ffe4ed',
  Greetings: '#fff2cf',
  Transportation: '#dcf1ff',
  Food: '#ffe7d7',
  Drinks: '#d9faee',
  Hobbies: '#ede6ff',
  'Daily life': '#fff4cf',
  Feelings: '#ffe1e8',
};
const symbols: Record<string, LucideIcon> = {
  'Cooking & making': CookingPot,
  Celebrations: PartyPopper,
  Communication: MessagesSquare,
  'Names & places': MapPin,
  Verbs: Zap,
  Grammar: Puzzle,
  'Question words': CircleHelp,
  Animals: PawPrint,
  Weather: CloudSun,
  School: GraduationCap,
  Work: BriefcaseBusiness,
  Space: MoonStar,
  'Shopping & clothes': ShoppingBag,
  'Numbers & age': Hash,
  Nature: Trees,
  'Days & time': CalendarDays,
};

export function TopicArt({ name }: { name: string }) {
  const Symbol = Object.hasOwn(symbols, name) ? symbols[name] : BookOpen;
  return (
    <span
      aria-hidden="true"
      className="topic-art"
      style={{ backgroundColor: Object.hasOwn(colors, name) ? colors[name] : '#eee9ff' }}
    >
      {Object.hasOwn(art, name) ? (
        <svg viewBox="0 0 52 52">{art[name as keyof typeof art]}</svg>
      ) : (
        <Symbol size={30} strokeWidth={2.5} />
      )}
    </span>
  );
}
