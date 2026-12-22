import { existsSync, readFileSync } from 'node:fs';
import recordings from '@/lib/recordings.json';
import samples from '@/lib/sample-audio.json';
import { starter } from '@/lib/starter';
import { readWorkbook } from '@/lib/workbook';

import { describe, expect, it } from 'vitest';
import { selectKoreanVoice } from '@/lib/speech';

const voice = (name: string, lang = 'ko-KR', localService = true) => ({
  name,
  lang,
  localService,
  voiceURI: name,
});

describe('Korean speech', () => {
  const eddy = voice('Eddy (Korean (South Korea))');
  const yuna = voice('Yuna');
  const enhanced = { ...yuna, voiceURI: 'com.apple.voice.enhanced.ko-KR.Yuna' };
  const remote = voice('Online Natural Korean', 'ko-KR', false);

  it('chooses Yuna ahead of the first character voice and ignores non-Korean voices', () => {
    expect(selectKoreanVoice([eddy, voice('Premium', 'en-US'), yuna], true)).toBe(yuna);
  });

  it('uses the best installed tier, including quality labels in voice identifiers', () => {
    expect(selectKoreanVoice([yuna, enhanced, remote], true)).toBe(enhanced);
    const premium = voice('유나 (프리미엄)', 'ko_KR');
    expect(selectKoreanVoice([enhanced, premium, yuna], false)).toBe(premium);
  });

  it('only uses reachable Korean voices as fallbacks', () => {
    expect(selectKoreanVoice([eddy], false)).toBe(eddy);
    expect(selectKoreanVoice([remote], true)).toBe(remote);
    expect(selectKoreanVoice([remote, voice('English', 'en-US')], false)).toBeUndefined();
    expect(selectKoreanVoice([], true)).toBeUndefined();
  });
});

describe('offline Korean audio', () => {
  function covered(korean: string, clips: Record<string, string>) {
    return (
      Object.hasOwn(recordings, korean.replace(/[.!]+$/, '')) ||
      Boolean(clips[korean]?.length > 1000)
    );
  }
  it('ships the licensed clips, including all four sibling terms, and covers the example notebook', () => {
    for (const word of ['형', '누나', '오빠', '언니']) expect(recordings).toHaveProperty(word);
    for (const file of Object.values(recordings))
      expect(readFileSync('public' + file).length).toBeGreaterThan(1000);
    for (const item of starter().items) expect(covered(item.korean, samples)).toBe(true);
    const publicWords = starter().items.map((i) => i.korean);
    for (const key of Object.keys(samples)) expect(publicWords).toContain(key);
  });
  it.skipIf(!existsSync('class-lessons.txt') || !existsSync('class-audio.json'))(
    'covers each item in the private workbook',
    () => {
      const clips = JSON.parse(readFileSync('class-audio.json', 'utf8'));
      const items = readWorkbook(readFileSync('class-lessons.txt', 'utf8'));
      expect(items.filter((item) => !covered(item.korean, clips))).toHaveLength(0);
    },
  );
});
