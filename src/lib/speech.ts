"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/* Browser speech: Web Speech API recognition (Chrome, Edge, Safari) and speechSynthesis. */

type Rec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

function recognitionCtor(): (new () => Rec) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** Dictation into a text field. onText receives the full text (base + what was heard). */
export function useDictation(onText: (text: string) => void) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const rec = useRef<Rec | null>(null);

  useEffect(() => setSupported(!!recognitionCtor()), []);

  const start = useCallback(
    (lang: string, base: string) => {
      const Ctor = recognitionCtor();
      if (!Ctor) return;
      const r = new Ctor();
      r.lang = lang;
      r.continuous = true;
      r.interimResults = true;
      let finalText = base ? base.trimEnd() + " " : "";
      r.onresult = (e) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i];
          if (res.isFinal) finalText += res[0].transcript + " ";
          else interim += res[0].transcript;
        }
        onText((finalText + interim).trimStart());
      };
      r.onerror = (e) => setError(e.error === "not-allowed" ? "Microphone access was blocked." : "Voice input stopped.");
      r.onend = () => setListening(false);
      rec.current = r;
      setError("");
      setListening(true);
      try {
        r.start();
      } catch {
        setListening(false);
      }
    },
    [onText],
  );

  const stop = useCallback(() => rec.current?.stop(), []);
  return { supported, listening, error, start, stop };
}

/** Read a line aloud in the given language, choosing a matching system voice when available. */
export function speak(text: string, lang: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  const voices = synth.getVoices();
  const v = voices.find((x) => x.lang === lang) ?? voices.find((x) => x.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
  if (v) u.voice = v;
  synth.speak(u);
  return true;
}

export const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;
