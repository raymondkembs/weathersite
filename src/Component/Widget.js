import { useEffect, useState } from "react";
import axios from "axios";
import { WEATHER_API_KEY } from "../Server/weatherConfig";
import { FaMapMarkerAlt } from "react-icons/fa";
import "../Style/Widget.css";

function Widget() {
  const [temp, setTemp] = useState(null);
  const [location, setLocation] = useState("Unknown");

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;

      try {
        const res = await axios.get(
          `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${WEATHER_API_KEY}`
        );

        setTemp(Math.round(res.data.main.temp));
        setLocation(res.data.name);
      } catch (err) {
        console.error("Weather API error:", err);
      }
    });
  }, []);

  return (
    <div className="weather-widget">
      <div className="weather-card">
        <h2 className="temperature">
          {temp !== null ? `${temp}°` : "--"}
        </h2>

        <p className="weather-label">Current Temperature</p>

        <div className="location-badge">
          <FaMapMarkerAlt className="location-icon" />
          <span>{location}</span>
        </div>
      </div>
    </div>
  );
}

export default Widget;