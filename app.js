function WeatherApp(apiKey) {
    this.apiKey = '955c508ae709923bfe5d2f9e346aa7dd';
    this.apiUrl = 'https://api.openweathermap.org/data/2.5/weather';
    this.forecastUrl = 'https://api.openweathermap.org/data/2.5/forecast';
    
    // DOM References
    this.searchBtn = document.getElementById('search-btn');
    this.cityInput = document.getElementById('city-input');
    this.weatherDisplay = document.getElementById('weather-display');
    this.recentSection = document.getElementById('recent-searches-section');
    this.recentContainer = document.getElementById('recent-searches-container');
    this.clearBtn = document.getElementById('clear-history-btn');
    
    this.recentSearches = [];
    this.maxRecent = 5;

    this.init();
}

WeatherApp.prototype.init = function() {
    this.searchBtn.addEventListener('click', this.handleSearch.bind(this));
    this.cityInput.addEventListener('keypress', (e) => { if(e.key === 'Enter') this.handleSearch(); });
    this.clearBtn.addEventListener('click', this.clearHistory.bind(this));

    this.loadRecentSearches();
    this.loadLastCity();
};

WeatherApp.prototype.handleSearch = function() {
    const city = this.cityInput.value.trim();
    if (city.length < 2) return;
    this.getWeather(city);
};

WeatherApp.prototype.getWeather = async function(city) {
    this.showLoading();
    this.searchBtn.disabled = true;

    try {
        const currentUrl = `${this.apiUrl}?q=${city}&appid=${this.apiKey}&units=metric`;
        const forecastUrl = `${this.forecastUrl}?q=${city}&appid=${this.apiKey}&units=metric`;

        // Parallel API calls
        const [current, forecast] = await Promise.all([
            axios.get(currentUrl),
            axios.get(forecastUrl)
        ]);

        this.displayWeather(current.data);
        this.displayForecast(forecast.data);
        
        // Save to storage
        this.saveRecentSearch(city);
        localStorage.setItem('lastCity', city);

    } catch (error) {
        this.showError(error.response?.status === 404 ? 'City not found!' : 'Error fetching data.');
    } finally {
        this.searchBtn.disabled = false;
    }
};

WeatherApp.prototype.displayWeather = function(data) {
    this.weatherDisplay.innerHTML = `
        <div class="current-weather">
            <h2>${data.name}, ${data.sys.country}</h2>
            <p style="font-size: 3rem; margin: 10px 0;">${Math.round(data.main.temp)}°C</p>
            <p>${data.weather[0].description}</p>
        </div>`;
};

WeatherApp.prototype.displayForecast = function(data) {
    const daily = data.list.filter(item => item.dt_txt.includes("12:00:00")).slice(0, 5);
    const html = daily.map(day => {
        const date = new Date(day.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' });
        return `
            <div class="forecast-card">
                <h4>${date}</h4>
                <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
                <p><strong>${Math.round(day.main.temp)}°C</strong></p>
            </div>`;
    }).join('');

    this.weatherDisplay.innerHTML += `
        <div class="forecast-section">
            <h3>5-Day Forecast</h3>
            <div class="forecast-container">${html}</div>
        </div>`;
};

WeatherApp.prototype.saveRecentSearch = function(city) {
    const formatted = city.charAt(0).toUpperCase() + city.slice(1).toLowerCase();
    this.recentSearches = [formatted, ...this.recentSearches.filter(c => c !== formatted)].slice(0, this.maxRecent);
    localStorage.setItem('recentSearches', JSON.stringify(this.recentSearches));
    this.displayRecentSearches();
};

WeatherApp.prototype.displayRecentSearches = function() {
    if (this.recentSearches.length === 0) return this.recentSection.style.display = 'none';
    this.recentSection.style.display = 'block';
    this.recentContainer.innerHTML = this.recentSearches.map(c => `<button class="recent-search-btn">${c}</button>`).join('');
    this.recentContainer.querySelectorAll('.recent-search-btn').forEach(btn => {
        btn.onclick = () => this.getWeather(btn.textContent);
    });
};

WeatherApp.prototype.loadRecentSearches = function() {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
        this.recentSearches = JSON.parse(saved);
        this.displayRecentSearches();
    }
};

WeatherApp.prototype.loadLastCity = function() {
    const last = localStorage.getItem('lastCity');
    if (last) this.getWeather(last);
    else this.showWelcome();
};

WeatherApp.prototype.showWelcome = function() {
    this.weatherDisplay.innerHTML = '<h2>Welcome! Search a city to begin.</h2>';
};

WeatherApp.prototype.showLoading = function() {
    this.weatherDisplay.innerHTML = '<div class="spinner"></div>';
};

WeatherApp.prototype.showError = function(msg) {
    this.weatherDisplay.innerHTML = `<p style="color: #ff4d4d;">⚠️ ${msg}</p>`;
};

WeatherApp.prototype.clearHistory = function() {
    if (confirm('Clear history?')) {
        this.recentSearches = [];
        localStorage.removeItem('recentSearches');
        this.displayRecentSearches();
    }
};

// Start App
const app = new WeatherApp('955c508ae709923bfe5d2f9e346aa7dd');