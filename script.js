
const weatherForm = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const message = document.getElementById("message");
const currentWeather = document.getElementById("currentWeather");
const forecast = document.getElementById("forecast");

function getWeatherInfo(code) {
    if (code === 0) {
        return { icon: "☀️", text: "Clear sky" };
    }

    if (code === 1 || code === 2) {
        return { icon: "🌤️", text: "Partly cloudy" };
    }

    if (code === 3) {
        return { icon: "☁️", text: "Overcast" };
    }

    if (code === 45 || code === 48) {
        return { icon: "🌫️", text: "Fog" };
    }

    if (code >= 51 && code <= 67) {
        return { icon: "🌧️", text: "Rain" };
    }

    if (code >= 71 && code <= 77) {
        return { icon: "❄️", text: "Snow" };
    }

    if (code >= 80 && code <= 82) {
        return { icon: "🌦️", text: "Rain showers" };
    }

    if (code >= 95) {
        return { icon: "⛈️", text: "Thunderstorm" };
    }

    return { icon: "🌡️", text: "Weather conditions" };
}

function showMessage(text, isError = false) {
    message.textContent = text;
    message.className = isError ? "message error" : "message";
}

async function getWeather(city) {
    showMessage("Loading weather...");
    currentWeather.innerHTML = "";
    forecast.innerHTML = "";

    try {
        // Find city coordinates
        const geoUrl =
            "https://geocoding-api.open-meteo.com/v1/search?name=" +
            encodeURIComponent(city) +
            "&count=1&language=en&format=json";

        const geoResponse = await fetch(geoUrl);

        if (!geoResponse.ok) {
            throw new Error("Unable to search for this city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please enter a valid city.");
        }

        const place = geoData.results[0];

        // Fetch current weather and 5-day forecast
        const weatherUrl =
            "https://api.open-meteo.com/v1/forecast?latitude=" +
            place.latitude +
            "&longitude=" +
            place.longitude +
            "&current=temperature_2m,weather_code" +
            "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
            "&timezone=auto&forecast_days=5";

        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            throw new Error("Weather data could not be loaded.");
        }

        const weatherData = await weatherResponse.json();

        displayCurrentWeather(place, weatherData);
        displayForecast(weatherData.daily);

        showMessage("Weather updated successfully.");
    } catch (error) {
        showMessage(error.message || "Something went wrong.", true);
    }
}

function displayCurrentWeather(place, data) {
    const info = getWeatherInfo(data.current.weather_code);

    currentWeather.innerHTML = `
        <h2 class="weather-city">
            ${place.name}, ${place.country}
        </h2>

        <div class="weather-icon">${info.icon}</div>

        <div class="temperature">
            ${Math.round(data.current.temperature_2m)}°C
        </div>

        <p class="weather-description">${info.text}</p>
    `;
}

function displayForecast(daily) {
    forecast.innerHTML = "";

    daily.time.forEach(function(date, index) {
        const info = getWeatherInfo(daily.weather_code[index]);

        const day = new Date(date + "T12:00:00").toLocaleDateString(
            "en-US",
            { weekday: "short" }
        );

        const card = document.createElement("div");
        card.className = "forecast-card";

        card.innerHTML = `
            <p class="forecast-day">${day}</p>
            <div class="forecast-icon">${info.icon}</div>
            <p class="forecast-temp">
                ${Math.round(daily.temperature_2m_max[index])}° /
                ${Math.round(daily.temperature_2m_min[index])}°
            </p>
            <p class="forecast-description">${info.text}</p>
        `;

        forecast.appendChild(card);
    });
}

weatherForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city === "") {
        showMessage("Please enter a city name.", true);
        cityInput.focus();
        return;
    }

    getWeather(city);
});

// Load a default city when the page opens
getWeather("Udaipur");
