var config = {
  cURL: "https://api.countrystatecity.in/v1/countries",
  cKey: "NHhvOEcyWk50N2Vna3VFTE00bFp3MjFKR0ZEOUhkZlg4RTk1MlJlaA==",
  wURL: "https://api.openweathermap.org/data/2.5/",
  wKey: "07bdb9ca0babeaa8c4392c2bc0e67fc6",
};

var countrySelect = document.querySelector(".country"),
  stateSelect = document.querySelector(".state"),
  citySelect = document.querySelector(".city"),
  weatherDisplayDiv = document.getElementById("weatherwidget"),
  cardContainer = document.querySelector(".card-container"),
  cardTitle = document.querySelector(".card-title"),
  units = document.querySelector(".units"),
  locationStatus = document.getElementById("location-status");

function loadCountries() {
  let apiEndPoint = config.cURL;
  fetch(apiEndPoint, { headers: { "X-CSCAPI-KEY": config.cKey } })
    .then((response) => response.json())
    .then((data) => {
      // console.log(data);
      data.forEach((country) => {
        const option = document.createElement("option");
        option.value = country.iso2;
        option.textContent = country.name;
        countrySelect.appendChild(option);
      });
    })
    .catch((error) => {
      console.error("Error loading countries:", error);
      locationStatus.innerHTML =
        '<i class="fas fa-exclamation-triangle"></i> Error loading countries. Using sample data.';
      loadSampleCountries();
    });

  stateSelect.disabled = true;
  citySelect.disabled = true;
  stateSelect.style.pointerEvents = "none";
  citySelect.style.pointerEvents = "none";
}

// Fallback function if API fails
function loadSampleCountries() {
  const sampleCountries = [
    { iso2: "US", name: "United States" },
    { iso2: "IN", name: "India" },
    { iso2: "GB", name: "United Kingdom" },
    { iso2: "CA", name: "Canada" },
    { iso2: "AU", name: "Australia" },
    { iso2: "JP", name: "Japan" },
    { iso2: "DE", name: "Germany" },
    { iso2: "FR", name: "France" },
    { iso2: "BR", name: "Brazil" },
    { iso2: "MX", name: "Mexico" },
  ];

  sampleCountries.forEach((country) => {
    const option = document.createElement("option");
    option.value = country.iso2;
    option.textContent = country.name;
    countrySelect.appendChild(option);
  });
}

function loadStates() {
  stateSelect.disabled = false;
  citySelect.disabled = true;
  stateSelect.style.pointerEvents = "auto";
  citySelect.style.pointerEvents = "none";

  const selectedCountryCode = countrySelect.value;
  // console.log(selectedCountryCode);
  stateSelect.innerHTML = "<option>Select State</option>";
  citySelect.innerHTML = "<option>Select City</option>";

  fetch(`${config.cURL}/${selectedCountryCode}/states`, {
    headers: { "X-CSCAPI-KEY": config.cKey },
  })
    .then((response) => response.json())
    .then((data) => {
      // console.log(data);
      data.forEach((state) => {
        const option = document.createElement("option");
        option.value = state.iso2;
        option.textContent = state.name;
        stateSelect.appendChild(option);
      });
    })
    .catch((error) => {
      console.error("Error loading states:", error);
      loadSampleStates(selectedCountryCode);
    });
}

function loadSampleStates(countryCode) {
  const sampleStates = {
    US: ["California", "Texas", "New York", "Florida", "Illinois"],
    IN: ["Maharashtra", "Delhi", "Karnataka", "Tamil Nadu", "Uttar Pradesh"],
    GB: ["England", "Scotland", "Wales", "Northern Ireland"],
    CA: ["Ontario", "Quebec", "British Columbia", "Alberta"],
    AU: ["New South Wales", "Victoria", "Queensland", "Western Australia"],
    JP: ["Tokyo", "Osaka", "Kyoto", "Hokkaido"],
    DE: ["Bavaria", "Berlin", "Hamburg", "North Rhine-Westphalia"],
    FR: ["Île-de-France", "Provence-Alpes-Côte d'Azur", "Auvergne-Rhône-Alpes"],
    BR: ["São Paulo", "Rio de Janeiro", "Minas Gerais", "Bahia"],
    MX: ["Mexico City", "Jalisco", "Nuevo León", "Baja California"],
  };

  const states = sampleStates[countryCode] || [
    "Sample State 1",
    "Sample State 2",
  ];

  states.forEach((state) => {
    const option = document.createElement("option");
    option.value = state.substring(0, 2).toUpperCase();
    option.textContent = state;
    stateSelect.appendChild(option);
  });
}

function loadCities() {
  citySelect.disabled = false;
  citySelect.style.pointerEvents = "auto";
  const selectedCountryCode = countrySelect.value;
  const selectedStateCode = stateSelect.value;
  // console.log(selectedCountryCode, selectedStateCode);
  citySelect.innerHTML = "<option>Select City</option>";

  fetch(
    `${config.cURL}/${selectedCountryCode}/states/${selectedStateCode}/cities`,
    { headers: { "X-CSCAPI-KEY": config.cKey } }
  )
    .then((response) => response.json())
    .then((data) => {
      // console.log(data);
      data.forEach((city) => {
        const option = document.createElement("option");
        option.value = city.name;
        option.textContent = city.name;
        citySelect.appendChild(option);
      });
    })
    .catch((error) => {
      console.error("Error loading cities:", error);
      loadSampleCities(selectedStateCode);
    });
}

function loadSampleCities(stateCode) {
  const sampleCities = {
    CA: ["Los Angeles", "San Francisco", "San Diego", "Sacramento"],
    TX: ["Houston", "Dallas", "Austin", "San Antonio"],
    MA: ["Mumbai", "Pune", "Nagpur", "Nashik"],
    ON: ["Toronto", "Ottawa", "Mississauga", "Hamilton"],
    NS: ["Sydney", "Newcastle", "Wollongong", "Central Coast"],
    TO: ["Tokyo", "Yokohama", "Osaka", "Nagoya"],
    BA: ["Munich", "Nuremberg", "Augsburg", "Regensburg"],
    ID: ["Paris", "Marseille", "Lyon", "Toulouse"],
    SP: ["São Paulo", "Campinas", "Santos", "São José dos Campos"],
    ME: ["Mexico City", "Guadalajara", "Monterrey", "Puebla"],
  };

  const cities = sampleCities[stateCode] || [
    "Sample City 1",
    "Sample City 2",
    "Sample City 3",
  ];

  cities.forEach((city) => {
    const option = document.createElement("option");
    option.value = city;
    option.textContent = city;
    citySelect.appendChild(option);
  });
}

citySelect.addEventListener("change", async function () {
  const selectedCity = this.value;
  weatherDisplayDiv.innerHTML = loader();
  const weatherInfo = await getWeather(selectedCity);
  console.log(weatherInfo);
  displayWeatherInfo(weatherInfo);
});

const getWeather = async (cityName, units = "metric") => {
  const apiEndPoint = `${config.wURL}weather?q=${cityName}&appid=${config.wKey}&units=${units}`;

  const response = await fetch(apiEndPoint);
  if (response.status != 200) {
    throw new Error(`Something went wrong, status code: ${response.status}`);
  }

  const weather = await response.json();
  return weather;
};

const tempCard = (val, unit = "cel") => {
  const flag = unit == "far" ? "°F" : "°C";
  return `<h6 class="card-subtitle mb-2 ${unit}">${val.temp} ${flag}</h6>
    <p class="card-text"><b>Feels Like:</b> ${val.feels_like} ${flag}</p>
    <p class="card-text"><b>Max Temp:</b> ${val.temp_max} ${flag}</p>
    <p class="card-text"><b>Min Temp:</b> ${val.temp_min} ${flag}</p>
    `;
};

const getDateTime = (unixTimeStamp) => {
  const milliSeconds = unixTimeStamp * 1000;

  const dateObject = new Date(milliSeconds);

  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  const dateFormate = dateObject.toLocaleDateString("en-US", options);
  return dateFormate;
};

const displayWeatherInfo = (data) => {
  const weatherwidget = `<div class="d-flex justify-content-between card-container">
    <div class="card card1">
        <div class="card-body">
            <h5 class="card-title">${data.name}, ${data.sys.country}</h5>
            <p>${getDateTime(data.dt)}</p>
            <div class="mb-1" id="tempcard">${tempCard(data.main)}</div>
            ${data.weather
              .map(
                (
                  w
                ) => `<div class="condition-img"><span><b>Main:</b> ${w.main}</span> <img src="https://openweathermap.org/img/wn/${w.icon}.png" alt="${w.description}" class="iconImg"></div>
            <p><b>Description:</b> ${w.description}</p>
        </div>`
              )
              .join("")}
    </div>

    <div class="card card2">
        <div class="card-body">
            <p><b>Humidity:</b> ${data.main.humidity}%
                <span class="float-end units"><a href="#" class="unitlink active" data-unit="cel">°C</a><a href="#" class="unitlink" data-unit="far">°F</a></span>
            </p>
            <p><b>Pressure:</b> ${data.main.pressure} hPa</p>
            <p><b>Wind Speed:</b> ${data.wind.speed} Km/h</p>
            <p><b>Sea Level:</b> ${data.main.sea_level} hPa</p>
            <p><b>Ground Level:</b> ${data.main.grnd_level} hPa</p>
        </div>
    </div>
</div>`;

  weatherDisplayDiv.innerHTML = weatherwidget;

  document.querySelectorAll(".unitlink").forEach((link) => {
    link.addEventListener("click", async (e) => {
      e.preventDefault();
      const selectedCity = citySelect.value || data.name; // use selected city or device location city

      const unitValue = e.target.getAttribute("data-unit");
      const unitFlag = unitValue === "far" ? "imperial" : "metric";

      try {
        const weatherInfo = await getWeather(selectedCity, unitFlag);
        const weatherTemp = tempCard(weatherInfo.main, unitValue);

        document.querySelector("#tempcard").innerHTML = weatherTemp;

        // Activate the selected unit link
        document.querySelectorAll(".unitlink").forEach((link) => {
          link.classList.remove("active");
        });
        e.target.classList.add("active");
      } catch (error) {
        console.error("Error fetching weather:", error);
        alert(
          "Unable to fetch weather data. Please check your internet connection."
        );
      }
    });
  });
};

const loader = () => {
  return `<div class="loader">
    <div class="spinner-grow text-danger" role="status">
        <span class="visually-hidden">Loading...</span>
    </div>
    <p class="mt-3">Loading weather data...</p>
    </div>`;
};

window.onload = async function () {
  loadCountries(); // load the list of countries

  // Check if geolocation is available in the browser
  if ("geolocation" in navigator) {
    // get the user's current location
    navigator.geolocation.getCurrentPosition(
      async function (position) {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        locationStatus.innerHTML =
          '<i class="fas fa-check-circle"></i> Location detected';

        // Fetch weather information based on the user's location
        try {
          const weatherInfo = await getWeatherByCoordinates(
            latitude,
            longitude
          );
          displayWeatherInfo(weatherInfo);
        } catch (error) {
          console.error("Error fetching weather by Coordinates:", error);
          locationStatus.innerHTML =
            '<i class="fas fa-exclamation-triangle"></i> Could not load weather data';
        }
      },
      function (error) {
        console.error("Geolocation error:", error);
        locationStatus.innerHTML =
          '<i class="fas fa-exclamation-triangle"></i> Location access denied';
      }
    );
  } else {
    // Geolocation is not available in the browser, handle this case
    console.log("Geolocation is not available in this browser.");
    locationStatus.innerHTML =
      '<i class="fas fa-exclamation-triangle"></i> Location services not available';
  }

  // Add event listeners for dropdowns
  countrySelect.addEventListener("change", loadStates);
  stateSelect.addEventListener("change", loadCities);
};

async function getWeatherByCoordinates(latitude, longitude, units = "metric") {
  const apiEndPoint = `${config.wURL}weather?lat=${latitude}&lon=${longitude}&appid=${config.wKey}&units=${units}`;
  const response = await fetch(apiEndPoint);

  if (response.status !== 200) {
    throw new Error(`Something went wrong, status code: ${response.status}`);
  }

  const weather = await response.json();
  return weather;
}
