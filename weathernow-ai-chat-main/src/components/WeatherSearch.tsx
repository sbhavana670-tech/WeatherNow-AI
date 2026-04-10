import { useState } from "react";
import { Search, Mic, MicOff, MapPin } from "lucide-react";
import { useSpeechRecognition } from "@/hooks/use-speech";
import { getRecentSearches } from "@/lib/weather-api";

interface Props {
  onSearch: (city: string) => void;
  isLoading: boolean;
  voiceEnabled: boolean;
}

export default function WeatherSearch({ onSearch, isLoading, voiceEnabled }: Props) {
  const [query, setQuery] = useState("");
  const [showRecent, setShowRecent] = useState(false);
  const { isListening, startListening, stopListening } = useSpeechRecognition();
  const recent = getRecentSearches();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setShowRecent(false);
    }
  };

  const handleVoice = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening((text) => {
        // Extract city from speech like "What's the weather in Bangalore?"
        const match = text.match(/(?:weather\s+(?:in|at|for)\s+)(.+)/i);
        const city = match ? match[1] : text;
        setQuery(city);
        onSearch(city.trim());
      });
    }
  };

  return (
    <div className="relative w-full max-w-xl mx-auto">
      <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowRecent(true)}
            onBlur={() => setTimeout(() => setShowRecent(false), 200)}
            placeholder="Search any city..."
            className="glass-input w-full pl-10 pr-4 text-foreground placeholder:text-muted-foreground"
            disabled={isLoading}
          />
        </div>

        {voiceEnabled && (
          <button
            type="button"
            onClick={handleVoice}
            className={`flex items-center justify-center w-11 h-11 rounded-lg transition-all duration-200 ${
              isListening
                ? "bg-destructive text-destructive-foreground animate-pulse"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
        )}

        <button
          type="submit"
          disabled={isLoading || !query.trim()}
          className="flex items-center justify-center h-11 px-5 rounded-lg bg-primary text-primary-foreground font-medium text-sm transition-all hover:opacity-90 disabled:opacity-50"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
          ) : (
            "Search"
          )}
        </button>
      </form>

      {showRecent && recent.length > 0 && (
        <div className="absolute top-full mt-2 w-full glass-card p-2 z-50 animate-slide-up">
          <p className="text-xs text-muted-foreground px-3 py-1">Recent searches</p>
          {recent.map((city) => (
            <button
              key={city}
              onMouseDown={() => {
                setQuery(city);
                onSearch(city);
              }}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-foreground rounded-md hover:bg-secondary/50 transition-colors"
            >
              <MapPin size={14} className="text-muted-foreground" />
              {city}
            </button>
          ))}
        </div>
      )}

      {isListening && (
        <div className="mt-3 text-center text-sm text-primary animate-pulse">
          🎤 Listening... Speak a city name
        </div>
      )}
    </div>
  );
}
