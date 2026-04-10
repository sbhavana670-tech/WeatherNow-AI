import { useState } from "react";
import { Search, MapPin } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { fetchWeather, getApiKey, type WeatherData } from "@/lib/weather-api";

export default function CityMap() {
  const { t } = useLanguage();
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchCity = async () => {
    if (!city.trim()) return;
    if (!getApiKey()) {
      setError(t("setApiKeyFirst"));
      return;
    }
    setLoading(true);
    setError("");
    try {
      const apiKey = getApiKey();
      const geoRes = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${apiKey}`
      );
      const geoData = await geoRes.json();
      if (!geoData.length) {
        setError(t("cityNotFound"));
        setLoading(false);
        return;
      }
      setCoords({ lat: geoData[0].lat, lng: geoData[0].lon });
      const w = await fetchWeather(city);
      setWeather(w);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const mapUrl = coords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${coords.lng - 0.5},${coords.lat - 0.3},${coords.lng + 0.5},${coords.lat + 0.3}&layer=mapnik&marker=${coords.lat},${coords.lng}`
    : `https://www.openstreetmap.org/export/embed.html?bbox=68.0,6.5,97.5,35.5&layer=mapnik`;

  return (
    <div className="glass-card overflow-hidden animate-slide-up">
      <div className="p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            searchCity();
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={t("mapPlaceholder")}
              className="glass-input w-full pl-9 text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "..." : t("search")}
          </button>
        </form>
        {error && <p className="text-destructive text-sm mt-2">{error}</p>}
      </div>

      {/* Weather info card */}
      {weather && coords && (
        <div className="px-4 pb-3">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/40">
            <MapPin size={20} className="text-primary" />
            <div className="flex-1 text-sm">
              <p className="font-semibold text-foreground">{weather.city}, {weather.country}</p>
              <p className="text-muted-foreground">
                🌡️ {weather.temperature}°C • {weather.description} • 💧 {t("humidity")}: {weather.humidity}% • 💨 {t("wind")}: {weather.windSpeed} km/h
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="h-80 relative">
        <iframe
          key={mapUrl}
          src={mapUrl}
          className="w-full h-full border-0"
          style={{ zIndex: 1 }}
          loading="lazy"
          title="City Map"
        />
      </div>
    </div>
  );
}
