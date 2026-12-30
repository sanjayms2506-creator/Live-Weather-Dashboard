const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const status = document.getElementById("status");
const currentWeather = document.getElementById("currentWeather");
const forecast = document.getElementById("forecast");

const weatherCodes = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Rime Fog",
    51: "Light Drizzle",
    53: "Drizzle",
    55: "Heavy Drizzle",
    61: "Light Rain",
    63: "Rain",
    65: "Heavy Rain",
    71: "Light Snow",
    73: "Snow",
    75: "Heavy Snow",
    80: "Rain Showers",
    81: "Heavy Showers",
    82: "Violent Showers",
    95: "Thunderstorm",
    96: "Thunderstorm with Hail",
    99: "Heavy Thunderstorm"
};

// Find city coordinates
async function findCity(name) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Network problem. Please try again.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please check the name.");
    }

    return data.results[0];
}

// Get weather information
async function getWeather(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather data.");
    }

    return await response.json();
}

// Display current weather
function displayCurrent(city, data) {
    const current = data.current;
    const condition = weatherCodes[current.weather_code] || "Unknown";

    currentWeather.innerHTML = `
        <div class="weather-card">
            <h2>${city.name}, ${city.country}</h2>
            <p>Current Weather</p>

            <div class="temperature">
                ${Math.round(current.temperature_2m)}°C
            </div>

            <h3>${condition}</h3>

            <p>Feels Like: ${current.apparent_temperature}°C</p>
            <p>Humidity: ${current.relative_humidity_2m}%</p>
            <p>Wind Speed: ${current.wind_speed_10m} km/h</p>
        </div>
    `;
}

// Display five-day forecast
function displayForecast(data) {
    const daily = data.daily;

    let html = `<h2 class="forecast-title">5-Day Forecast</h2>`;
    html += `<div class="forecast-grid">`;

    for (let i = 0; i < daily.time.length; i++) {
        const date = new Date(daily.time[i] + "T00:00:00");

        const day = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const condition = weatherCodes[daily.weather_code[i]] || "Unknown";

        html += `
            <div class="forecast-card">
                <h4>${day}</h4>
                <p>${condition}</p>
                <p>↑ ${Math.round(daily.temperature_2m_max[i])}°C</p>
                <p>↓ ${Math.round(daily.temperature_2m_min[i])}°C</p>
            </div>
        `;
    }

    html += `</div>`;

    forecast.innerHTML = html;
}

// Search and display weather
async function searchWeather(name) {
    if (!name.trim()) {
        status.textContent = "Please enter a city name.";
        return;
    }

    searchBtn.disabled = true;
    status.textContent = "Loading weather...";
    currentWeather.innerHTML = "";
    forecast.innerHTML = "";

    try {
        const city = await findCity(name);
        const weather = await getWeather(city.latitude, city.longitude);

        displayCurrent(city, weather);
        displayForecast(weather);

        status.textContent = "Weather updated successfully!";
        localStorage.setItem("lastCity", city.name);

    } catch (error) {
        status.textContent = error.message;
    } finally {
        searchBtn.disabled = false;
    }
}

// Search button
searchBtn.addEventListener("click", () => {
    searchWeather(cityInput.value);
});

// Enter key
cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchWeather(cityInput.value);
    }
});

// Load last searched city
const lastCity = localStorage.getItem("lastCity");

if (lastCity) {
    cityInput.value = lastCity;
    searchWeather(lastCity);
}
