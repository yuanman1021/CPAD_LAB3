const weatherCodeMap = {
  0: { description: "Clear sky", icon: "☀️" },
  1: { description: "Mainly clear", icon: "🌤️" },
  2: { description: "Partly cloudy", icon: "⛅" },
  3: { description: "Overcast", icon: "☁️" },

  45: { description: "Fog", icon: "🌫️" },
  48: { description: "Rime fog", icon: "🌫️" },

  51: { description: "Light drizzle", icon: "🌦️" },
  53: { description: "Moderate drizzle", icon: "🌦️" },
  55: { description: "Dense drizzle", icon: "🌧️" },

  61: { description: "Slight rain", icon: "🌧️" },
  63: { description: "Moderate rain", icon: "🌧️" },
  65: { description: "Heavy rain", icon: "⛈️" },

  80: { description: "Rain showers", icon: "🌦️" },
  81: { description: "Moderate showers", icon: "🌧️" },
  82: { description: "Heavy showers", icon: "⛈️" },

  95: { description: "Thunderstorm", icon: "⛈️" },
  96: { description: "Thunderstorm with hail", icon: "⛈️" },
  99: { description: "Heavy thunderstorm", icon: "⛈️" }
};

// get elements from HTML
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const currentTemp = document.getElementById("currentTemp");
const weatherDesc = document.getElementById("weatherDesc");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const localTime = document.getElementById("localTime");
const forecastRow = document.getElementById("forecastRow");
let debounceTimer;

const errorBanner = document.getElementById("errorBanner");
const errorText = document.getElementById("errorText");
const retryBtn = document.getElementById("retryBtn");

let lastSearchedCity = "";

const recentSearches = document.getElementById("recentSearches");

const unitToggle = document.getElementById("unitToggle");

let isFahrenheit = false;
let latestWeatherData = null;
let latestCityName = "";

// when user clicks search
searchBtn.addEventListener("click", function () {
  const city = cityInput.value.trim();

  if (city.length < 2) {
    showErrorBanner("Please enter at least 2 characters ");
    return;
  }

  lastSearchedCity = city;
  searchWeather(city);
});

// add debounce 500ms
cityInput.addEventListener("input", function () {
  clearTimeout(debounceTimer);

  debounceTimer = setTimeout(function () {
    const city = cityInput.value.trim();

    if (city.length >= 2) {
      lastSearchedCity = city;
      searchWeather(city);
    }
  }, 500);
});

// main search function
async function searchWeather(city) {
  showLoading();

  try{
    const location = await getCityCoordinates(city);

    if (!location) {
      showErrorBanner("City not found. Try another city 💔");
      return;
    }

    const weatherData = await getWeatherData(location.latitude, location.longitude);

    latestWeatherData = weatherData;
    latestCityName = location.name;

    displayCurrentWeather(location.name, weatherData);
    displayForecast(weatherData.daily);
    loadLocalTime(weatherData.timezone);
    saveRecentSearch(location.name);
    errorBanner.classList.add("hidden");
  } catch (error) {
    console.log("Error:", error);

    if (error.name === "AbortError") {
      showErrorBanner("Request timed out. Please try again ⏰");
    } else {
    showErrorBanner("Network error. Please try again later 🌧️");
    }
  }
}

// add 10-second timeout
async function fetchWithTimeout(url) {
  const controller = new AbortController();

  const timeoutId = setTimeout(function () {
    controller.abort();
  }, 10000);

  try {
    const response = await fetch(url, {
      signal: controller.signal
    });

    clearTimeout(timeoutId);
    return response;

  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

// get latitude and longitude from city name
async function getCityCoordinates(city) {
  const geocodingUrl =
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;

  const response = await fetchWithTimeout(geocodingUrl);

  if (!response.ok) {
    throw new Error("Geocoding API error: " + response.status);
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    return null;
  }

  return data.results[0];
}

// show error message function
function showErrorBanner(message) {
  removeSkeletons();

  errorText.textContent = message;
  errorBanner.classList.remove("hidden");

  cityName.textContent = message;
  currentTemp.textContent = "--";
  weatherDesc.textContent = "--";
  humidity.textContent = "--";
  windSpeed.textContent = "--";
  localTime.textContent = "--";

  forecastRow.innerHTML = "";
}

// get weather data
async function getWeatherData(latitude, longitude) {
  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
    `&current_weather=true` +
    `&hourly=temperature_2m,relativehumidity_2m,windspeed_10m` +
    `&daily=temperature_2m_max,temperature_2m_min,weathercode` +
    `&timezone=auto`;

  const response = await fetchWithTimeout(weatherUrl);

  if (!response.ok) {
    throw new Error("Weather API error: " + response.status);
  }

  const data = await response.json();
  return data;
}

// remove skeleton and show real data
function showLoading() {

  errorBanner.classList.add("hidden");
  
  cityName.textContent = "Loading...";
  currentTemp.textContent = "--°C";
  weatherDesc.textContent = "Loading...";
  humidity.textContent = "--%";
  windSpeed.textContent = "-- km/h";
  localTime.textContent = "--";

  addSkeletons();
}

function addSkeletons() {
  cityName.classList.add("skeleton", "skeleton-text");
  currentTemp.classList.add("skeleton", "skeleton-text");
  weatherDesc.classList.add("skeleton", "skeleton-text");
  humidity.classList.add("skeleton", "skeleton-text");
  windSpeed.classList.add("skeleton", "skeleton-text");
  localTime.classList.add("skeleton", "skeleton-text");
}

function removeSkeletons() {
  cityName.classList.remove("skeleton", "skeleton-text");
  currentTemp.classList.remove("skeleton", "skeleton-text");
  weatherDesc.classList.remove("skeleton", "skeleton-text");
  humidity.classList.remove("skeleton", "skeleton-text");
  windSpeed.classList.remove("skeleton", "skeleton-text");
  localTime.classList.remove("skeleton", "skeleton-text");
}

function displayCurrentWeather(city, data) {
  removeSkeletons();

  const current = data.current_weather;
  const weatherInfo = weatherCodeMap[current.weathercode] || {
    description: "Unknown weather",
    icon: "❔"
  };

  cityName.textContent = city;
  currentTemp.textContent = formatTemperature(data.current_weather.temperature);
  weatherDesc.textContent = `${weatherInfo.icon} ${weatherInfo.description}`;
  humidity.textContent = ` Humidity: ${data.hourly.relativehumidity_2m[0]}%`;
  windSpeed.textContent = ` Wind speed: ${data.current_weather.windspeed} km/h`;
  localTime.textContent = "Time: Loading...";
}

function displayForecast(daily) {
  forecastRow.innerHTML = "";

  for (let i = 0; i < 7; i++) {
    const weatherInfo = weatherCodeMap[daily.weathercode[i]] || {
      description: "Unknown",
      icon: "❔"
    };

    const card = document.createElement("div");
    card.className = "forecast-card";

    card.innerHTML = `
      <div class="forecast-day">${getDayName(daily.time[i])}</div>
      <div class="forecast-icon">${weatherInfo.icon}</div>
      <div class="forecast-temp">
        ${formatTemperature(daily.temperature_2m_max[i])} / ${formatTemperature(daily.temperature_2m_min[i])}
      </div>
    `;

    forecastRow.appendChild(card);
  }
}

function getDayName(dateString) {
  const date = new Date(dateString);

  return date.toLocaleDateString("en-US", {
    weekday: "short"
  });
}

function loadLocalTime(timezone) {
  // If timezone is missing, use browser local time
  if (!timezone) {
    localTime.textContent = "Time: " + new Date().toLocaleString();
    return;
  }

  const timeUrl = `https://worldtimeapi.org/api/timezone/${timezone}`;

  $.getJSON(timeUrl)
    .done(function (data) {
      const time = new Date(data.datetime).toLocaleString();
      localTime.textContent = "Time: " + time;
    })
    .fail(function () {
      localTime.textContent = "Time: " + new Date().toLocaleString();
    })
    .always(function () {
      console.log("WorldTimeAPI request completed at:", new Date().toISOString());
    });
}

// retry button logic
retryBtn.addEventListener("click", function () {
  if (lastSearchedCity) {
    searchWeather(lastSearchedCity);
    errorBanner.classList.add("hidden");
  }
});

// save and display recent search
function saveRecentSearch(city) {
  let searches = JSON.parse(localStorage.getItem("recentCities")) || [];

  searches = searches.filter(item => item.toLowerCase() !== city.toLowerCase());

  searches.unshift(city);

  searches = searches.slice(0, 5);

  localStorage.setItem("recentCities", JSON.stringify(searches));

  displayRecentSearches();
}

// display recent search history function
function displayRecentSearches() {
  const searches = JSON.parse(localStorage.getItem("recentCities")) || [];

  recentSearches.innerHTML = "";

  searches.forEach(function (city) {
    const chip = document.createElement("span");
    chip.className = "search-chip";
    chip.textContent = city;

    chip.addEventListener("click", function () {
      cityInput.value = city;
      lastSearchedCity = city;
      searchWeather(city);
    });

    recentSearches.appendChild(chip);
  });
}

// temperature conversion functions
function convertToFahrenheit(celsius) {
  return (celsius * 9 / 5) + 32;
}

function formatTemperature(celsius) {
  if (isFahrenheit) {
    return `${convertToFahrenheit(celsius).toFixed(1)}°F`;
  }

  return `${celsius}°C`;
}

// add toggle event
unitToggle.addEventListener("change", function () {
  isFahrenheit = unitToggle.checked;

  if (latestWeatherData) {
    displayCurrentWeather(latestCityName, latestWeatherData);
    displayForecast(latestWeatherData.daily);
  }
});

displayRecentSearches();