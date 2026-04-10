import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { ForecastData } from "@/lib/weather-api";

interface Props {
  forecast: ForecastData;
}

export default function WeatherChart({ forecast }: Props) {
  const data = forecast.hourly.map((item) => ({
    time: new Date(item.dt * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    temp: item.temp,
    humidity: item.humidity,
    wind: item.windSpeed,
  }));

  return (
    <div className="glass-card p-6 animate-slide-up">
      <h3 className="text-lg font-semibold text-foreground mb-4">Temperature Forecast</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(190, 80%, 50%)" stopOpacity={0.4} />
                <stop offset="95%" stopColor="hsl(190, 80%, 50%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 20%, 22%)" />
            <XAxis dataKey="time" stroke="hsl(215, 15%, 55%)" fontSize={12} />
            <YAxis stroke="hsl(215, 15%, 55%)" fontSize={12} unit="°" />
            <Tooltip
              contentStyle={{
                background: "hsl(215, 25%, 14%)",
                border: "1px solid hsl(215, 20%, 22%)",
                borderRadius: "8px",
                color: "hsl(210, 40%, 96%)",
              }}
            />
            <Area
              type="monotone"
              dataKey="temp"
              stroke="hsl(190, 80%, 50%)"
              fill="url(#tempGrad)"
              strokeWidth={2}
              name="Temp (°C)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
