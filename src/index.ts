import { Coordinates, TemperatureUnit } from "./types";
import { getWeather, getWeatherByCity } from "./weather";

// 1. Define some city coordinates
const cities = {
    berlin: { latitude: 52.52, longitude: 13.41 },
    paris: { latitude: 48.85, longitude: 2.35 },
    london: { latitude: 51.51, longitude: -0.13 },
    newyork: { latitude: 40.71, longitude: -74.01 }
};

// ==========================================
// BONUS 2: TEMPERATURE CONVERSION
// ==========================================

function convertTemperature(temp: number, to: TemperatureUnit): number {
    if (to === "fahrenheit") {
        return (temp * 1.8) + 32;
    }
    return temp; 
}

function formatTemperature(temp: number, unit: TemperatureUnit): string {
    const converted = convertTemperature(temp, unit);
    const unitSymbol = unit === "celsius" ? "°C" : "°F";
    return `${converted.toFixed(1)}${unitSymbol}`;
}

// ==========================================
// ITERATION 4 & DISPLAY FUNCTIONS
// ==========================================

type WeatherCondition = "clear" | "cloudy" | "fog" | "rain" | "snow" | "storm";

function getWeatherCondition(code: number): WeatherCondition {
  if (code === 0) return "clear";
  if ([1, 2, 3].includes(code)) return "cloudy";
  if ([45, 48].includes(code)) return "fog";
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return "rain";
  if ([71, 73, 75].includes(code)) return "snow";
  if (code === 95) return "storm";
  return "clear";
}

function getWeatherDescription(code: number): string {
  switch (code) {
    case 0: return "Clear sky";
    case 1: return "Mainly clear";
    case 2: return "Partly cloudy";
    case 3: return "Overcast";
    case 45:
    case 48: return "Fog";
    case 51:
    case 53:
    case 55: return "Drizzle";
    case 61:
    case 63:
    case 65: return "Rain";
    case 71:
    case 73:
    case 75: return "Snow";
    case 80:
    case 81:
    case 82: return "Rain showers";
    case 95: return "Thunderstorm";
    default: return "Unknown weather condition";
  }
}

function getWeatherEmoji(code: number): string {
  const condition = getWeatherCondition(code);
  switch (condition) {
    case "clear": return "☀️";
    case "cloudy": return "☁️";
    case "fog": return "🌫️";
    case "rain": return "🌧️";
    case "snow": return "❄️";
    case "storm": return "⛈️";
    default: return "❓";
  }
}

async function displayWeather(cityName: string, coords: Coordinates, unit: TemperatureUnit = "celsius"): Promise<void> {
    const result = await getWeather(coords);

    if (result.success) {
        const weather = result.data.current_weather;
        const emoji = getWeatherEmoji(weather.weathercode);
        const desc = getWeatherDescription(weather.weathercode);
        const tempFormatted = formatTemperature(weather.temperature, unit);

        console.log(`City: ${cityName.toUpperCase()}`);
        console.log(`Condition: ${emoji} ${desc}`);
        console.log(`Temperature: ${tempFormatted}`);
        console.log(`Wind Speed: ${weather.windspeed} km/h`);
        console.log("----------------------------------------");
    } else {
        console.error(`Error displaying weather for ${cityName}: ${result.error}`);
    }
}

async function compareWeather(cityA: string, cityB: string): Promise<void> {
    const coordsA = cities[cityA.toLowerCase() as keyof typeof cities];
    const coordsB = cities[cityB.toLowerCase() as keyof typeof cities];

    if (!coordsA || !coordsB) {
        console.log("One or both cities not found in the configuration.");
        return;
    }

    const resA = await getWeather(coordsA);
    const resB = await getWeather(coordsB);

    if (resA.success && resB.success) {
        const tempA = resA.data.current_weather.temperature;
        const tempB = resB.data.current_weather.temperature;

        console.log(`=== Weather Comparison ===`);
        console.log(`${cityA.toUpperCase()}: ${formatTemperature(tempA, "celsius")}`);
        console.log(`${cityB.toUpperCase()}: ${formatTemperature(tempB, "celsius")}`);
        
        if (tempA > tempB) {
            console.log(`Result: ${cityA.toUpperCase()} is warmer.`);
        } else if (tempB > tempA) {
            console.log(`Result: ${cityB.toUpperCase()} is warmer.`);
        } else {
            console.log(`Result: Both cities have the same temperature.`);
        }
        console.log("==========================");
    } else {
        console.error("Failed to compare weather due to an API error.");
    }
}

// ==========================================
// 4. RUN THE APPLICATION (WITH BONUS TESTS)
// ==========================================
async function main() {
    console.log("--- Fetching Weather (Celsius vs Fahrenheit) ---");
    // Selsi ilə göstər
    await displayWeather("Berlin", cities.berlin, "celsius");
    // Fahrenheit ilə göstər
    await displayWeather("New York", cities.newyork, "fahrenheit");

    console.log("\n--- Testing Bonus 3: Geocoding (Search by Name) ---");
    // Koordinatı yox, birbaşa adı ilə "Baku" axtarırıq
    const bakuResult = await getWeatherByCity("Baku");
    if (bakuResult.success) {
        const weather = bakuResult.data.current_weather;
        console.log(`📍 BAKU (Found via Geocoding): ${weather.temperature}°C, ${getWeatherEmoji(weather.weathercode)}`);
    } else {
        console.log(`Baku Error: ${bakuResult.error}`);
    }

    console.log("\n--- Comparing Cities ---");
    await compareWeather("Berlin", "Paris");
}

main();