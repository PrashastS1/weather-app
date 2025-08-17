function displayWeatherData(data){
    const display  = document.getElementById('weather-display');
    display.innerHTML='';
    if(!data){
        display.innerHTML = '<p>Could not display weather data.</p>';
        display.classList.add('visible');
        return;
    }

    const locationName = document.createElement('h2');
    locationName.textContent = data.resolvedAddress;

    const weatherIcon = document.createElement('img');
    weatherIcon.src = `https://raw.githubusercontent.com/basmilius/weather-icons/master/design/fill/animation-ready/${data.icon}.svg`;
    weatherIcon.alt = data.conditions;
    weatherIcon.classList.add('weather-icon');

    const temperature = document.createElement('p');
    temperature.textContent = `${data.temperature}°C`;
    temperature.classList.add('temperature');

    const conditions = document.createElement('p');
    conditions.textContent = data.conditions;
    conditions.classList.add('conditions');

    display.appendChild(locationName);
    display.appendChild(weatherIcon);
    display.appendChild(temperature);
    display.appendChild(conditions);

    display.classList.add('visible');
}

function processWeatherData(data){
    if(!data|| !data.address || !data.currentConditions){
        console.error('Invalid or incomplete data received from API');
        return null;
    }

    const requiredData = {
        location: data.address,
        temperature: data.currentConditions.temp,
        conditions: data.currentConditions.conditions,
        icon: data.currentConditions.icon,
        resolvedAddress: data.resolvedAddress,
    };

    return requiredData;
}

//async function
async function getWeatherData(location){
    const apiKey = 'V6HVKS55MLCPUGJLYWWGASXGU';

    //url
    const apiUrl = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(location)}?unitGroup=metric&key=${apiKey}&contentType=json`;
    try{

        //fetching the response from the server
        const response = await fetch(apiUrl,{mode:'cors'})

        //if fetch is unsuccessful
        if(!response.ok){
            throw new Error(`HTTP Error! Status: ${response.status}`)
        }

        // extracting json data from the response 
        const weatherData = await response.json();
        console.log(weatherData); //logging the resulting JSON object to the console
        return weatherData; //returning the weather data
    }

    //if fetch is unsuccessful
    //catching the error
    catch(error){
        console.error('Could not fetch weather data:', error); //logging the error
        alert("Could not retrieve weather data. Please check the location or your API key.");
        return null; //returning null value
    }
}

// getWeatherData('London'); //retrieving the weather data for London

const form = document.getElementById('location-form');
const locationInput = document.getElementById('location-input');
const weatherDisplay = document.getElementById('weather-display');

form.addEventListener('submit', async (event)=>{
    event.preventDefault();

    const location = locationInput.value;
    if(!location) return;

    console.log(`Fetching weather data for ${location}`);

    weatherDisplay.innerHTML = '<div class="loader"></div>';
    weatherDisplay.classList.add('visible');

    const rawWeatherData = await getWeatherData(location);
    // if(rawWeatherData){
    //     const processedData = processWeatherData(rawWeatherData);
    //     console.log('--- Processed Data ---');
    //     console.log(processedData);
    // }

    const processedData = processWeatherData(rawWeatherData);
    displayWeatherData(processedData);
});