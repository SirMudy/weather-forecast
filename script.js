const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchButton");
const locationButton = document.getElementById("locationButton");
const errorMessage = document.getElementById("errorMessage");

const loadingSection = document.getElementById("loading");
const currentWeatherSection = document.getElementById("current-weather");
const predictionSection = document.getElementById("prediction-section");
const historySection = document.getElementById("history-section");

const cityNameDisplay = document.getElementById("cityName");
const currentIconDisplay = document.getElementById("currentIcon");
const currentTempDisplay = document.getElementById("currentTemp");
const currentConditionDisplay = document.getElementById("currentCondition");
const currentHumidityDisplay = document.getElementById("currentHumidity");
const currentWindDisplay = document.getElementById("currentWind");

const predictionCards = document.getElementById("prediction-cards");
const historyCards = document.getElementById("history-cards");

console.log("All elements loaded successfully!");


const weatherCodes = {
    0: { description: "Clear sky", icon: "☀️" },
    1: { description: "Mainly clear", icon: "🌤️" },
    2: { description: "Partly cloudy", icon: "⛅" },
    3: { description: "Overcast", icon: "☁️" },
    45: { description: "Foggy", icon: "🌫️" },
    48: { description: "Depositing rime fog", icon: "🌫️" },
    51: { description: "Light drizzle", icon: "🌦️" },
    53: { description: "Moderate drizzle", icon: "🌦️" },
    55: { description: "Dense drizzle", icon: "🌧️" },
    56: { description: "Light freezing drizzle", icon: "🌨️" },
    57: { description: "Dense freezing drizzle", icon: "🌨️" },
    61: { description: "Slight rain", icon: "🌧️" },
    63: { description: "Moderate rain", icon: "🌧️" },
    65: { description: "Heavy rain", icon: "🌧️" },
    66: { description: "Light freezing rain", icon: "🌨️" },
    67: { description: "Heavy freezing rain", icon: "🌨️" },
    71: { description: "Slight snow", icon: "🌨️" },
    73: { description: "Moderate snow", icon: "❄️" },
    75: { description: "Heavy snow", icon: "❄️" },
    77: { description: "Snow grains", icon: "❄️" },
    80: { description: "Slight rain showers", icon: "🌦️" },
    81: { description: "Moderate rain showers", icon: "🌧️" },
    82: { description: "Violent rain showers", icon: "⛈️" },
    85: { description: "Slight snow showers", icon: "🌨️" },
    86: { description: "Heavy snow showers", icon: "❄️" },
    95: { description: "Thunderstorm", icon: "⛈️" },
    96: { description: "Thunderstorm with slight hail", icon: "⛈️" },
    99: { description: "Thunderstorm with heavy hail", icon: "⛈️" }
};

function getWeatherInfo(code) {
    return weatherCodes[code] || { description: "Unknown", icon: "🌡️" };
}

console.log("Weather codes loaded!");

function showLoading() {
    loadingSection.classList.remove("hidden");
    currentWeatherSection.classList.add("hidden");
    predictionSection.classList.add("hidden");
    historySection.classList.add("hidden");
    errorMessage.textContent = "";
}

function hideLoading() {
    loadingSection.classList.add("hidden");
}

function showError(message) {
    hideLoading();
    errorMessage.textContent = message;
}

function showWeatherSections() {
    hideLoading();
    currentWeatherSection.classList.remove("hidden");
    predictionSection.classList.remove("hidden");
    historySection.classList.remove("hidden");
    
    currentWeatherSection.classList.add("fade-in");
    predictionSection.classList.add("fade-in");
    historySection.classList.add("fade-in");
}

console.log("Helper functions loaded!");

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function getDayName(date) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
}

function getShortDayName(date) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[date.getDay()];
}

function formatDisplayDate(date) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]} ${date.getDate()}`;
}

function getNext7Days() {
    const dates = [];
    const today = new Date();
    
    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        dates.push(date);
    }
    
    return dates;
}

function getDatesForYear(year) {
    const dates = [];
    const today = new Date();
    
    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setFullYear(year);
        date.setDate(today.getDate() + i);
        dates.push(date);
    }
    
    return dates;
}

function getPast5Years() {
    const currentYear = new Date().getFullYear();
    const years = [];
    
    for (let i = 1; i <= 5; i++) {
        years.push(currentYear - i);
    }
    
    return years;
}

console.log("Date helper functions loaded!");
console.log("Past 5 years:", getPast5Years());


async function getCoordinates(cityName) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        if (!data.results || data.results.length === 0) {
            throw new Error("City not found. Please check the spelling.");
        }
        
        const location = data.results[0];
        
        return {
            name: location.name,
            country: location.country,
            latitude: location.latitude,
            longitude: location.longitude
        };
        
    } catch (error) {
        throw new Error("Could not find city. Please try again.");
    }
}

console.log("Geocoding function loaded!");

async function getCityFromCoordinates(latitude, longitude) {
    return {
        name: "Your Location",
        country: "",
        latitude: latitude,
        longitude: longitude
    };
}


async function fetchCurrentWeather(latitude, longitude) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=relativehumidity_2m`;
    
    console.log("Fetching current weather from:", url);
    
    try {
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error("Failed to fetch weather data");
        }
        
        const data = await response.json();
        
        console.log("Current weather data:", data);
        
        const current = data.current_weather;
        
        const currentHour = new Date().getHours();
        const humidity = data.hourly.relativehumidity_2m[currentHour];
        
        return {
            temperature: Math.round(current.temperature),
            windSpeed: Math.round(current.windspeed),
            weatherCode: current.weathercode,
            humidity: humidity
        };
        
    } catch (error) {
        console.error("Error fetching current weather:", error);
        throw error;
    }
}

console.log("Current weather function loaded!");

async function fetchHistoricalData(latitude, longitude, startDate, endDate) {
    const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${latitude}&longitude=${longitude}&start_date=${startDate}&end_date=${endDate}&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_sum&timezone=auto`;
    
    console.log("Fetching historical data:", startDate, "to", endDate);
    
    try {
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error("Failed to fetch historical data");
        }
        
        const data = await response.json();
        return data;
        
    } catch (error) {
        console.error("Error fetching historical data:", error);
        throw error;
    }
}

console.log("Historical data function loaded!");

async function fetchAll5YearsData(latitude, longitude) {
    const years = getPast5Years();
    const allHistoricalData = {};
    
    console.log("========================================");
    console.log("Fetching 5 years of historical data...");
    console.log("Years:", years);
    console.log("========================================");
    
    for (const year of years) {
        try {
            const dates = getDatesForYear(year);
            const startDate = formatDate(dates[0]);
            const endDate = formatDate(dates[6]);
            
            console.log(`Fetching ${year}: ${startDate} to ${endDate}`);
            
            const data = await fetchHistoricalData(latitude, longitude, startDate, endDate);
            
            allHistoricalData[year] = {
                dates: data.daily.time,
                maxTemps: data.daily.temperature_2m_max,
                minTemps: data.daily.temperature_2m_min,
                weatherCodes: data.daily.weathercode,
                precipitation: data.daily.precipitation_sum
            };
            
            console.log(`${year} data received:`, allHistoricalData[year]);
            
        } catch (error) {
            console.error(`Error fetching ${year} data:`, error);
            allHistoricalData[year] = null;
        }
    }
    
    console.log("========================================");
    console.log("All historical data fetched!");
    console.log("========================================");
    
    return allHistoricalData;
}

console.log("5-year fetch function loaded!");


function calculatePredictions(historicalData) {
    const predictions = [];
    const next7Days = getNext7Days();
    
    console.log("Calculating predictions...");
    
    for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
        const date = next7Days[dayIndex];
        
        const maxTemps = [];
        const minTemps = [];
        const weatherCodes = [];
        const precipitations = [];
        
        for (const year in historicalData) {
            const yearData = historicalData[year];
            
            if (!yearData || !yearData.maxTemps[dayIndex]) {
                continue;
            }
            
            maxTemps.push(yearData.maxTemps[dayIndex]);
            minTemps.push(yearData.minTemps[dayIndex]);
            weatherCodes.push(yearData.weatherCodes[dayIndex]);
            precipitations.push(yearData.precipitation[dayIndex] || 0);
        }
        
        const avgMaxTemp = maxTemps.length > 0 
            ? Math.round(maxTemps.reduce((a, b) => a + b, 0) / maxTemps.length)
            : null;
            
        const avgMinTemp = minTemps.length > 0
            ? Math.round(minTemps.reduce((a, b) => a + b, 0) / minTemps.length)
            : null;
            
        const avgPrecipitation = precipitations.length > 0
            ? (precipitations.reduce((a, b) => a + b, 0) / precipitations.length).toFixed(1)
            : 0;
        
        const mostCommonWeatherCode = findMostCommon(weatherCodes);
        
        predictions.push({
            date: date,
            dayName: getShortDayName(date),
            displayDate: formatDisplayDate(date),
            maxTemp: avgMaxTemp,
            minTemp: avgMinTemp,
            weatherCode: mostCommonWeatherCode,
            precipitation: avgPrecipitation,
            dataPoints: maxTemps.length // How many years of data we used
        });
    }
    
    console.log("Predictions calculated:", predictions);
    return predictions;
}

function findMostCommon(arr) {
    if (arr.length === 0) return 0;
    
    const counts = {};
    let maxCount = 0;
    let mostCommon = arr[0];
    
    for (const item of arr) {
        counts[item] = (counts[item] || 0) + 1;
        if (counts[item] > maxCount) {
            maxCount = counts[item];
            mostCommon = item;
        }
    }
    
    return mostCommon;
}

console.log("Prediction calculation function loaded!");


function displayCurrentWeather(weatherData, cityName) {
    const weatherInfo = getWeatherInfo(weatherData.weatherCode);
    
    cityNameDisplay.textContent = cityName;
    currentIconDisplay.textContent = weatherInfo.icon;
    currentTempDisplay.textContent = `${weatherData.temperature}°C`;
    currentConditionDisplay.textContent = weatherInfo.description;
    currentHumidityDisplay.textContent = weatherData.humidity;
    currentWindDisplay.textContent = weatherData.windSpeed;
    
    console.log("Current weather displayed!");
}

console.log("Display current weather function loaded!");


function displayPredictions(predictions) {
    predictionCards.innerHTML = "";
    
    console.log("Displaying predictions...");
    
    for (const prediction of predictions) {
        const weatherInfo = getWeatherInfo(prediction.weatherCode);
        
        const card = document.createElement("div");
        card.className = "prediction-card";
        
        card.innerHTML = `
            <div class="day">${prediction.dayName}</div>
            <div class="date">${prediction.displayDate}</div>
            <div class="icon">${weatherInfo.icon}</div>
            <div class="temp-high">${prediction.maxTemp !== null ? prediction.maxTemp + '°' : '--°'}</div>
            <div class="temp-low">${prediction.minTemp !== null ? prediction.minTemp + '°' : '--°'}</div>
            <div class="condition">${weatherInfo.description}</div>
        `;
        
        predictionCards.appendChild(card);
    }
    
    console.log("Predictions displayed!");
}

console.log("Display predictions function loaded!");


function displayHistoricalComparison(historicalData) {
    historyCards.innerHTML = "";
    
    console.log("Displaying historical comparison...");
    
    for (const year in historicalData) {
        const yearData = historicalData[year];
        
        if (!yearData) {
            continue;
        }
        
        const maxTemp = yearData.maxTemps[0];
        const minTemp = yearData.minTemps[0];
        const weatherCode = yearData.weatherCodes[0];
        const precipitation = yearData.precipitation[0] || 0;
        
        const weatherInfo = getWeatherInfo(weatherCode);
        
        const card = document.createElement("div");
        card.className = "history-card";
        
        card.innerHTML = `
            <div class="year">${year}</div>
            <div class="icon">${weatherInfo.icon}</div>
            <div class="temp">${Math.round(maxTemp)}° / ${Math.round(minTemp)}°</div>
            <div class="details">${weatherInfo.description}</div>
            <div class="details">Rain: ${precipitation.toFixed(1)}mm</div>
        `;
        
        historyCards.appendChild(card);
    }
    
    console.log("Historical comparison displayed!");
}

console.log("Display historical function loaded!");


async function getWeather(latitude, longitude, cityName) {
    console.log("╔════════════════════════════════════════╗");
    console.log("║     WEATHER FORECAST APP               ║");
    console.log("╠════════════════════════════════════════╣");
    console.log("║ City:", cityName);
    console.log("║ Coordinates:", latitude, longitude);
    console.log("╚════════════════════════════════════════╝");
    
    showLoading();
    
    try {
        console.log("\n📍 STEP 1: Fetching current weather...");
        const currentWeather = await fetchCurrentWeather(latitude, longitude);
        console.log("✅ Current weather received:", currentWeather);
        
        displayCurrentWeather(currentWeather, cityName);
        
        console.log("\n📊 STEP 2: Fetching 5 years of historical data...");
        console.log("(This may take a moment...)");
        const historicalData = await fetchAll5YearsData(latitude, longitude);
        console.log("✅ Historical data received!");
        
        console.log("\n🔮 STEP 3: Calculating predictions...");
        const predictions = calculatePredictions(historicalData);
        console.log("✅ Predictions calculated!");
        
        console.log("\n📱 STEP 4: Displaying predictions...");
        displayPredictions(predictions);
        console.log("✅ Predictions displayed!");
        
        console.log("\n📈 STEP 5: Displaying historical comparison...");
        displayHistoricalComparison(historicalData);
        console.log("✅ Historical comparison displayed!");
        
        showWeatherSections();
        
        console.log("\n╔════════════════════════════════════════╗");
        console.log("║     ✅ ALL DONE! Weather displayed!    ║");
        console.log("╚════════════════════════════════════════╝\n");
        
    } catch (error) {
        showError("Failed to get weather data. Please try again.");
        console.error("❌ Weather error:", error);
    }
}


async function handleSearch() {
    const cityName = cityInput.value.trim();
    
    if (cityName === "") {
        showError("Please enter a city name.");
        return;
    }
    
    showLoading();
    
    try {
        console.log("Searching for:", cityName);
        const location = await getCoordinates(cityName);
        console.log("Found location:", location);
        
        const displayName = `${location.name}, ${location.country}`;
        await getWeather(location.latitude, location.longitude, displayName);
        
    } catch (error) {
        showError(error.message);
    }
}

searchButton.addEventListener("click", handleSearch);

cityInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        handleSearch();
    }
});

console.log("Search handler loaded!");

async function handleLocation() {
    // Check if browser supports geolocation
    if (!navigator.geolocation) {
        showError("Geolocation is not supported by your browser.");
        return;
    }
    
    // Show loading
    showLoading();
    
    navigator.geolocation.getCurrentPosition(
        async function(position) {
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            
            console.log("Got location:", latitude, longitude);
            
            await getWeather(latitude, longitude, "Your Location");
        },
        function(error) {
            console.error("Geolocation error:", error);
            
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    showError("Location access denied. Please allow location access or search for a city.");
                    break;
                case error.POSITION_UNAVAILABLE:
                    showError("Location information unavailable. Please try searching for a city.");
                    break;
                case error.TIMEOUT:
                    showError("Location request timed out. Please try again.");
                    break;
                default:
                    showError("An error occurred getting your location. Please try searching for a city.");
            }
        }
    );
}

locationButton.addEventListener("click", handleLocation);

console.log("Location handler loaded!");


console.log("╔════════════════════════════════════════╗");
console.log("║  🌤️ WEATHER FORECAST APP READY!        ║");
console.log("║                                        ║");
console.log("║  • Search for any city                 ║");
console.log("║  • Or use your location                ║");
console.log("║  • See 5 years of historical data      ║");
console.log("║  • Get predictions based on averages   ║");
console.log("╚════════════════════════════════════════╝");