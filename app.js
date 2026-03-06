// Your OpenWeatherMap API Key
const API_KEY = '955c508ae709923bfe5d2f9e346aa7dd';  // Replace with your actual API key
const API_URL = 'https://api.openweathermap.org/data/2.5/weather?q=London&appid=955c508ae709923bfe5d2f9e346aa7dd&units=metric';

const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const displayDiv = document.getElementById('weather-display');

// --- 2. Core Logic (Async/Await) ---
async function getWeather(city) {
    showLoading();
    
    // Disable button to prevent double-clicks
    searchBtn.disabled = true;
    searchBtn.textContent = 'Searching...';

    const url = `${API_URL}?q=${city}&appid=${API_KEY}&units=metric`;

    try {
        const response = await axios.get(url);
        // This calls the displayWeather function below
        displayWeather(response.data);
    } catch (error) {
        console.error("Error fetching weather:", error);
        
        // Handle specific API errors
        if (error.response && error.response.status === 404) {
            showError('City not found. Check your spelling!');
        } else {
            showError('Unable to connect. Please try again later.');
        }
    } finally {
        // Always re-enable the button
        searchBtn.disabled = false;
        searchBtn.textContent = '🔍 Search';
        cityInput.focus();
    }
}

// --- 3. UI Helper Functions ---

function displayWeather(data) {
    const weatherHTML = `
        <div class="weather-info">
            <h2>${data.name}, ${data.sys.country}</h2>
            <div class="temp-display">
                <span class="temp">${Math.round(data.main.temp)}°C</span>
                <p class="description">${data.weather[0].description}</p>
            </div>
            <div class="weather-details">
                <p>💧 Humidity: ${data.main.humidity}%</p>
                <p>🌬️ Wind: ${data.wind.speed} m/s</p>
            </div>
        </div>
    `;
    displayDiv.innerHTML = weatherHTML;
}

function showLoading() {
    displayDiv.innerHTML = `
        <div class="loading-container">
            <div class="spinner"></div>
            <p>Fetching weather data...</p>
        </div>`;
}

function showError(message) {
    displayDiv.innerHTML = `
        <div class="error-message">
            <h3>⚠️ Error</h3>
            <p>${message}</p>
        </div>`;
}

// --- 4. Event Listeners ---

searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city.length < 2) {
        showError('Please enter at least 2 characters.');
        return;
    }
    getWeather(city);
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

// --- 5. Initial State ---

window.onload = () => {
    displayDiv.innerHTML = `
        <div class="welcome-message" style="text-align:center; padding: 20px;">
            <h2>🌤️ Weather App</h2>
            <p>Enter a city name above to get started!</p>
        </div>`;
};