import { useState, useRef, useEffect } from "react";
import { Send, Mic, MicOff, Bot, User } from "lucide-react";
import { fetchWeather, getSmartSuggestions, getApiKey } from "@/lib/weather-api";
import { useSpeechRecognition, prepareSpeech } from "@/hooks/use-speech";
import { useLanguage } from "@/contexts/LanguageContext";
import WeatherIcon from "./WeatherIcon";

interface Message {
  id: string;
  role: "user" | "bot";
  text: string;
  weather?: any;
}

interface Props {
  voiceEnabled: boolean;
  gender?: "male" | "female";
}

const generalResponses: Record<string, string> = {
  hello: "Hello! 👋 I'm your assistant. You can ask me about weather, general knowledge, or just have a chat!",
  hi: "Hi there! 😊 How can I help you today? I can answer weather questions, give advice, or chat about anything!",
  hey: "Hey! 👋 What's on your mind? Ask me anything!",
  "how are you": "I'm doing great, thanks for asking! 😄 I'm here to help you with weather info and more. What would you like to know?",
  thanks: "You're welcome! 😊 Let me know if you need anything else.",
  "thank you": "Happy to help! 🙏 Feel free to ask me anything anytime.",
  bye: "Goodbye! 👋 Have a wonderful day! Come back whenever you need help.",
  help: "I can help you with:\n\n🌤️ **Weather** — Ask about any city's weather\n💡 **General questions** — I'll do my best to answer\n🕐 **Time & Date** — Current time info\n📝 **Tips** — Smart suggestions based on weather\n\nJust type your question!",
};

function getGeneralAnswer(text: string): string | null {
  const lower = text.toLowerCase().trim();

  // Check direct matches
  for (const [key, response] of Object.entries(generalResponses)) {
    if (lower === key || lower.startsWith(key)) return response;
  }

  // Time/Date
  if (lower.includes("what time") || lower.includes("current time")) {
    return `🕐 The current time is **${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}**`;
  }
  if (lower.includes("what date") || lower.includes("today's date") || lower.includes("what day")) {
    return `📅 Today is **${new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}**`;
  }

  // Who/What am I
  if (lower.includes("who are you") || lower.includes("what are you")) {
    return "I'm **Weather Now Assistant** 🤖 — your friendly AI helper! I can tell you about weather, answer general questions, and give smart suggestions. Ask me anything!";
  }
  if (lower.includes("your name")) {
    return "My name is **Weather Now Assistant** ☁️ I'm here to help you with weather and more!";
  }

  // Jokes
  if (lower.includes("joke") || lower.includes("funny")) {
    const jokes = [
      "Why did the weather report go to school? 📚 To improve its *fore-casting*! 😄",
      "What's a tornado's favorite game? 🌪️ *Twister*! 😂",
      "How do hurricanes see? 🌀 With one *eye*! 👁️",
      "What did one raindrop say to the other? 💧 Two's company, three's a *cloud*! ☁️",
    ];
    return jokes[Math.floor(Math.random() * jokes.length)];
  }

  // Advice / tips
  if (lower.includes("advice") || lower.includes("tip")) {
    return "Here are some daily tips:\n\n☀️ Stay hydrated throughout the day\n🏃 Take short breaks to stretch\n😊 Smile — it improves your mood!\n🌿 Spend time in nature when weather permits";
  }

  // Math
  const mathMatch = lower.match(/(?:what is|calculate|solve)\s+([\d\s+\-*/().]+)/);
  if (mathMatch) {
    try {
      const result = Function(`"use strict"; return (${mathMatch[1]})`)();
      return `🧮 The answer is **${result}**`;
    } catch {
      return "🤔 I couldn't solve that math expression. Can you rephrase it?";
    }
  }

  return null;
}

function isWeatherQuery(text: string): boolean {
  const weatherKeywords = [
    "weather", "temperature", "temp", "humidity", "wind", "rain", "snow", "forecast",
    "sunny", "cloudy", "storm", "hot", "cold", "warm", "cool",
    "मौसम", "तापमान", "बारिश", "धूप", "हवा", "नमी",
    "ಹವಾಮಾನ", "ತಾಪಮಾನ", "ಮಳೆ", "ಬಿಸಿಲು", "ಗಾಳಿ",
  ];
  const lower = text.toLowerCase();
  return weatherKeywords.some((kw) => lower.includes(kw));
}

export default function ChatBot({ voiceEnabled }: Props) {
  const { t, language } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([
    { id: "welcome", role: "bot", text: t("welcomeChat") },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { isListening, startListening, stopListening } = useSpeechRecognition();

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping]);

  const extractCity = (text: string): string => {
    const patterns = [
      /weather\s+(?:in|at|for)\s+(.+)/i,
      /how(?:'s| is)\s+(?:the\s+)?weather\s+(?:in|at)\s+(.+)/i,
      /(?:temperature|temp)\s+(?:in|at|of)\s+(.+)/i,
      /(.+?)\s+(?:ನಲ್ಲಿ|ಹವಾಮಾನ)/i,
      /(.+?)\s+(?:में|मौसम|का मौसम)/i,
    ];
    for (const p of patterns) {
      const m = text.match(p);
      if (m) return m[1].replace(/[?.!]+$/, "").trim();
    }
    return text.replace(/[?.!]+$/, "").trim();
  };

  const handleSend = async (text?: string) => {
    const msg = (text || input).trim();
    if (!msg) return;

    const pendingSpeech = prepareSpeech({ enabled: voiceEnabled, language });
    setInput("");

    const userMsg: Message = { id: Date.now().toString(), role: "user", text: msg };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    // Small delay for natural feel
    await new Promise((r) => setTimeout(r, 600));

    // Check if it's a general question first
    const generalAnswer = getGeneralAnswer(msg);
    if (generalAnswer && !isWeatherQuery(msg)) {
      const botMsg: Message = { id: (Date.now() + 1).toString(), role: "bot", text: generalAnswer };
      setMessages((prev) => [...prev, botMsg]);
      pendingSpeech?.speak(generalAnswer.replace(/\*\*/g, "").replace(/\n/g, ". "));
      setIsTyping(false);
      return;
    }

    // Weather query
    if (!getApiKey()) {
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "bot",
        text: `⚙️ ${t("setApiKeyFirst")}`,
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
      return;
    }

    try {
      const city = extractCity(msg);
      const weather = await fetchWeather(city);
      const suggestions = getSmartSuggestions(weather);

      const response = `**${weather.city}, ${weather.country}** — ${weather.description}\n\n🌡️ **${weather.temperature}°C** (${t("feelsLike")} ${weather.feelsLike}°C)\n💧 ${t("humidity")}: ${weather.humidity}%\n💨 ${t("wind")}: ${weather.windSpeed} km/h\n🌅 Sunrise: ${new Date(weather.sunrise * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}\n🌇 Sunset: ${new Date(weather.sunset * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}\n\n${suggestions[0]}`;

      const botMsg: Message = { id: (Date.now() + 1).toString(), role: "bot", text: response, weather };
      setMessages((prev) => [...prev, botMsg]);

      pendingSpeech?.speak(`${weather.city}: ${weather.temperature}°, ${weather.description}. ${suggestions[0]}`);
    } catch (err: any) {
      // If weather fetch fails, try general response as fallback
      const fallback = `I couldn't find weather info for that. 🤔\n\nBut feel free to ask me:\n• Weather in any city (e.g., "weather in Tokyo")\n• General questions\n• Time, date, jokes, and more!\n\n*Error: ${err.message}*`;
      const botMsg: Message = { id: (Date.now() + 1).toString(), role: "bot", text: fallback };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleVoice = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening((text) => {
        setInput(text);
        handleSend(text);
      });
    }
  };

  return (
    <div className="glass-card flex flex-col h-[500px] animate-slide-up">
      <div className="flex items-center gap-2 p-4 border-b border-border">
        <Bot size={20} className="text-primary" />
        <h3 className="font-semibold text-foreground">{t("weatherAssistant")}</h3>
        <span className="ml-auto text-xs text-muted-foreground bg-secondary/50 px-2 py-1 rounded-full">AI</span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
            {msg.role === "bot" && (
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <Bot size={16} className="text-primary" />
              </div>
            )}
            <div
              className={`max-w-[80%] rounded-xl px-4 py-3 text-sm ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary/60 text-foreground"
              }`}
            >
              {msg.text.split("\n").map((line, i) => (
                <p key={i} className={i > 0 ? "mt-1" : ""}>
                  {line.split(/(\*\*.*?\*\*)/).map((part, j) =>
                    part.startsWith("**") && part.endsWith("**") ? (
                      <strong key={j}>{part.slice(2, -2)}</strong>
                    ) : part.startsWith("*") && part.endsWith("*") ? (
                      <em key={j}>{part.slice(1, -1)}</em>
                    ) : (
                      <span key={j}>{part}</span>
                    )
                  )}
                </p>
              ))}
              {msg.weather && (
                <div className="mt-2">
                  <WeatherIcon condition={msg.weather.condition} size={24} className="text-primary" />
                </div>
              )}
            </div>
            {msg.role === "user" && (
              <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
                <User size={16} className="text-accent" />
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <Bot size={16} className="text-primary" />
            </div>
            <div className="bg-secondary/60 rounded-xl px-4 py-3 flex gap-1">
              <span className="w-2 h-2 rounded-full bg-muted-foreground animate-typing-dot-1" />
              <span className="w-2 h-2 rounded-full bg-muted-foreground animate-typing-dot-2" />
              <span className="w-2 h-2 rounded-full bg-muted-foreground animate-typing-dot-3" />
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-border">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("askWeather")}
            className="glass-input flex-1 text-foreground placeholder:text-muted-foreground"
          />
          {voiceEnabled && (
            <button
              type="button"
              onClick={handleVoice}
              className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
                isListening
                  ? "bg-destructive text-destructive-foreground animate-pulse"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {isListening ? <MicOff size={16} /> : <Mic size={16} />}
            </button>
          )}
          <button
            type="submit"
            disabled={!input.trim()}
            className="w-10 h-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center transition-all hover:opacity-90 disabled:opacity-50"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
