import { getSmartSuggestions } from "@/lib/weather-api";
import type { WeatherData } from "@/lib/weather-api";
import { Lightbulb } from "lucide-react";

interface Props {
  weather: WeatherData;
}

export default function SmartSuggestions({ weather }: Props) {
  const suggestions = getSmartSuggestions(weather);

  return (
    <div className="glass-card p-6 animate-slide-up">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb size={18} className="text-accent" />
        <h3 className="text-lg font-semibold text-foreground">Smart Suggestions</h3>
      </div>
      <div className="space-y-2">
        {suggestions.map((s, i) => (
          <div key={i} className="rounded-lg bg-secondary/40 px-4 py-3 text-sm text-secondary-foreground">
            {s}
          </div>
        ))}
      </div>
    </div>
  );
}
