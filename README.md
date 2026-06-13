# Weather Forecast CLI Application

A TypeScript-based command-line application that fetches real-time weather data from the Open-Meteo API, featuring in-memory caching, temperature unit conversion, and geocoding.

## How to Run the Project

Follow these steps to set up and run the application locally:

1. **Install Dependencies:**
   Make sure you have Node.js installed, then run:
   ```bash
   npm install
   ```
2. **Compile TypeScript to JavaScript:**
Use the TypeScript compiler to build the project into the dist folder:
```bash
 npx tsc
 ```
3. **Run the Application:**
Execute the compiled JavaScript file using Node.js:
```bash
node dist/index.js
```


**Sample Output:**
```text
--- Fetching Weather (Celsius vs Fahrenheit) ---
City: BERLIN
Condition: ☁️ Overcast
Temperature: 19.5°C
Wind Speed: 20 km/h
----------------------------------------
City: NEW YORK
Condition: ☁️ Overcast
Temperature: 68.2°F
Wind Speed: 9.7 km/h
----------------------------------------

--- Testing Bonus 3: Geocoding (Search by Name) ---
📍 BAKU (Found via Geocoding): 27.9°C, ☀️

--- Comparing Cities ---
=== Weather Comparison ===
BERLIN: 19.5°C
PARIS: 19.8°C
Result: PARIS is warmer.
==========================
```
