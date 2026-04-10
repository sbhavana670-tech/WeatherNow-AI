export interface WeatherData {
  city: string;
  country: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  conditionIcon: string;
  description: string;
  pressure: number;
  visibility: number;
  sunrise: number;
  sunset: number;
  dt: number;
  timezone: number;
  lat: number;
  lon: number;
}

export interface ForecastItem {
  dt: number;
  temp: number;
  condition: string;
  icon: string;
  description: string;
  humidity: number;
  windSpeed: number;
}

export interface ForecastData {
  city: string;
  hourly: ForecastItem[];
}

const API_KEY_STORAGE = "weathernow_api_key";

export function getApiKey(): string {
  return localStorage.getItem(API_KEY_STORAGE) || "";
}

export function setApiKey(key: string) {
  localStorage.setItem(API_KEY_STORAGE, key);
}

export async function fetchWeather(city: string): Promise<WeatherData> {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("Please set your OpenWeather API key in Settings.");

  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`
  );

  if (!res.ok) {
    if (res.status === 404) throw new Error(`City "${city}" not found. Please try another city.`);
    if (res.status === 401) throw new Error("Invalid API key. Please check your Settings.");
    throw new Error("Failed to fetch weather data.");
  }

  const data = await res.json();
  return {
    city: data.name,
    country: data.sys.country,
    temperature: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    humidity: data.main.humidity,
    windSpeed: Math.round(data.wind.speed * 3.6), // m/s to km/h
    condition: data.weather[0].main,
    conditionIcon: data.weather[0].icon,
    description: data.weather[0].description,
    pressure: data.main.pressure,
    visibility: Math.round(data.visibility / 1000),
    sunrise: data.sys.sunrise,
    sunset: data.sys.sunset,
    dt: data.dt,
    timezone: data.timezone,
    lat: data.coord.lat,
    lon: data.coord.lon,
  };
}

export async function fetchForecast(city: string): Promise<ForecastData> {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("Please set your OpenWeather API key in Settings.");

  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`
  );

  if (!res.ok) throw new Error("Failed to fetch forecast data.");

  const data = await res.json();
  const hourly: ForecastItem[] = data.list.slice(0, 8).map((item: any) => ({
    dt: item.dt,
    temp: Math.round(item.main.temp),
    condition: item.weather[0].main,
    icon: item.weather[0].icon,
    description: item.weather[0].description,
    humidity: item.main.humidity,
    windSpeed: Math.round(item.wind.speed * 3.6),
  }));

  return { city: data.city.name, hourly };
}

export function getWeatherGradientClass(condition: string): string {
  const c = condition.toLowerCase();
  if (c.includes("rain") || c.includes("drizzle")) return "weather-gradient-rainy";
  if (c.includes("cloud")) return "weather-gradient-cloudy";
  if (c.includes("clear") || c.includes("sun")) return "weather-gradient-sunny";
  return "";
}

export function getSmartSuggestions(weather: WeatherData): string[] {
  const suggestions: string[] = [];
  const c = weather.condition.toLowerCase();

  if (c.includes("rain") || c.includes("drizzle")) {
    suggestions.push("🌂 Carry an umbrella today");
    suggestions.push("🏠 Great day for indoor activities");
  } else if (c.includes("clear")) {
    suggestions.push("☀️ Perfect day for outdoor activities");
    suggestions.push("🧴 Don't forget sunscreen");
    if (weather.temperature > 30) suggestions.push("💧 Stay hydrated!");
  } else if (c.includes("cloud")) {
    suggestions.push("🚶 Good weather for a walk");
  } else if (c.includes("snow")) {
    suggestions.push("🧣 Bundle up warm!");
    suggestions.push("⚠️ Roads may be slippery");
  } else if (c.includes("thunder") || c.includes("storm")) {
    suggestions.push("⚡ Stay indoors if possible");
    suggestions.push("🔌 Unplug electronics");
  }

  if (weather.windSpeed > 30) suggestions.push("💨 High winds — secure loose items");
  if (weather.humidity > 80) suggestions.push("💦 High humidity — stay cool");
  if (weather.temperature < 5) suggestions.push("🥶 Freezing temperatures — dress warmly");
  if (weather.temperature > 25 && weather.temperature <= 30) suggestions.push("🌤️ Good day for travel");

  return suggestions.length > 0 ? suggestions : ["✅ Weather looks good — enjoy your day!"];
}

// Recent searches
const RECENT_KEY = "weathernow_recent";

export function getRecentSearches(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
  } catch {
    return [];
  }
}

export function addRecentSearch(city: string) {
  const recent = getRecentSearches().filter((c) => c.toLowerCase() !== city.toLowerCase());
  recent.unshift(city);
  localStorage.setItem(RECENT_KEY, JSON.stringify(recent.slice(0, 8)));
}

export function getLastCity(): string {
  return localStorage.getItem("weathernow_last_city") || "";
}

export function setLastCity(city: string) {
  localStorage.setItem("weathernow_last_city", city);
}
