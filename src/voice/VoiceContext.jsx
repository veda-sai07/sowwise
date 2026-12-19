import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { matchIntent } from './intents';

const TAG = { te: 'te-IN', hi: 'hi-IN', en: 'en-IN' };
const TOUR_KEY = 'tbys-tour-done';
const Ctx = createContext(null);
export const useVoice = () => useContext(Ctx);

function pickVoice(lang) {
  const synth = window.speechSynthesis;
  if (!synth) return null;
  const norm = (v) => v.lang.replace('_', '-').toLowerCase();
  const list = synth.getVoices();
  return list.find((v) => norm(v) === TAG[lang].toLowerCase()) || list.find((v) => norm(v).startsWith(lang)) || null;
}

export function VoiceProvider({ children }) {
  const { t, i18n } = useTranslation();
  const [speaking, setSpeaking] = useState(false);
  const [caption, setCaption] = useState(null);
  const [noVoice, setNoVoice] = useState(false);
  const [listening, setListening] = useState(false);
  const [tourOn, setTourOn] = useState(false);
  const [tourDone, setTourDone] = useState(() => {
    try { return localStorage.getItem(TOUR_KEY) === '1'; } catch { return false; }
  });
  const [resultInfo, setResultInfo] = useState(null);

  const run = useRef(0);
  const recog = useRef(null);
  const tRef = useRef(t);
  tRef.current = t;
  const infoRef = useRef(null);
  infoRef.current = resultInfo;
  const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return undefined;
    synth.getVoices();
    const warm = () => synth.getVoices();
    synth.addEventListener?.('voiceschanged', warm);
    return () => synth.removeEventListener?.('voiceschanged', warm);
  }, []);

  const cancel = useCallback(() => {
    run.current += 1;
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback((text, { onEnd, question } = {}) => {
    cancel();
    const id = run.current;
    setCaption({ question, text });
    const synth = window.speechSynthesis;
    const voice = synth ? pickVoice(i18n.language) : null;
    setNoVoice(!voice);
    if (!voice) { onEnd?.(); return; }
    const parts = text.split(/(?<=[.।!?])\s+/).filter(Boolean);
    parts.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = 0.95;
      const last = i === parts.length - 1;
      if (i === 0) u.onstart = () => { if (id === run.current) setSpeaking(true); };
      u.onend = () => {
        if (id !== run.current || !last) return;
        setSpeaking(false);
        onEnd?.();
      };
      u.onerror = u.onend;
      synth.speak(u);
    });
  }, [cancel, i18n]);

  const answer = useCallback((intent, question) => {
    const tt = tRef.current;
    let text;
    if (intent === 'alternatives') {
      const info = infoRef.current;
      if (!info) text = tt('voice.a.noResult');
      else if (info.alternatives.length === 0) text = tt('alt.none');
      else text = tt('voice.a.alternatives', { list: info.alternatives.map((c) => tt(`crops.${c}`)).join(', ') });
    } else if (intent) {
      text = tt(`voice.a.${intent}`);
    } else {
      text = tt('voice.a.fallback');
    }
    speak(text, { question });
  }, [speak]);

  const ask = useCallback((q) => answer(matchIntent(q), q), [answer]);

  const listen = useCallback(() => {
    if (!SR) return;
    cancel();
    recog.current?.abort?.();
    const r = new SR();
    r.lang = TAG[i18n.language];
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => ask(e.results[0][0].transcript);
    r.onerror = () => { setListening(false); setCaption({ text: tRef.current('voice.micError') }); };
    r.onend = () => setListening(false);
    recog.current = r;
    setListening(true);
    try { r.start(); } catch { setListening(false); }
  }, [SR, cancel, ask, i18n]);

  const markTourDone = useCallback(() => {
    setTourOn(false);
    setTourDone(true);
    try { localStorage.setItem(TOUR_KEY, '1'); } catch { /* ignore */ }
  }, []);

  const speakTour = useCallback((step) => {
    speak(tRef.current(`voice.tour.${step}`), { onEnd: step === 'result' ? markTourDone : undefined });
  }, [speak, markTourDone]);

  const stopAll = useCallback(() => {
    cancel();
    recog.current?.abort?.();
    setListening(false);
    setTourOn(false);
  }, [cancel]);

  useEffect(() => {
    const onLang = () => { cancel(); recog.current?.abort?.(); setListening(false); setCaption(null); };
    i18n.on('languageChanged', onLang);
    return () => { i18n.off('languageChanged', onLang); cancel(); };
  }, [i18n, cancel]);

  const value = useMemo(() => ({
    speaking, listening, caption, noVoice, tourOn, tourDone, canListen: !!SR,
    speak, ask, answer, listen, stopAll, speakTour,
    startTour: () => setTourOn(true), skipTour: markTourDone, setResultInfo, clearCaption: () => setCaption(null),
  }), [speaking, listening, caption, noVoice, tourOn, tourDone, SR, speak, ask, answer, listen, stopAll, speakTour, markTourDone]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
