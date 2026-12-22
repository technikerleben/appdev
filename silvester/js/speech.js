import { loadVoice, playVoice, stopVoiceAudio } from './audio.js';
import { S } from './state.js';
export const VOICE_MODE = 'hybrid'; // hybrid: Aufnahmen bevorzugen, audio: nur Aufnahmen
let cancelCurrent;
export function stopVoice() {
  cancelCurrent?.();
  stopVoiceAudio();
  try {
    window.speechSynthesis?.cancel();
  } catch {}
}
export function speakTTS(text, who = 'me') {
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance || !S.voice) return Promise.resolve('fail');
  stopVoice();
  return new Promise((resolve) => {
    let timer,
      finished = false;
    const finish = (r) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      cancelCurrent = null;
      resolve(r);
    };
    cancelCurrent = () => finish('off');
    try {
      const voices = synth
        .getVoices()
        .filter((v) => /^de([-_]|$)/i.test(v.lang))
        .sort((a, b) => Number(b.localService) - Number(a.localService));
      const u = new SpeechSynthesisUtterance(text);
      const v = voices[who === 'pk' ? 1 : who === 'me' ? 2 : 0] || voices[0];
      u.lang = 'de-DE';
      if (v) u.voice = v;
      u.pitch = who === 'funki' ? 1.3 : who === 'pk' ? 0.85 : 1;
      u.rate = who === 'funki' ? 1 : 0.95;
      u.onend = () => finish('done');
      u.onerror = () => finish('fail');
      timer = setTimeout(() => finish('fail'), Math.max(5000, text.length * 125));
      synth.speak(u);
    } catch {
      finish('fail');
    }
  });
}
export async function voice(id, text, who, cancelled) {
  if (!S.voice) return 'off';
  if (VOICE_MODE === 'tts' || !id || (who !== 'funki' && who !== 'pk'))
    return VOICE_MODE === 'audio' ? 'off' : speakTTS(text, who);
  const buf = await Promise.race([loadVoice(id), new Promise((resolve) => setTimeout(resolve, 2000, null))]);
  if (cancelled() || !S.voice) return 'off';
  if (buf) {
    try {
      return await playVoice(buf);
    } catch {
      if (cancelled() || !S.voice) return 'off';
    }
  }
  return VOICE_MODE === 'hybrid' ? speakTTS(text, who) : 'off';
}
