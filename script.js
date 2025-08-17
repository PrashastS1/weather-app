// --- Function to display the processed weather data on the page ---
function displayWeatherData(data) {
    const display = document.getElementById('weather-display');
    display.innerHTML = ''; // Clear previous content (loader or results)

    if (!data) {
        display.innerHTML = '<p>Could not display weather data.</p>';
        display.classList.add('visible');
        return;
    }

    // --- Create and display CURRENT weather ---
    const currentContent = document.createElement('div');
    currentContent.classList.add('current-weather'); // For potential specific styling

    const locationName = document.createElement('h2');
    locationName.textContent = data.resolvedAddress;

    const weatherIcon = document.createElement('img');
    weatherIcon.src = `https://raw.githubusercontent.com/basmilius/weather-icons/master/design/fill/animation-ready/${data.icon}.svg`;
    weatherIcon.alt = data.conditions;
    weatherIcon.classList.add('weather-icon');

    const temperature = document.createElement('p');
    temperature.textContent = `${Math.round(data.temperature)}°C`;
    temperature.classList.add('temperature');

    const conditions = document.createElement('p');
    conditions.textContent = data.conditions;
    conditions.classList.add('conditions');

    currentContent.appendChild(locationName);
    currentContent.appendChild(weatherIcon);
    currentContent.appendChild(temperature);
    currentContent.appendChild(conditions);
    display.appendChild(currentContent);

    // --- NEW: Create and display FORECAST weather ---
    if (data.forecast && data.forecast.length > 0) {
        const forecastContainer = document.createElement('div');
        forecastContainer.classList.add('forecast-container');

        data.forecast.forEach(day => {
            const card = createForecastCard(day);
            forecastContainer.appendChild(card);
        });

        display.appendChild(forecastContainer);
    }

    display.classList.add('visible');
}

// --- NEW: Helper function to create a single forecast day card ---
// --- CORRECTED: Helper function to create a single forecast day card ---
function createForecastCard(dayData) {
    const card = document.createElement('div');
    card.classList.add('forecast-card');

    // THE FIX: Append 'T00:00:00' to treat the date as UTC and avoid timezone issues.
    const date = new Date(dayData.date + 'T00:00:00');
    
    // REMOVED: The problematic line "date.setDate(date.getDate() + 1);" is gone.

    const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'short' });

    const dayElement = document.createElement('p');
    dayElement.textContent = dayOfWeek;
    dayElement.classList.add('day-of-week');

    const iconElement = document.createElement('img');
    iconElement.src = `https://raw.githubusercontent.com/basmilius/weather-icons/master/design/fill/animation-ready/${dayData.icon}.svg`;
    iconElement.alt = dayData.conditions;
    iconElement.classList.add('forecast-icon');

    const tempsElement = document.createElement('p');
    tempsElement.classList.add('forecast-temps');
    tempsElement.innerHTML = `<span class="temp-max">${Math.round(dayData.maxTemp)}°</span> / <span class="temp-min">${Math.round(dayData.minTemp)}°</span>`;

    card.appendChild(dayElement);
    card.appendChild(iconElement);
    card.appendChild(tempsElement);

    return card;
}


// --- UPDATED: Function to process the raw weather data ---
function processWeatherData(data) {
    if (!data || !data.address || !data.currentConditions) {
        console.error("Invalid or incomplete data received from API.");
        return null;
    }

    // Extracting the forecast for the next 5 days
    const forecast = data.days.slice(1, 8).map(day => {
        return {
            date: day.datetime,
            icon: day.icon,
            maxTemp: day.tempmax,
            minTemp: day.tempmin,
            conditions: day.conditions
        };
    });

    const requiredData = {
        location: data.address,
        temperature: data.currentConditions.temp,
        conditions: data.currentConditions.conditions,
        icon: data.currentConditions.icon,
        resolvedAddress: data.resolvedAddress,
        forecast: forecast // Add the processed forecast data
    };
    
    return requiredData;
}


// --- API Fetching Function (no changes here) ---
async function getWeatherData(location) {
    const apiKey = 'V6HVKS55MLCPUGJLYWWGASXGU';
    const apiUrl = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(location)}?unitGroup=metric&key=${apiKey}&contentType=json`;
    try {
        const response = await fetch(apiUrl, { mode: 'cors' });
        if (!response.ok) {
            throw new Error(`HTTP Error! Status: ${response.status}`);
        }
        const weatherData = await response.json();
        return weatherData;
    } catch (error) {
        console.error('Could not fetch weather data:', error);
        alert("Could not retrieve weather data. Please check the location or try again later.");
        return null;
    }
}


// --- Form Event Listener (no changes here) ---
const form = document.getElementById('location-form');
const locationInput = document.getElementById('location-input');
const weatherDisplay = document.getElementById('weather-display');

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const location = locationInput.value;
    if (!location) return;

    weatherDisplay.innerHTML = '<div class="loader"></div>';
    weatherDisplay.classList.add('visible');

    const rawWeatherData = await getWeatherData(location);
    const processedData = processWeatherData(rawWeatherData);
    displayWeatherData(processedData);
});