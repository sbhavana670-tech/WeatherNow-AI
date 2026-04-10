import { useState, useCallback, useRef } from "react";
import { voiceLangs, type Language } from "@/lib/translations";

type SpeechOptions = {
  enabled?: boolean;
  gender?: "male" | "female";
  language?: Language;
};

const femaleVoiceKeywords = [
  "female",
  "woman",
  "girl",
  "zira",
  "samantha",
  "sara",
  "susan",
  "karen",
  "moira",
  "tessa",
  "fiona",
  "victoria",
  "ava",
  "aria",
  "aditi",
  "priya",
  "ananya",
  "kavya",
  "neerja",
  "lekha",
  "veena",
  "swara",
  "renu",
  "monika",
  "shruti",
  "savita",
];

const maleVoiceKeywords = [
  "male",
  "man",
  "boy",
  "david",
  "daniel",
  "alex",
  "fred",
  "tom",
  "mark",
  "george",
  "rishi",
  "madhur",
  "amit",
  "suresh",
  "vikram",
  "prabhat",
  "ganesh",
  "krishna",
];

export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef<any>(null);

  const startListening = useCallback((onResult: (text: string) => void, language: Language = "en") => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in your browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = voiceLangs[language] || "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setTranscript(text);
      onResult(text);
    };

    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  return { isListening, transcript, startListening, stopListening };
}

function getVoicesAsync(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    const existing = synth.getVoices();
    if (existing.length > 0) {
      resolve(existing);
      return;
    }

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      synth.removeEventListener("voiceschanged", finish);
      resolve(synth.getVoices());
    };

    synth.addEventListener("voiceschanged", finish);
    setTimeout(finish, 400);
  });
}

function getLanguagePool(voices: SpeechSynthesisVoice[], language: Language) {
  const langCode = voiceLangs[language] || "en-US";
  const langPrefix = langCode.split("-")[0];
  const languageNames: Record<Language, string[]> = {
    en: ["english"],
    hi: ["hindi", "हिन्दी"],
    kn: ["kannada", "ಕನ್ನಡ"],
  };

  const exact = voices.filter((voice) => voice.lang === langCode);
  if (exact.length > 0) return exact;

  const prefix = voices.filter((voice) => voice.lang.startsWith(langPrefix));
  if (prefix.length > 0) return prefix;

  const names = languageNames[language] || [];
  return voices.filter((voice) => {
    const lowerName = voice.name.toLowerCase();
    return names.some((name) => lowerName.includes(name.toLowerCase()));
  });
}

function hasKeywordMatch(name: string, keywords: string[]) {
  const lowerName = name.toLowerCase();
  return keywords.some((keyword) => lowerName.includes(keyword));
}

function scoreVoice(voice: SpeechSynthesisVoice, language: Language) {
  const langCode = voiceLangs[language] || "en-US";
  const langPrefix = langCode.split("-")[0];
  const lowerName = voice.name.toLowerCase();

  let score = 0;

  if (voice.lang === langCode) score += 100;
  else if (voice.lang.startsWith(langPrefix)) score += 60;

  if (voice.default) score += 10;
  if (lowerName.includes("google")) score += 40;
  if (lowerName.includes("microsoft")) score += 20;
  if (hasKeywordMatch(lowerName, femaleVoiceKeywords)) score += 50;
  if (hasKeywordMatch(lowerName, maleVoiceKeywords)) score -= 50;

  return score;
}

function pickVoice(voices: SpeechSynthesisVoice[], language: Language): SpeechSynthesisVoice | null {
  const pool = getLanguagePool(voices, language);
  if (pool.length === 0) return null;

  const femaleMatches = pool.filter((voice) => hasKeywordMatch(voice.name, femaleVoiceKeywords));
  const nonMaleMatches = pool.filter((voice) => !hasKeywordMatch(voice.name, maleVoiceKeywords));
  const candidates = femaleMatches.length > 0 ? femaleMatches : nonMaleMatches.length > 0 ? nonMaleMatches : pool;

  return [...candidates].sort((a, b) => scoreVoice(b, language) - scoreVoice(a, language))[0] || null;
}

function configureUtterance(utterance: SpeechSynthesisUtterance, language: Language) {
  utterance.lang = voiceLangs[language] || "en-US";
  utterance.rate = language === "en" ? 0.94 : 0.84;
  utterance.pitch = 1.15;
  utterance.volume = 1;
}

function applyBestVoice(utterance: SpeechSynthesisUtterance, voices: SpeechSynthesisVoice[], language: Language) {
  const voice = pickVoice(voices, language);
  if (!voice) return;

  utterance.voice = voice;
  utterance.lang = voice.lang;
  console.log(`[Voice] Using \"${voice.name}\" for ${language} [${voice.lang}]`);
}

export function prepareSpeech(options?: SpeechOptions) {
  const { enabled = true, language = "en" } = options || {};
  if (!enabled || !window.speechSynthesis) return null;

  const utterance = new SpeechSynthesisUtterance("");
  configureUtterance(utterance, language);

  let used = false;

  utterance.onerror = (event) => {
    console.warn("[Voice] Speech error:", event.error);
  };

  return {
    utterance,
    speak: async (text: string) => {
      const cleanedText = text.replace(/\s+/g, " ").trim();
      if (!cleanedText || used) return;
      used = true;

      utterance.text = cleanedText;

      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        applyBestVoice(utterance, voices, language);
      } else {
        const loadedVoices = await getVoicesAsync();
        applyBestVoice(utterance, loadedVoices, language);
      }

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    },
  };
}

export function speakText(text: string, options?: SpeechOptions) {
  prepareSpeech(options)?.speak(text);
}
