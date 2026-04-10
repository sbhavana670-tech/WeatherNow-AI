import { useState, useEffect, useCallback } from "react";
import { Settings, CloudSun, MessageCircle, BarChart3, MapPin, LogOut } from "lucide-react";
import WeatherSearch from "@/components/WeatherSearch";
import WeatherCard from "@/components/WeatherCard";
import WeatherChart from "@/components/WeatherChart";
import SmartSuggestions from "@/components/SmartSuggestions";
import ChatBot from "@/components/ChatBot";
import SettingsPanel from "@/components/SettingsPanel";
import AnimatedAssistant from "@/components/AnimatedAssistant";
import LanguageSelector from "@/components/LanguageSelector";
import CityMap from "@/components/CityMap";
import { useLanguage } from "@/contexts/LanguageContext";
import { getCurrentUser, logoutUser, type UserData } from "@/lib/auth-store";
import { useNavigate } from "react-router-dom";
import {
  fetchWeather,
  fetchForecast,
  addRecentSearch,
  setLastCity,
  getLastCity,
  getApiKey,
  type WeatherData,
  type ForecastData,
} from "@/lib/weather-api";

type Tab = "dashboard" | "chat" | "map";

export default function Index() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [user, setUser] = useState<UserData | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("dashboard");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      navigate("/register");
      return;
    }
    setUser(currentUser);
  }, [navigate]);

  const searchCity = useCallback(async (city: string) => {
    if (!getApiKey()) {
      setSettingsOpen(true);
      setError(t("setApiKeyFirst"));
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [w, f] = await Promise.all([fetchWeather(city), fetchForecast(city)]);
      setWeather(w);
      setForecast(f);
      addRecentSearch(w.city);
      setLastCity(w.city);
    } catch (err: any) {
      setError(err.message);
      setWeather(null);
      setForecast(null);
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    const last = getLastCity();
    if (last && getApiKey()) searchCity(last);
  }, [searchCity]);

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  if (!user) return null;

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <CloudSun size={32} className="text-primary animate-float" />
            <div>
              <h1 className="text-2xl font-bold text-gradient">{t("appName")}</h1>
              <p className="text-xs text-muted-foreground">{t("tagline")}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSelector />
            <button
              onClick={() => setSettingsOpen(true)}
              className="w-10 h-10 rounded-lg bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            >
              <Settings size={18} />
            </button>
            <button
              onClick={handleLogout}
              className="w-10 h-10 rounded-lg bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              title={t("logout")}
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>

        {/* Assistant greeting */}
        <AnimatedAssistant
          gender={user.gender}
          message={`${t("hiThere")}, ${user.name}! ${t("imYourAssistant")}`}
        />

        {/* Search */}
        <WeatherSearch onSearch={searchCity} isLoading={loading} voiceEnabled={voiceEnabled} />

        {/* Tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setTab("dashboard")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === "dashboard"
                ? "bg-primary text-primary-foreground"
                : "bg-secondary/40 text-muted-foreground hover:text-foreground"
            }`}
          >
            <BarChart3 size={16} />
            {t("dashboard")}
          </button>
          <button
            onClick={() => setTab("chat")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === "chat"
                ? "bg-primary text-primary-foreground"
                : "bg-secondary/40 text-muted-foreground hover:text-foreground"
            }`}
          >
            <MessageCircle size={16} />
            {t("chat")}
          </button>
          <button
            onClick={() => setTab("map")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === "map"
                ? "bg-primary text-primary-foreground"
                : "bg-secondary/40 text-muted-foreground hover:text-foreground"
            }`}
          >
            <MapPin size={16} />
            {t("map")}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="glass-card p-4 border-destructive/50 text-destructive text-sm animate-slide-up">
            {error}
          </div>
        )}

        {/* Content */}
        {tab === "dashboard" && (
          <div className="space-y-6">
            {weather && <WeatherCard weather={weather} />}
            {forecast && <WeatherChart forecast={forecast} />}
            {weather && <SmartSuggestions weather={weather} />}
            {!weather && !loading && !error && (
              <div className="glass-card p-12 text-center">
                <CloudSun size={64} className="mx-auto text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground">{t("enterCity")}</p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  {!getApiKey() && t("setApiKey")}
                </p>
              </div>
            )}
          </div>
        )}
        {tab === "chat" && <ChatBot voiceEnabled={voiceEnabled} gender={user.gender} />}
        {tab === "map" && <CityMap />}
      </div>

      <SettingsPanel
        voiceEnabled={voiceEnabled}
        onVoiceToggle={setVoiceEnabled}
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
