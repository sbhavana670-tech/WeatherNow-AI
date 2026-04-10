import type { WeatherData } from "@/lib/weather-api";
import WeatherIcon from "./WeatherIcon";
import { Droplets, Wind, Eye, Gauge, Sunrise, Sunset, MapPin, Clock, Globe } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface Props {
  weather: WeatherData;
}

function formatTime(unix: number, timezoneOffset?: number): string {
  const date = new Date((unix + (timezoneOffset || 0)) * 1000);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getLocalTime(timezoneOffset: number): string {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const local = new Date(utc + timezoneOffset * 1000);
  return local.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function getTimezoneLabel(offset: number): string {
  const hours = Math.floor(Math.abs(offset) / 3600);
  const mins = Math.floor((Math.abs(offset) % 3600) / 60);
  const sign = offset >= 0 ? "+" : "-";
  return `UTC${sign}${hours}${mins > 0 ? `:${mins.toString().padStart(2, "0")}` : ""}`;
}

export default function WeatherCard({ weather }: Props) {
  const { t } = useLanguage();

  return (
    <div className="glass-card p-6 md:p-8 animate-slide-up">
      {/* Main info */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
        <div className="flex flex-col items-center md:items-start">
          <div className="flex items-center gap-2">
            <MapPin size={16} className="text-primary" />
            <p className="text-sm text-muted-foreground font-medium">
              {weather.city}, {weather.country}
            </p>
          </div>
          <div className="flex items-center gap-4 mt-2">
            <span className="text-6xl md:text-7xl font-light text-foreground">
              {weather.temperature}°
            </span>
            <WeatherIcon condition={weather.condition} size={56} className="text-primary animate-float" />
          </div>
          <p className="text-lg capitalize text-secondary-foreground mt-1">{weather.description}</p>
          <p className="text-sm text-muted-foreground">{t("feelsLike")} {weather.feelsLike}°C</p>
        </div>

        {/* Local city info */}
        {weather.timezone !== undefined && (
          <div className="md:ml-auto flex flex-col items-center md:items-end gap-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock size={14} />
              <span>Local time: <strong className="text-foreground">{getLocalTime(weather.timezone)}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Globe size={14} />
              <span>{getTimezoneLabel(weather.timezone)}</span>
            </div>
            {weather.lat !== undefined && weather.lon !== undefined && (
              <p className="text-xs text-muted-foreground mt-1">
                📍 {weather.lat.toFixed(2)}°N, {weather.lon.toFixed(2)}°E
              </p>
            )}
          </div>
        )}
      </div>

      {/* Detail grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-6">
        <DetailItem icon={<Droplets size={18} />} label={t("humidity")} value={`${weather.humidity}%`} />
        <DetailItem icon={<Wind size={18} />} label={t("wind")} value={`${weather.windSpeed} km/h`} />
        <DetailItem icon={<Gauge size={18} />} label={t("pressure")} value={`${weather.pressure} hPa`} />
        <DetailItem icon={<Eye size={18} />} label={t("visibility")} value={`${weather.visibility} km`} />
        <DetailItem icon={<Sunrise size={18} />} label={t("sunrise")} value={formatTime(weather.sunrise)} />
        <DetailItem icon={<Sunset size={18} />} label={t("sunset")} value={formatTime(weather.sunset)} />
      </div>
    </div>
  );
}

function DetailItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-secondary/40 p-3">
      <span className="text-primary">{icon}</span>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-semibold text-foreground">{value}</p>
      </div>
    </div>
  );
}
