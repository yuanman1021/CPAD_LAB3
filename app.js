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

  const location = await getCityCoordinates(city);

  if (!location) {
    showErrorMessage("City not found. Try another city 💔");
    return;
  }

  const weatherData = await getWeatherData(location.latitude, location.longitude);

  console.log(weatherData);
}

// get latitude and longitude from city name
async function getCityCoordinates(city) {
  const geocodingUrl =
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;

  const response = await fetch(geocodingUrl);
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
  const data = await response.json();

  return data;
}