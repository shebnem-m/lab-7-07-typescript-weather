import { Coordinates, WeatherResponse, GeocodingResult } from "./types";
import { fetchJson, ApiResult } from "./api";

export interface HourlyForecast {
  time: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
}

// ==========================================
// BONUS 1: CACHING SYSTEM (IN-MEMORY CACHE)
// ==========================================
interface CacheEntry<T> {
    data: T;
    expiry: number;
}

class WeatherCache {
    private cache: Map<string, CacheEntry<WeatherResponse>> = new Map();
    private ttl: number; // milliseconds

    constructor(ttlMinutes: number = 5) {
        this.ttl = ttlMinutes * 60 * 1000; 
    }

    get(key: string): WeatherResponse | null {
        const entry = this.cache.get(key);
        if (!entry) return null;


        if (Date.now() > entry.expiry) {
            this.cache.delete(key);
            return null;
        }
        return entry.data;
    }

    set(key: string, data: WeatherResponse): void {
        this.cache.set(key, {
            data: data,
            expiry: Date.now() + this.ttl
        });
    }

    clear(): void {
        this.cache.clear();
    }
}

const weatherCache = new WeatherCache(5);

// ==========================================
// CORE FUNCTIONS (UPDATED WITH CACHE)
// ==========================================

export async function getWeather(coords: Coordinates): Promise<ApiResult<WeatherResponse>> {
  const cacheKey = `${coords.latitude},${coords.longitude}`;
  const cachedData = weatherCache.get(cacheKey);

  if (cachedData) {
    return { success: true, data: cachedData };
  }

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&current_weather=true&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m`;
  const result = await fetchJson<WeatherResponse>(url);

  // API uğurlu olarsa, nəticəni keşə yazırıq
  if (result.success) {
      weatherCache.set(cacheKey, result.data);
  }

  return result;
}

export async function getCurrentTemperature(coords: Coordinates): Promise<number | null> {
  const result = await getWeather(coords);
  if (result.success) {
    return result.data.current_weather.temperature;
  }
  return null;
}

export async function getHourlyForecast(coords: Coordinates, hours: number): Promise<HourlyForecast[]> {
  const result = await getWeather(coords);
  if (!result.success) {
    return [];
  }

  const hourlyData = result.data.hourly;
  const forecasts: HourlyForecast[] = [];

  for (let i = 0; i < hours; i++) {
    if (!hourlyData.time[i]) break;

    forecasts.push({
      time: hourlyData.time[i]!,
      temperature: hourlyData.temperature_2m[i]!,
      humidity: hourlyData.relative_humidity_2m[i]!,
      windSpeed: hourlyData.wind_speed_10m[i]!
    });
  }

  return forecasts;
}

// ==========================================
// BONUS 3: GEOCODING FUNCTIONS
// ==========================================

export async function searchCity(name: string): Promise<GeocodingResult[]> {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}`;
    
    const result = await fetchJson<{ results?: GeocodingResult[] }>(url);
    
    if (result.success && result.data.results) {
        return result.data.results;
    }
    return [];
}

export async function getWeatherByCity(cityName: string): Promise<ApiResult<WeatherResponse>> {
    const citiesFound = await searchCity(cityName);
    
    if (citiesFound.length === 0) {
        return { success: false, error: `City '${cityName}' not found.` };
    }
    
    const firstCity = citiesFound[0]!;
    const coords: Coordinates = {
        latitude: firstCity.latitude,
        longitude: firstCity.longitude
    };
    
    return await getWeather(coords);
}
