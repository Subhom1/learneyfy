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
