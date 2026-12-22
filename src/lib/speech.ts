'use client';

import recordings from './recordings.json';

type Voice = Pick<SpeechSynthesisVoice, 'lang' | 'name' | 'voiceURI' | 'localService'>;

function quality(voice: Voice) {
  // Apple may expose the quality tier only in the voice identifier.
  const label = voice.name + ' ' + voice.voiceURI;
  if (/premium|natural|neural|프리미엄/i.test(label)) return 4;
  if (/enhanced|siri|고품질/i.test(label)) return 3;
  if (/yuna|유나/i.test(label)) return 2;
  if (/^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i.test(voice.name)) return 0;
  return 1;
}

export function selectKoreanVoice<T extends Voice>(voices: T[], online: boolean): T | undefined {
  // Prefer on-device speech for personal notes, regardless of browser list order.
  const korean = voices.filter((v) => /^ko(?:[-_]|$)/i.test(v.lang) && (online || v.localService));
  return korean.sort(
    (a, b) => Number(b.localService) - Number(a.localService) || quality(b) - quality(a),
  )[0];
}

export function speak(korean: string, onError: (text: string) => void): string {
  const synth = window.speechSynthesis;
  if (!synth) return 'Korean audio is not supported in this browser.';
  const voice = selectKoreanVoice(synth.getVoices(), navigator.onLine);
  if (!voice)
    return 'No Korean voice is available. Check your device’s Korean speech voices and try again.';

  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(korean);
  utterance.lang = 'ko-KR';
  utterance.voice = voice;
  // Keep the selected voice's native timing and pitch.
  utterance.onerror = (event) => {
    if (event.error !== 'interrupted' && event.error !== 'canceled')
      onError('Korean audio could not play on this device.');
  };
  synth.speak(utterance);
  return '';
}

const recorded: Record<string, string> = recordings;
let narration: Promise<Record<string, string>> | undefined;
export function loadNarration(): Promise<Record<string, string>> {
  return (narration ??= fetch('/narration.json')
    .then((response) => {
      if (!response.ok) throw new Error('Audio unavailable');
      return response.json();
    })
    .catch(() => {
      narration = undefined;
      return {};
    }));
}

let sound: HTMLAudioElement | undefined;
let request = 0;

export function stopSpeech() {
  request++;
  sound?.pause();
  window.speechSynthesis?.cancel();
}

export type Source = 'Recording' | 'AI voice' | 'Device voice';

export async function playKorean(
  text: string,
  report: (source: Source) => void,
  onError: (message: string) => void,
) {
  stopSpeech();
  const ticket = request;
  onError('');
  const key = text.trim().normalize('NFC');
  const recordingKey = key.replace(/[.!]+$/, '');
  const human = Object.hasOwn(recorded, recordingKey) ? recorded[recordingKey] : undefined;
  const clips = human ? undefined : await loadNarration();
  if (request !== ticket) return;
  const generated = clips && Object.hasOwn(clips, key) ? clips[key] : undefined;
  if (human || generated) {
    try {
      sound ??= new Audio();
      sound.src = human ?? 'data:audio/mpeg;base64,' + generated;
      await sound.play();
      if (request === ticket) report(human ? 'Recording' : 'AI voice');
      return;
    } catch {
      if (request !== ticket) return;
    }
  }
  report('Device voice');
  const error = speak(key, onError);
  if (error) onError(error);
}
