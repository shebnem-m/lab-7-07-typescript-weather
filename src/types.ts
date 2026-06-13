
export interface CurrentWeather {
  temperature: number;
  windspeed: number;
  winddirection: number;
  weathercode: number;
  time: string;
}

export interface HourlyData {
  time: string[];
  temperature_2m: number[];
  relative_humidity_2m: number[];
  wind_speed_10m: number[];
}

export interface WeatherResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current_weather: CurrentWeather;
  hourly: HourlyData;
}


export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type ApiResult<T> = 
  | { success: true; data: T } 
  | { success: false; error: string };

// Bonus 2: Temperature Units Type
export type TemperatureUnit = "celsius" | "fahrenheit";

// Bonus 3: Geocoding Interface
export interface GeocodingResult {
    name: string;
    latitude: number;
    longitude: number;
    country: string;
}