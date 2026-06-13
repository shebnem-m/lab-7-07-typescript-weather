"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getWeather = getWeather;
exports.getCurrentTemperature = getCurrentTemperature;
exports.getHourlyForecast = getHourlyForecast;
exports.searchCity = searchCity;
exports.getWeatherByCity = getWeatherByCity;
const api_1 = require("./api");
class WeatherCache {
    constructor(ttlMinutes = 5) {
        this.cache = new Map();
        this.ttl = ttlMinutes * 60 * 1000;
    }
    get(key) {
        const entry = this.cache.get(key);
        if (!entry)
            return null;
        if (Date.now() > entry.expiry) {
            this.cache.delete(key);
            return null;
        }
        return entry.data;
    }
    set(key, data) {
        this.cache.set(key, {
            data: data,
            expiry: Date.now() + this.ttl
        });
    }
    clear() {
        this.cache.clear();
    }
}
const weatherCache = new WeatherCache(5);
// ==========================================
// CORE FUNCTIONS (UPDATED WITH CACHE)
// ==========================================
async function getWeather(coords) {
    const cacheKey = `${coords.latitude},${coords.longitude}`;
    const cachedData = weatherCache.get(cacheKey);
    if (cachedData) {
        return { success: true, data: cachedData };
    }
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&current_weather=true&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m`;
    const result = await (0, api_1.fetchJson)(url);
    // API uğurlu olarsa, nəticəni keşə yazırıq
    if (result.success) {
        weatherCache.set(cacheKey, result.data);
    }
    return result;
}
async function getCurrentTemperature(coords) {
    const result = await getWeather(coords);
    if (result.success) {
        return result.data.current_weather.temperature;
    }
    return null;
}
async function getHourlyForecast(coords, hours) {
    const result = await getWeather(coords);
    if (!result.success) {
        return [];
    }
    const hourlyData = result.data.hourly;
    const forecasts = [];
    for (let i = 0; i < hours; i++) {
        if (!hourlyData.time[i])
            break;
        forecasts.push({
            time: hourlyData.time[i],
            temperature: hourlyData.temperature_2m[i],
            humidity: hourlyData.relative_humidity_2m[i],
            windSpeed: hourlyData.wind_speed_10m[i]
        });
    }
    return forecasts;
}
// ==========================================
// BONUS 3: GEOCODING FUNCTIONS
// ==========================================
async function searchCity(name) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}`;
    const result = await (0, api_1.fetchJson)(url);
    if (result.success && result.data.results) {
        return result.data.results;
    }
    return [];
}
async function getWeatherByCity(cityName) {
    const citiesFound = await searchCity(cityName);
    if (citiesFound.length === 0) {
        return { success: false, error: `City '${cityName}' not found.` };
    }
    const firstCity = citiesFound[0];
    const coords = {
        latitude: firstCity.latitude,
        longitude: firstCity.longitude
    };
    return await getWeather(coords);
}
