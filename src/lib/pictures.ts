import type { Item } from './model';

// Match longer expressions first so, for example, a younger sister gets her own portrait.
const cues: [RegExp,string][] = [
  [/할머니|grandmother/i,'👵🏻'],[/할아버지|grandfather/i,'👴🏻'],
  [/삼촌|uncle/i,'👨🏻'],[/이모|aunt/i,'👩🏻'],[/축구|soccer/i,'⚽'],[/독서|reading/i,'📖'],
  [/한정식/,'🍱'],[/비빔밥/,'🥗'],[/도서관|library/i,'📚'],[/일상생활/,'🌞'],
  [/남동생|younger brother/i,'boy'],[/여동생|younger sister/i,'girl'],
  [/누나|언니|older sister/i,'sister'],[/오빠|(^| )형|older brother/i,'brother'],
  [/어머니|엄마|\b(mother|mom|mum)\b/i,'mother'],[/아버지|아빠|\b(father|dad)\b/i,'father'],

  [/동생|younger sibling/i,'🧒🏻'],[/여자친구|girlfriend/i,'💞'],[/친구|friend/i,'🤝'],[/가족|family/i,'🏡'],
  [/한 명/,'👤'],[/두 명/,'👥'],[/세 명/,'👪'],
  [/감사|고마|thank/i,'🙏'],[/천만에요/,'😊'],[/반가|반갑|뵙|nice to meet/i,'🤝'],
  [/안녕히 가/,'🚶🏻'],[/안녕히 계/,'🏡'],[/안녕|hello/i,'👋'],
  [/자전거|bicycle|bike/i,'🚲'],[/비행기|airplane|flight/i,'✈️'],[/공항|airport/i,'🛫'],
  [/버스|\bbus\b/i,'🚌'],[/기차|train/i,'🚆'],[/지하철|subway/i,'🚇'],[/택시|taxi/i,'🚕'],
  [/자동차|\bcar\b/i,'🚗'],[/배를 타|^배$|boat/i,'⛴️'],[/^역$|station/i,'🚉'],[/타다|탑니|타요|ride/i,'🎫'],
  [/아일랜드|ireland/i,'🇮🇪'],[/한국어|공부|study|책|book/i,'📚'],[/한국|korea/i,'🇰🇷'],[/제주|island/i,'🏝️'],
  [/나라|country/i,'🌏'],[/원주|city/i,'🏙️'],[/이름|name/i,'📛'],[/사람|person/i,'👤'],[/^(저는|나는|그는|그녀는|당신은)$/,'🙋🏻'],
  [/블루베리|blueberry/i,'🫐'],[/시럽|syrup/i,'🍯'],[/말차|matcha|tea\b/i,'🍵'],[/커피|coffee/i,'☕'],[/(^| )물([을이 ]|$)|water/i,'💧'],
  [/우유|milk/i,'🥛'],[/juice|주스/i,'🧃'],[/음료|마시|마셔|마셨|마십|drink/i,'🥤'],[/넣다|넣어|add/i,'🥄'],
  [/치킨|닭|chicken/i,'🍗'],[/비빔밥|bibimbap/i,'🥗'],[/김치|kimchi/i,'🥬'],[/불고기|갈비|meat/i,'🥩'],
  [/라면|짜장|짬뽕|noodle|ramen/i,'🍜'],[/스파게티|pasta/i,'🍝'],[/해산물|seafood/i,'🦐'],[/카레|curry/i,'🍛'],
  [/송편|rice cake/i,'🍡'],[/케이크|cake/i,'🍰'],[/찌개|soup/i,'🍲'],[/밥|rice/i,'🍚'],
  [/사과|apple/i,'🍎'],[/빵|bread/i,'🍞'],[/계란|egg/i,'🥚'],[/음식|먹|meal|food/i,'🍽️'],
  [/향수|perfume/i,'🧴'],[/요리|cook/i,'🍳'],[/여행|travel/i,'🧳'],[/취미|hobby/i,'🎨'],[/만들|만드|make/i,'🛠️'],
  [/쇼핑|shopping/i,'🛍️'],[/가방|bag/i,'👜'],[/신발|신다|신어요|shoe/i,'👟'],[/옷|입다|입어|clothes/i,'👕'],
  [/예쁘|예뻐|pretty/i,'🌷'],[/멋|cool/i,'😎'],[/작다|작은|작아|small/i,'🤏'],[/크다|커요|큰|big/i,'🐘'],
  [/회사|company|office/i,'🏢'],[/사업|business/i,'💼'],[/점심|lunch/i,'🍱'],[/휴식|rest\b/i,'🛋️'],[/바쁘|바빠|바빴|busy/i,'⏳'],
  [/슬프|슬퍼|sad/i,'😢'],[/행복|happy/i,'😊'],[/피곤|tired/i,'🥱'],[/재미|재밌|fun/i,'😄'],[/현명|wise/i,'🦉'],[/기분|feeling/i,'🙂'],
  [/배고|hungry/i,'😋'],[/배부|배불|full/i,'😌'],[/느리|느려|slow/i,'🐢'],[/눈|snow/i,'❄️'],
  [/추석/,'🌕'],[/크리스마스|christmas/i,'🎄'],[/연습|practice/i,'🗣️'],[/전화|phone/i,'📞'],[/카카오|message/i,'💬'],[/인터넷|internet/i,'🌐'],
  [/밤|night/i,'🌙'],[/아침|morning/i,'🌅'],[/요일|오늘|하루|day\b/i,'📅'],[/시간|지금|time/i,'🕑'],[/처음|first time/i,'🌱'],[/늦어/,'⏰'],[/길어/,'📏'],[/몰랐/,'🤷🏻'],[/있어요|have/i,'🙋🏻'],
  [/자주|often/i,'🔁'],[/수업|class/i,'🏫'],[/좋아|like\b/i,'❤️'],[/좋은|good/i,'🌞'],
  [/^가[다요]|go\b/i,'🚶🏻'],[/오다|왔어요|come/i,'👣'],[/놀다|play/i,'⚽'],[/수영|swim/i,'🏊🏻'],[/음악|music/i,'🎧'],
  [/\bcat\b|고양이/i,'🐈'],[/dog|puppy|강아지/i,'🐶'],[/tiger|호랑이/i,'🐯'],[/비가|rain/i,'🌧️'],[/sunny/i,'☀️'],
  [/^네$|can |수 있어/i,'👍'],[/^뭐|^무엇|^무슨|^어떤|^어느|^어때|^어땠|\?/,'❓'],
];
const defaults:Record<string,string>={
  Greetings:'👋', Family:'🏡',Food:'🍴',Drinks:'🥤',Hobbies:'🎨',Cooking:'🍳',Transportation:'🚉',Work:'💼',
  Shopping:'🛍️',Feelings:'🙂','Daily life':'🌞','Days & time':'📆',Celebrations:'🎉',Communication:'💬',
  'Names & places':'📍',Verbs:'⚡',Grammar:'🧩','Question words':'❓'
};
export function picture(item:Pick<Item,'korean'|'english'>,label:string){
  const term=item.korean;
  if (label === 'Names & places' && /name/i.test(item.english)) return '📛';
  if (/^(월|화|수|목|금|토|일)요일$/.test(term)) return '📆';
  const cue=cues.find(([pattern])=>pattern.test(term))??cues.find(([pattern])=>pattern.test(item.english));
  return cue?.[1]??(Object.hasOwn(defaults,label)?defaults[label]:'📖');
}
