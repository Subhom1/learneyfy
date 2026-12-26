import { defaults, type Data } from './model';
import { parseNotes } from './parser';
import { topicInfo } from './topics';

const starterText = `# Family
엄마 — Eom-ma — Mom
아빠 — A-ppa — Dad
할머니 — Hal-meo-ni — Grandmother
할아버지 — Ha-ra-beo-ji — Grandfather
# Greetings
## Phrases
안녕하세요 — An-nyeong-ha-se-yo — Hello
감사합니다 — Gam-sa-ham-ni-da — Thank you
만나서 반가워요 — Man-na-seo ban-ga-wo-yo — Nice to meet you
안녕히 가세요 — An-nyeong-hi ga-se-yo — Goodbye (to someone leaving)
안녕히 계세요 — An-nyeong-hi gye-se-yo — Goodbye (to someone staying)
좋은 아침이에요 — Jo-eun a-chi-mi-e-yo — Good morning
# Transportation
버스 — Beo-seu — Bus
기차 — Gi-cha — Train
택시 — Taek-si — Taxi
비행기 — Bi-haeng-gi — Airplane
자동차 — Ja-dong-cha — Car
지하철 — Ji-ha-cheol — Subway
자전거 — Ja-jeon-geo — Bicycle
배 — Bae — Boat
# Food
밥 — Bap — Cooked rice
김치 — Gim-chi — Kimchi
비빔밥 — Bi-bim-bap — Bibimbap
빵 — Ppang — Bread
사과 — Sa-gwa — Apple
계란 — Gye-ran — Egg
고기 — Go-gi — Meat
국수 — Guk-su — Noodles
# Drinks
커피 — Keo-pi — Coffee
말차 — Mal-cha — Matcha
물 — Mul — Water
우유 — U-yu — Milk
주스 — Ju-seu — Juice
# Hobbies
취미 — Chwi-mi — Hobby
독서 — Dok-seo — Reading
수영 — Su-yeong — Swimming
음악 — Eu-mak — Music
저는 향수를 만들어요. — Jeo-neun hyang-su-reul man-deu-reo-yo — I make perfume.
# Daily life
오늘 뭐 했어요? — O-neul mwo hae-sseo-yo — What did you do today?
오늘 도서관에 갔어요. — O-neul do-seo-gwan-e ga-sseo-yo — I went to the library today.
저는 오늘 한국어를 공부해요. — Jeo-neun o-neul han-gu-geo-reul gong-bu-hae-yo — I’m studying Korean today.
# Feelings
오늘 기분이 어때요? — O-neul gi-bun-i eo-ttae-yo — How are you feeling today?
행복해요 — Haeng-bok-hae-yo — I’m happy
슬퍼요 — Seul-peo-yo — I’m sad
피곤해요 — Pi-gon-hae-yo — I’m tired`;

export function starter(): Data {
  const items = parseNotes(starterText).items.map((item, index) => ({
    ...item,
    chapter: topicInfo(item.chapter).chapter,
    id: 'sample-' + index,
    noteId: 'starter',
    bookmarked: false,
  }));
  const chapters = Array.from(new Set(items.map((item) => item.chapter)), (title) => ({
    title,
    ko: topicInfo(title).korean,
    icon: '',
  }));
  return {
    version: 1,
    items,
    chapters,
    lessons: [],
    notes: [{ id: 'starter', title: 'Starter lessons', date: '', raw: starterText, warnings: [] }],
    settings: defaults,
    sessions: [],
    progress: [],
    lessonCursors: {},
  };
}
