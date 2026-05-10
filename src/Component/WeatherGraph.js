import { useEffect, useState } from "react";
import axios from "axios";
import { WEATHER_API_KEY } from "../Server/weatherConfig";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import "../Style/WeatherGraph.css";

function WeatherGraph() {
  const [data, setData] = useState([]);

  const [activeMetric, setActiveMetric] = useState("temp");

  const metrics = {
    temp: {
      label: "Temperature",
      color: "#ffb347",
      unit: "°F",
    },

    humidity: {
      label: "Humidity",
      color: "#4ade80",
      unit: "%",
    },

    pressure: {
      label: "Pressure",
      color: "#a78bfa",
      unit: "hPa",
    },

    wind: {
      label: "Wind",
      color: "#38bdf8",
      unit: "m/s",
    },

    clouds: {
      label: "Clouds",
      color: "#ffffff",
      unit: "%",
    },
  };

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const res = await axios.get(
          `https://api.openweathermap.org/data/2.5/forecast?q=Nairobi&units=imperial&appid=${WEATHER_API_KEY}`
        );

        const formatted = res.data.list.map((item) => ({
          time: new Date(item.dt * 1000).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),

          temp: item.main.temp,
          humidity: item.main.humidity,
          pressure: item.main.pressure,
          wind: item.wind.speed,
          clouds: item.clouds.all,
        }));

        setData(formatted);
      } catch (err) {
        console.error(err);
      }
    };

    fetchWeather();
  }, []);

  return (
    <div className="graph-card">
      <div className="graph-header">
        <h2>Weather Forecast</h2>
        <p>Live Nairobi weather analytics</p>
      </div>

      {/* Metric Buttons */}
      <div className="metric-buttons">
        {Object.keys(metrics).map((key) => (
          <button
            key={key}
            className={`metric-btn ${
              activeMetric === key ? "active" : ""
            }`}
            onClick={() => setActiveMetric(key)}
          >
            {metrics[key].label}
          </button>
        ))}
      </div>

      <div className="graph-wrapper">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#ffffff22"
            />

            <XAxis
              dataKey="time"
              stroke="#d6e4ff"
              tick={{ fill: "#d6e4ff", fontSize: 12 }}
            />

            <YAxis
              stroke="#d6e4ff"
              tick={{ fill: "#d6e4ff", fontSize: 12 }}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#1f2f56",
                border: "none",
                borderRadius: "12px",
                color: "#fff",
              }}
            />

            <Line
              type="monotone"
              dataKey={activeMetric}
              stroke={metrics[activeMetric].color}
              strokeWidth={4}
              dot={false}
              name={`${metrics[activeMetric].label} (${metrics[activeMetric].unit})`}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default WeatherGraph;
