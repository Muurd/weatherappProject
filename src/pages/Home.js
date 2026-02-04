import axios from "axios";
import React, { useState } from "react";
import './scrollbar.css'
function Home() {
    const [Weather, setWeather] = useState(null);
    const [Location, setLocation] = useState('');
    const [city, setCity] = useState(null);
    const [country, setCountry] = useState(null);
    const [temp, setTemp] = useState(null);
    const [weatherImg, setWeatherImg] = useState("/cloudybg.jpg");
    const [humidity, setHumidity] = useState(null);
    const [time, setTime] = useState(null);
    const [windDirection, setwindDirection] = useState(null);
    const [windspeed, setWindspeed] = useState(0);
    const [uvIndex, setUvIndex] = useState(null);
    const [feelslike, setFeelslike] = useState(null);
    const [ChanceOfRain, setChanceOfRain] = useState(null);
    const [pm25, setPm25] = useState(null);
    const [pm10, setPm10] = useState(null);
    const [cloudCover,setCloudCover] = useState(null);
    const [Daily, setDaily] = useState({
        time: [],
        temperature_2m_max: [],
        temperature_2m_min: [],
        weathercode: []
    });
    const [hourly, setHourly] = useState({
        time: [],
        temperature_2m: [],
        weathercode: [],
        uv_index: [],
        precipitation: [],
        is_day: []
    });
    const [suggestions, setSuggestions] = useState([]);
    /*
const geocoder = async () => {
    try {
        const response = await axios.get(`http://api.openweathermap.org/geo/1.0/direct?q=${Location}&limit=1&appid=${apiKey}`)
        if (response.data.length === 0) {
            setError("Location not found");
            return;
        }
        setlat(response.data[0].lat)
        setLon(response.data[0].lon)
    } catch (error) {
        console.log(error)
    }
}
*/
    const getWeatherBg = (code, dayy) => {
        if (dayy === 0) {
            if ([0, 1].includes(code)) return "/clearnight.jpg";
            if (code === 2) return "/partlycloudynight.jpg";
            if (code === 3) return "/cloudynight.jpg"
        }
        if ([0, 1].includes(code)) return "/sunnybg.jpg";
        if (code === 2) return "/partlycloudybg.jpg";
        if (code === 3) return "/cloudybg.jpg";
        if ([51, 53, 55, 61, 63, 65, 80, 81, 82, 73].includes(code)) return "/rainybg.jpg";
        if ([95, 96, 99].includes(code)) return "/thunderstrormbg.jpg";
        if ([45, 48].includes(code)) return "/fogbg.jpg";
        return "/cloudybg.jpg";
    }

    console.log('Hourly is_day array:', hourly.is_day);
    console.log('Hourly weathercode array:', hourly.weathercode);


    const getWeatherLogo = (code, dayy) => {
        code = code ?? 3;
        const isDay = Number(dayy) === 1;
        if (!isDay) {
            if ([0, 1].includes(code)) return "/clearnight.png";
            if (code === 2) return "/partlycloudynight.png";
            if (code === 3) return "/cloudy.png";
            if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return "/rain.png";
            if ([71, 73, 75, 77, 85, 86].includes(code)) return "/snow.png";
            if ([95, 96, 99].includes(code)) return "/thunderstorm.png";
            if ([45, 48].includes(code)) return "/fog.png";
        }
        if ([0, 1].includes(code)) return "/sun.png";
        if (code === 2) return "/cloud.png";
        if (code === 3) return "/cloudy.png";
        if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return "/rain.png";
        if ([71, 73, 75, 77, 85, 86].includes(code)) return "/snow.png";
        if ([95, 96, 99].includes(code)) return "/thunderstorm.png";
        if ([45, 48].includes(code)) return "/fog.png";

        return "/cloudy.png";
    };


    const getDayLabel = (dateStr) => {
        const today = new Date();
        const date = new Date(dateStr);
        today.setHours(0, 0, 0, 0);
        date.setHours(0, 0, 0, 0);

        const diffDays = Math.round(
            (date - today) / (1000 * 60 * 60 * 24)
        );

        if (diffDays === 0) return "Today";
        if (diffDays === 1) return "Tomorrow";

        return date.toLocaleDateString("en-US", { weekday: "long" });
    };

    const getHourlyFromNow = () => {
        if (!hourly.time || hourly.time.length === 0) return { time: [], temperature_2m: [], weathercode: [] };

        const now = new Date();
        const localHourStr = now.getFullYear() + '-' +
            String(now.getMonth() + 1).padStart(2, '0') + '-' +
            String(now.getDate()).padStart(2, '0') + 'T' +
            String(now.getHours()).padStart(2, '0') + ':00';

        const startIndex = hourly.time.findIndex(t => t.startsWith(localHourStr));
        const endIndex = startIndex + 24;
        console.log("start index", startIndex);
        console.log("end index", endIndex);

        if (startIndex === -1) return { time: [], temperature_2m: [], weathercode: [] };

        return {
            time: hourly.time.slice(startIndex, endIndex),
            temperature_2m: hourly.temperature_2m.slice(startIndex, endIndex),
            weathercode: hourly.weathercode.slice(startIndex, endIndex),
            precipitation: hourly.precipitation.slice(startIndex, endIndex),
            is_day: hourly.is_day.slice(startIndex, endIndex)
        };
    };

    const hourlyFromNow = getHourlyFromNow();

    const searchAir = async (cityName) => {
        const cityToSearch = cityName || Location;
        const token = localStorage.getItem('token');
        try {
            const response = await axios.get("http://localhost:5000/api/air", {
                params: { city: cityToSearch },
                headers: { Authorization: `Bearer ${token}` }
            })
            setPm10(response.data.pm10);
            setPm25(response.data.pm25);
            console.log("PM10 :", response.data.pm10)
            console.log("PM25 :", response.data.pm25)
        } catch (err) {
            console.log("Error", err);
        }
    }

    const getLocation = async (cityName) => {
        const cityToSearch = cityName || Location;
        const token = localStorage.getItem('token');
        try {
            const response = await axios.get("http://localhost:5000/api/weather", {
                params: { city: cityToSearch },
                headers: { Authorization: `Bearer ${token}` }
            })
            setCity(response.data.city);
            setCountry(response.data.country);
            setTemp(response.data.temperature);
            setWeather(response.data.weather_code)
            setWeatherImg(getWeatherBg(response.data.weather_code, response.data.isday));
            setHumidity(response.data.humidity);
            setTime(response.data.time);
            setwindDirection(response.data.winddirection);
            setChanceOfRain(response.data.ChanceOfRain);
            setUvIndex(response.data.uvIndex);
            setWindspeed(response.data.windspeed);
            setFeelslike(response.data.FeelslikeTemp);
            setDaily(response.data.dailyForecast);
            setHourly(response.data.hourlyForecast);
            setCloudCover(response.data.cloud_cover);
            console.log("hourlyly",response.data.hourlyForecast.time)
        } catch (err) {
            console.log("Error", err);
        }
        searchAir();
    }

    const breakpoints = {
        pm2_5: [
            { cLow: 0.0, cHigh: 12.0, iLow: 0, iHigh: 50 },
            { cLow: 12.1, cHigh: 35.4, iLow: 51, iHigh: 100 },
            { cLow: 35.5, cHigh: 55.4, iLow: 101, iHigh: 150 },
            { cLow: 55.5, cHigh: 150.4, iLow: 151, iHigh: 200 },
            { cLow: 150.5, cHigh: 250.4, iLow: 201, iHigh: 300 },
            { cLow: 250.5, cHigh: 500.4, iLow: 301, iHigh: 500 },
        ],
        pm10: [
            { cLow: 0, cHigh: 54, iLow: 0, iHigh: 50 },
            { cLow: 55, cHigh: 154, iLow: 51, iHigh: 100 },
            { cLow: 155, cHigh: 254, iLow: 101, iHigh: 150 },
            { cLow: 255, cHigh: 354, iLow: 151, iHigh: 200 },
            { cLow: 355, cHigh: 424, iLow: 201, iHigh: 300 },
            { cLow: 425, cHigh: 604, iLow: 301, iHigh: 500 },
        ],
    };

    function calculateAQI(value, pollutant) {
        const bp = breakpoints[pollutant].find(b => value >= b.cLow && value <= b.cHigh);
        if (!bp) return null;
        return Math.round(((bp.iHigh - bp.iLow) / (bp.cHigh - bp.cLow)) * (value - bp.cLow) + bp.iLow);
    }


    const aqiPM25 = calculateAQI(pm25, "pm2_5");
    const aqiPM10 = calculateAQI(pm10, "pm10");

    const overallAQI = Math.max(aqiPM25, aqiPM10);


    const fetchSuggestions = async (query) => {
        if (!query) {
            setSuggestions([]);
            return;
        }
        const token = localStorage.getItem('token');
        try {
            const res = await axios.get("http://localhost:5000/api/locations", {
                params: { query },
                headers: { Authorization: `Bearer ${token}` }
            });

            setSuggestions(res.data);
        } catch (err) {
            console.log(err);
            setSuggestions([]);
        }
    };

    const handleChange = (e) => {
        setLocation(e.target.value);
        fetchSuggestions(e.target.value);
    };

    const handleSelect = (item) => {
        setLocation(item.name);
        setSuggestions([]);
        getLocation(item.name);
    };

    function getAirQualityLabel(aqi) {
        if (aqi === null) return "( Unknown )";
        if (aqi <= 20) return "( Very good )"
        if (aqi <= 50) return "( Good )";
        if (aqi <= 100) return "( Moderate )";
        if (aqi <= 150) return "( Unhealthy for Sensitive Groups )";
        if (aqi <= 200) return "( Unhealthy )";
        if (aqi <= 300) return "( Very Unhealthy )";
        return "( Hazardous )";
    }

    return (
        <div style={{ minHeight: "100vh", alignItems: "center", display: "flex", flexDirection: "column", backgroundColor: "#0d121f", fontFamily: "Trebuchet MS, Helvetica, sans-serif", color: "whitesmoke", letterSpacing: "2px" }}>
            <nav style={{ width: "100%", height: "60px", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "25px", backgroundColor: "#111522", boxSizing: "border-box" }}>
                <div>
                    <ul style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "50px", color: "whitesmoke", listStyleType: "none" }}>
                        <li>Home</li>
                        <li>Weather</li>
                    </ul>
                </div>
                <div>
                    <ul>
                        <form onSubmit={(e) => { e.preventDefault(); getLocation(); }} style={{ display: "flex" }}>
                            <label style={{ margin: "8px", letterSpacing: "2px", fontSize: "15px", color: "whitesmoke" }}>Location</label>
                            <div style={{ position: "relative", width: "275px" }}>
                                <input type="text" placeholder="Enter a city name" style={{ width: "100%", height: "35px", border: "1px solid black", borderRadius: "12px", outline: "none", fontSize: "15px", fontWeight: "bold", boxSizing: "border-box", padding: "10px", backgroundColor: "#181f39", color: "whitesmoke" }} value={Location} onChange={handleChange} />
                                {suggestions.length > 0 && (
                                    <div
                                        style={{ position: "absolute", top: "100%", left: 0, right: 0, backgroundColor: "#161c2f", border: "1px solid #161c2f", borderRadius: "8px", maxHeight: "150px", overflowY: "auto", zIndex: 10 }}>
                                        {suggestions.map((item, index) => (
                                            <div
                                                key={index}
                                                style={{ padding: "8px", cursor: "pointer" }}
                                                onClick={() => handleSelect(item)}
                                            >
                                                {item.name}, {item.country}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                        </form>
                    </ul>
                </div>
            </nav >

            <div style={{ backgroundImage: `url(${weatherImg})`, backgroundPosition: "center 60%", backgroundSize: "cover", width: "97%", height: "250px", margin: "20px", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "40px", boxSizing: "border-box" }}>
                <div>
                    <h1 style={{ fontWeight: "lighter" }}>{[0, 1].includes(Weather) ? "Clear" : Weather === 3 ? "Cloudy" : Weather > 3 && temp <= 0 ? "Snowy" : Weather === 2 ? "Partly cloudy" : [95, 96, 99].includes(Weather) ? "Thunderstorm" : [45, 48].includes(Weather) ? "Fog" : "Rainy"}</h1>
                    <h2>{Math.round(temp)} C</h2>
                    <h3>{country},{city}</h3>
                    <h4>Humidity : {humidity}%</h4>
                </div>
                <div>
                    <h4>{time}</h4>
                    <h4>Wind direction : {windDirection}</h4>
                </div>
            </div>
            <div className="hourly-scroll" style={{ width: "97%", minHeight: "100px", backgroundColor: "#161c2f", borderRadius: "8px", display: "flex", justifyContent: "flex-start", alignItems: "center", overflowX: "auto", gap: "50px", padding: "10px", boxSizing: "border-box" }}>
                {hourly?.time?.slice(0, 24).map((item, index) => (
                    <div key={index} style={{ borderRight: "" }}>
                        <img src={getWeatherLogo(hourly?.weathercode[index], hourly?.is_day[index])} height={"50px"} width={"50px"} alt="weather-logo" />
                        <p style={{ margin: "0", padding: "0" }}>{item.slice(11, 16)}</p>
                        <p style={{ margin: "0", padding: "0" }}>{Math.round(hourly?.temperature_2m[index])}°C</p>
                        <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center" }}>
                            <p>{Math.min(Math.round(hourly?.precipitation[index] * 20), 100)}%</p>
                            <img src="/perciplogo.png" width={"15px"} height={"15px"}></img>
                        </div>
                    </div>
                ))}
            </div>
            <h4 style={{ color: "gray" }}>Next days forecast :</h4>
            <div
                style={{ width: "90%", display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap" }}>
                <div style={{ minHeight: "500px", width: "350px", backgroundColor: "#161c2f", borderRadius: "8px", color: "gray", padding: "20px", boxSizing: "border-box", margin: "10px" }}>
                    <h4>Weekly Forecast</h4>
                    {Daily?.time?.map((item, index) => (
                        <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", borderBottom: "1px solid gray" }} key={index}>
                            <p>{getDayLabel(item)}</p>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px", width: "100px" }}>
                                <img src={getWeatherLogo(Daily.weathercode[index], 1)} width={"30px"} height={"30px"} alt="weather-logo"></img>
                                <h4>{[0, 1].includes(Daily.weathercode[index]) ? "Clear" : Daily.weathercode[index] === 3 ? "Cloudy" : Daily.weathercode[index] > 3 && Daily.temperature_2m_min[index] <= 0 ? "Snowy" : Daily.weathercode[index] === 2 ? "Partly cloudy" : [95, 96, 99].includes(Daily.weathercode[index]) ? "Thunderstorm" : [45, 48].includes(Daily.weathercode[index]) ? "Fog" : "Rainy"}</h4>
                            </div>
                            <h4>{Math.round(Daily.temperature_2m_max[index])}/{Math.round(Daily.temperature_2m_min[index])}</h4>
                            <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                                <p>{Math.min(Math.round(Daily?.precipitation_sum[index] * 20), 100)}%</p>
                                <img src="/perciplogo.png" width={"20px"} height={"15px"} alt="percipitatino"></img>
                            </div>
                        </div>
                    ))}
                </div>
                <div style={{ height: "500px", width: "70%", backgroundColor: "#161c2f", borderRadius: "8px", display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "center", padding: "20px", boxSizing: "border-box", margin: "20px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", width: "90%" }}>
                        <h4 style={{ color: "gray" }}>Air Conditions</h4>
                        <h4 style={{ backgroundColor: "#1D63DC", padding: "5px", borderRadius: "12px", boxShadow: "0 10px 30px rgba(0, 0, 0, 0.35)", fontWeight: "lighter" }}>See more</h4>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", width: "90%" }}>
                        <h2>{overallAQI} {getAirQualityLabel(overallAQI)}</h2>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", width: "90%" }}>
                        <div>
                            <h4 style={{ color: "gray" }}>Feels like :</h4>
                            <h2>{feelslike} C</h2>
                        </div>
                        <div>
                            <h4 style={{ color: "gray" }}>Wind</h4>
                            <h2>{windspeed}km/h</h2>
                        </div>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", width: "90%" }}>
                        <div>
                            <h4 style={{ color: "gray" }}>Chance of rain</h4>
                            <h2>{ChanceOfRain}%</h2>
                        </div>
                        <div>
                            <h4 style={{ color: "gray" }}>uv index</h4>
                            <h2>{uvIndex < 2 ? "Low" : uvIndex > 2 && uvIndex < 5 ? "Moderate" : uvIndex > 5 && uvIndex < 7 ? "High" : uvIndex > 8 && uvIndex < 10 ? "Very High" : uvIndex > 11 ? "Extreme" : ""}</h2>
                        </div>
                        
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", width: "90%" }}>
                        <div>
                            <h4 style={{ color: "gray" }}>Cloud cover</h4>
                             <h2>{cloudCover}%</h2>
                        </div>
                        <div>
                            
                           
                        </div>
                        
                    </div>
                </div>
            </div>

        </div >

    )
}

export default Home;