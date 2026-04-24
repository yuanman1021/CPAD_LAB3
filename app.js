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

// when user clicks search
searchBtn.addEventListener("click", function () {
  const city = cityInput.value.trim();

  if (city === "") {
    cityName.textContent = "Please enter a city name ";
    return;
  }

  searchWeather(city);
});

// main search function
async function searchWeather(city) {
  showLoading();

  try{
    const location = await getCityCoordinates(city);

    if (!location) {
      showErrorMessage("City not found. Try another city 💔");
      return;
    }

    const weatherData = await getWeatherData(location.latitude, location.longitude);

    displayCurrentWeather(location.name, weatherData);
    displayForecast(weatherData.daily);
  } catch (error) {
    console.log("Error:", error);
    showErrorMessage("Network error. Please try again later 🌧️");
  }
}

// get latitude and longitude from city name
async function getCityCoordinates(city) {
  const geocodingUrl =
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;

  const response = await fetch(geocodingUrl);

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
function showErrorMessage(message) {
  removeSkeletons();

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

  const response = await fetch(weatherUrl);

  if (!response.ok) {
    throw new Error("Weather API error: " + response.status);
  }

  const data = await response.json();
  return data;
}

// remove skeleton and show real data
function showLoading() {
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

  cityName.textContent = city;
  currentTemp.textContent = `${data.current_weather.temperature}°C`;
  weatherDesc.textContent = "Weather condition loading...";
  humidity.textContent = `${data.hourly.relativehumidity_2m[0]}%`;
  windSpeed.textContent = `${data.current_weather.windspeed} km/h`;
  localTime.textContent = "Will be added in Task 3";
}