import { useState } from "react";
import { Settings, Volume2, VolumeX, Key, X, Globe } from "lucide-react";
import { getApiKey, setApiKey } from "@/lib/weather-api";
import { useLanguage } from "@/contexts/LanguageContext";
import { languageNames, type Language } from "@/lib/translations";

interface Props {
  voiceEnabled: boolean;
  onVoiceToggle: (v: boolean) => void;
  open: boolean;
  onClose: () => void;
}

export default function SettingsPanel({ voiceEnabled, onVoiceToggle, open, onClose }: Props) {
  const [key, setKey] = useState(getApiKey());
  const [saved, setSaved] = useState(false);
  const { t, language, setLanguage } = useLanguage();

  const handleSave = () => {
    setApiKey(key);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={onClose}>
      <div className="glass-card w-full max-w-md p-6 mx-4 animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Settings size={20} className="text-primary" />
            <h2 className="text-lg font-semibold text-foreground">{t("settings")}</h2>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6">
          {/* API Key */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
              <Key size={16} className="text-primary" />
              {t("apiKey")}
            </label>
            <input
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="Enter your API key..."
              className="glass-input w-full text-foreground placeholder:text-muted-foreground"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Get a free key at{" "}
              <a href="https://openweathermap.org/api" target="_blank" rel="noreferrer" className="text-primary hover:underline">
                openweathermap.org
              </a>
            </p>
            <button
              onClick={handleSave}
              className="mt-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium transition-all hover:opacity-90"
            >
              {saved ? `✓ ${t("saved")}` : t("saveKey")}
            </button>
          </div>

          {/* Language */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
              <Globe size={16} className="text-primary" />
              {t("language")}
            </label>
            <div className="flex rounded-lg overflow-hidden border border-border">
              {(Object.entries(languageNames) as [Language, string][]).map(([code, name]) => (
                <button
                  key={code}
                  onClick={() => setLanguage(code)}
                  className={`flex-1 px-3 py-2 text-sm font-medium transition-all ${
                    language === code
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary/40 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {/* Voice toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {voiceEnabled ? <Volume2 size={16} className="text-primary" /> : <VolumeX size={16} className="text-muted-foreground" />}
              <span className="text-sm font-medium text-foreground">{t("voiceAssistant")}</span>
            </div>
            <button
              onClick={() => onVoiceToggle(!voiceEnabled)}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                voiceEnabled ? "bg-primary" : "bg-secondary"
              }`}
            >
              <span
                className={`absolute top-1 w-4 h-4 rounded-full bg-foreground transition-transform ${
                  voiceEnabled ? "left-7" : "left-1"
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
