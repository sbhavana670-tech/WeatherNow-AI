import { Cloud, CloudDrizzle, CloudLightning, CloudRain, CloudSnow, Sun, CloudSun, Wind, Droplets } from "lucide-react";

interface Props {
  condition: string;
  size?: number;
  className?: string;
}

export default function WeatherIcon({ condition, size = 48, className = "" }: Props) {
  const c = condition.toLowerCase();
  const props = { size, className: `${className}` };

  if (c.includes("thunder") || c.includes("storm")) return <CloudLightning {...props} />;
  if (c.includes("drizzle")) return <CloudDrizzle {...props} />;
  if (c.includes("rain")) return <CloudRain {...props} />;
  if (c.includes("snow")) return <CloudSnow {...props} />;
  if (c.includes("clear")) return <Sun {...props} />;
  if (c.includes("few clouds") || c.includes("scattered")) return <CloudSun {...props} />;
  if (c.includes("cloud")) return <Cloud {...props} />;
  if (c.includes("mist") || c.includes("fog") || c.includes("haze")) return <Wind {...props} />;
  return <Droplets {...props} />;
}
