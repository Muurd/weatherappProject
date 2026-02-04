const express = require("express");
const dotenv = require('dotenv')
dotenv.config()
const cors = require("cors");
const { default: axios } = require("axios");
const { default: mongoose } = require("mongoose");
const app = express();
const PORT = 5000;
const authRoutes = require('./routes/User.routes')
const AuthorizationMiddlware = require('./middlewares/Auth.middlware')

app.use(cors());
app.use(express.json());
app.use('/api/auth',authRoutes);

app.get("/api/weather", AuthorizationMiddlware, async (req, res) => {
  try {
    const { city } = req.query;
    if (!city) return res.status(400).json({ error: "City is required" });

    const geo = await axios.get("https://geocoding-api.open-meteo.com/v1/search", {
      params: { name: city, count: 1, language: "en", format: "json" }
    });

    if (!geo.data.results || geo.data.results.length === 0)
      return res.status(404).json({ error: "City not found" });

    const { longitude, latitude, name, country } = geo.data.results[0];

    const weatherRes = await axios.get("https://api.open-meteo.com/v1/forecast", {
      params: {
        latitude,
        longitude,
        hourly: "temperature_2m,weathercode,uv_index,precipitation,is_day",
        daily: "temperature_2m_max,temperature_2m_min,weathercode,precipitation_sum,uv_index_max",
        current: "relative_humidity_2m,temperature_2m,weather_code,wind_direction_10m,windspeed_10m,apparent_temperature,precipitation_probability,is_day,cloud_cover",
        timezone: "auto"
      }
    });

    const degToCompass = (deg) => {
      const directions = ["North", "North East", "East", "South east", "South", "South West", "West", "North West"];
      return directions[Math.round(deg / 45) % 8]
    }

    const currentData = weatherRes.data.current;
    const hourlyData = weatherRes.data.hourly;

    const currentHourISO = new Date(currentData.time).toISOString().slice(0, 13) + ":00";
    const startIndex = hourlyData.time.findIndex(t => t.startsWith(currentHourISO));

    const hourlyForecast = startIndex !== -1 ? {
      time: hourlyData.time.slice(startIndex + 2),
      temperature_2m: hourlyData.temperature_2m.slice(startIndex + 2),
      weathercode: hourlyData.weathercode.slice(startIndex + 2),
      uv_index: hourlyData.uv_index.slice(startIndex + 2),
      precipitation: hourlyData.precipitation.slice(startIndex + 2),
      is_day: hourlyData.is_day.slice(startIndex + 2)
    } : {
      time: [],
      temperature_2m: [],
      weathercode: [],
      uv_index: [],
      precipitation: [],
      is_day: []
    };

    res.json({
      city: name,
      country,
      longitude,
      latitude,
      humidity: currentData.relative_humidity_2m,
      temperature: currentData.temperature_2m,
      weather_code: currentData.weather_code,
      time: new Date(currentData.time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      winddirection: degToCompass(currentData.wind_direction_10m),
      windspeed: currentData.windspeed_10m,
      FeelslikeTemp: currentData.apparent_temperature,
      ChanceOfRain: currentData.precipitation_probability,
      cloud_cover: currentData.cloud_cover,
      uvIndex: hourlyData.uv_index[startIndex] || 0,
      isday: currentData.is_day,
      dailyForecast: weatherRes.data.daily,
      hourlyForecast
    });

  } catch (err) {
    console.error("Error fetching data:", err.message);
    res.status(500).json({ error: "Failed to fetch weather data" });
  }
});
app.get("/api/locations",AuthorizationMiddlware, async (req, res) => {
  const { query } = req.query;
  if (!query) return res.status(400).json({ error: "Query is required" });

  try {
    const geoRes = await axios.get("https://geocoding-api.open-meteo.com/v1/search", {
      params: {
        name: query,
        count: 5,        
        language: "en",
        format: "json",
      },
    });

    res.json(geoRes.data.results || []); 
  } catch (err) {
    console.error("Error fetching locations:", err.message);
    res.status(500).json({ error: "Failed to fetch locations" });
  }
});

app.get("/api/air",  AuthorizationMiddlware, async (req, res) => {
  try {
    const { city } = req.query;
    if (!city) return res.status(400).json({ error: "City is required" });

    const geoRes = await axios.get("https://geocoding-api.open-meteo.com/v1/search", {
      params: { name: city, count: 1, language: "en", format: "json" },
    });

    if (!geoRes.data.results || geoRes.data.results.length === 0)
      return res.status(404).json({ error: "City not found" });

    const { latitude, longitude } = geoRes.data.results[0];

    const airRes = await axios.get("https://air-quality-api.open-meteo.com/v1/air-quality", {
      params: {
        latitude,
        longitude,
        hourly: "pm10,pm2_5",
        timezone: "auto",
      },
    });

    const hourly = airRes.data.hourly;
    if (!hourly || !hourly.time) {
      return res.status(404).json({ error: "Air quality data not available" });
    }

    const pm10 = hourly.pm10.find((v) => v !== null) ?? null;
    const pm25 = hourly.pm2_5.find((v) => v !== null) ?? null;

    res.json({ pm10, pm25 });
  } catch (err) {
    console.error("Error fetching air quality:", err.message);
    res.status(500).json({ error: "Failed to fetch air quality" });
  }
});


mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('connection to MongoDb is succesful'))
    .catch(() => console.log('Error,Failed to connect to the database'))


app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
