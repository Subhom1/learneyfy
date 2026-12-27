import { romanize } from 'es-hangul';
import { clean, type Draft } from './model';

// Long names keep earlier notebooks and numbered tutor notes compatible.
const topics: [string, string, string, RegExp, ...string[]][] = [
  [
    'Family and relationships',
    'Family',
    '가족',
    /가족|엄마|아빠|동생|누나|언니|오빠|부모|할머|할아버|아버지|어머니|삼촌|사촌|이모|남편|아내|^형$|\b(family|parents?|m[uo]m|mother|dad|father|brothers?|sisters?|sibling|grand\w+|aunt|uncle|cousin|niece|nephew|husband|wife|son|daughter|relatives?)\b/i,
    'Relatives',
    'Family members',
    'My family',
  ],
  [
    'Greetings and introductions',
    'Greetings',
    '인사',
    /안녕|반갑|뵙|소개|감사|고마|미안|죄송|잘했|칭찬|\b(hello|hi|hey|goodbye|bye|good morning|nice to meet|introduc\w*|thank\w*|welcome|sorry|compliments?|praise|well done|great job|very good)\b/i,
    'Introductions',
    'Greeting',
    'Basic greetings',
    '인사와 자기소개',
    'Compliment',
    'Compliments',
    'Praise',
  ],
  [
    'Transportation and travel',
    'Transportation',
    '교통',
    /지하철|비행기|버스|여행|기차|택시|자동차|자전거|교통|\b(transport\w*|travel|subway|train|bus|flight|plane|airplane|airport|car|taxi|bike|bicycle|motorcycle|station|boat|ship|ferry|tram|ticket|metro|truck|vehicles?)\b/i,
    'Transport',
    'Travel',
    'Vehicles',
    '교통수단',
  ],
  [
    'Food and Korean cuisine',
    'Food',
    '음식',
    /김치|비빔밥|음식|먹어|과일|고기|밥|빵|\b(food|rice|eat|kimchi|bibimbap|ramen|meal|bread|noodles?|apples?|banana|fruit|orange|strawberry|cake|pizza|fish|chicken|meat|egg|breakfast|lunch|dinner|restaurant|soup|vegetables?)\b/i,
    'Korean food',
    'Foods',
  ],
  [
    'Drinks, coffee and matcha',
    'Drinks',
    '음료',
    /말차|커피|음료|마시|우유|\b(matcha|coffee|tea|milk|drink|beverage|water|juice|beer|wine|soda)\b/i,
    'Beverages',
  ],
  [
    'Hobbies and interests',
    'Hobbies',
    '취미',
    /취미|향수|\b(hobby|hobbies|perfume|painting|drawing|reading|swimming|music|singing|dancing|hiking|soccer)\b/i,
    'My Hobby',
    'My Hobbies',
    'Hobby',
  ],
  [
    'Daily life and activities',
    'Daily life',
    '일상생활',
    /매일|일어나|자요|일상|\b(daily|every day|wake up|sleep|shower|brush|today)\b/i,
    'Daily routine',
  ],
  [
    'Feelings and emotions',
    'Feelings',
    '감정',
    /기분|행복|슬퍼|\b(feeling|happy|sad|mood|upset|angry|tired|excited|lonely)\b/i,
    'Emotions',
    'Feelings, emotions and personality',
  ],
  [
    'Days of the week and time',
    'Days & time',
    '시간',
    /요일|주말|시계|\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|time|yesterday|tomorrow|week|weekend|month|year|hour|minute|morning|evening)\b/i,
    'Time',
    'Days of the week',
    'Days',
  ],
  [
    'Work and business',
    'Work',
    '직장',
    /회사|직장|\b(office|workplace|company|work|business|job|boss|meeting)\b/i,
  ],
  [
    'Shopping and appearance',
    'Shopping & clothes',
    '쇼핑',
    /쇼핑|\b(shop\w*|store|price|cheap|expensive|money|buy|sell|cash)\b/i,
    'Shopping',
    'Shopping, clothes and appearance',
  ],
  ['Cooking and making things', 'Cooking & making', '요리', /요리|\b(cook\w*|fry|boil|bake|recipe)\b/i, 'Cooking'],
  [
    'Festivals and special occasions',
    'Celebrations',
    '명절',
    /생일|새해|보신각|\b(birthday|anniversary|holiday|celebration|festival|new year|new year's eve)\b/i,
  ],
  [
    'Communication and phone calls',
    'Communication',
    '연락',
    /전화|\b(phone|call|message|email)\b/i,
  ],
  [
    'Korean names and places',
    'Names & places',
    '이름과 장소',
    /서울|부산|\b(seoul|busan|korea|place)\b/i,
  ],
  [
    'Important Korean verbs',
    'Verbs',
    '동사',
    /^[가-힣]{1,6}다$|\bto (go|do|come|be|see|have|make)\b/i,
  ],
  ['Korean grammar', 'Grammar', '문법', /\b(marker|particle|tense|grammar)\b/i],
  [
    'Korean question words',
    'Question words',
    '의문사',
    /^(누구|왜|무엇|언제|어디|얼마|어떻게|뭐)[? ]|^(who|what|when|where|why|how)\??$/i,
    'Common Korean question words',
  ],
  [
    'Animals',
    'Animals',
    '동물',
    /동물|강아지|고양이|\b(animals?|pets?|dog|cat|puppy|kitten|rabbit|bird|horse|pig|cow|bear|tiger|lion|elephant|monkey|duck|fox|panda|zebra|giraffe|mouse|wolf|turtle)\b/i,
    'Pets',
  ],
  [
    'Weather',
    'Weather',
    '날씨',
    /날씨|맑|흐리|\b(weather|rain\w*|cloud\w*|snow\w*|sunny|hot|cold|wind\w*|storm\w*|fog\w*|warm|humid|thunder|spring|summer|autumn|winter)\b/i,
  ],
  [
    'Colors',
    'Colors',
    '색깔',
    /색|\b(colou?r|red|orange|yellow|green|blue|purple|pink|brown|black|white|grey|gray)\b/i,
    'Colours',
    '색',
  ],
  [
    'Numbers and age',
    'Numbers & age',
    '숫자',
    /숫자|나이|몇 살|\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|age)\b|^\d+$/i,
    'Numbers',
    'Age',
  ],
  [
    'School',
    'School',
    '학교',
    /학교|학생|선생님|\b(school|student|teacher|classroom|homework|book|study|notebook|pencil|eraser|library|lesson|university)\b/i,
  ],
  [
    'Clothes',
    'Clothes',
    '옷',
    /\b(cloth\w*|pants|trousers|shirt|shoes?|dress|jacket|hat|skirt|socks?|coat|scarf)\b/i,
    'Clothing',
  ],
  [
    'Body parts',
    'Body parts',
    '신체',
    /\b(face|head|nose|ears?|mouth|hair|eyes?|neck|leg|hand|foot|arm|finger|shoulder|knee|heart)\b/i,
    'Body',
  ],
  [
    'Nature',
    'Nature',
    '자연',
    /\b(mountain|sea|river|tree|flower|lake|forest|ocean|beach|sky|garden|grass)\b/i,
  ],
  [
    'Space',
    'Space',
    '우주',
    /\b(planet|galaxy|universe|star|moon|earth|sun|astronaut|mars|space)\b/i,
    'Astronomy',
  ],
];

const names = new Map(
  topics.flatMap(([chapter, label, korean, , ...aliases]) =>
    [chapter, label, korean, ...aliases].map(
      (name) => [clean(name), { chapter, label, korean }] as const,
    ),
  ),
);

export function topicInfo(name: string) {
  return names.get(clean(name)) ?? { chapter: name.trim(), label: name.trim(), korean: '' };
}

export function inferTopic(korean: string, english: string) {
  if (/새해|보신각|new year's eve|new year/i.test(korean + ' ' + english))
    return 'Festivals and special occasions';
  if (/나이|몇 살|\b(?:how old|years? old)\b/i.test(korean + ' ' + english))
    return 'Numbers and age';
  return topics.find(([, , , match]) => match.test(english) || match.test(korean))?.[0];
}

export function pronunciation(item: Pick<Draft, 'romanization' | 'korean'>) {
  return item.romanization.trim() || romanize(item.korean);
}

// Some first-person examples leave the speaker implicit in English.
export function meaning(item: Pick<Draft, 'korean' | 'english'>) {
  if (/^I have /i.test(item.english) && !/speaker/i.test(item.english)) {
    if (/(?:^| )(?:형|누나)(?:[이가을를]| |$)/.test(item.korean))
      return item.english + ' (Male speaker)';
    if (/(?:^| )(?:오빠|언니)(?:[이가을를]| |$)/.test(item.korean))
      return item.english + ' (Female speaker)';
  }
  return item.english;
}
