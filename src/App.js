import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import "./App.css";

function App() {
  const [data, setData] = useState([]);
  const [range, setRange] = useState("24h");

  const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwauVBqwE1z8qgE48cumVLrMvWZbEtIa7wooR-XYqie6DZczRcy5c193EMZCp5U0Wdrsw/exec";

  useEffect(() => {
    const fetchData = () => {
      fetch(SCRIPT_URL)
        .then((res) => res.json())
        .then((json) => setData(json))
        .catch((err) => console.error(err));
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  if (data.length === 0) return <div className="loading">Loading...</div>;

  const latest = data[data.length - 1];
  const now = new Date();

  const filteredData = data.filter((item) => {
    const time = new Date(item.Timestamp);

    if (range === "1h") return now - time < 3600000;
    if (range === "24h") return now - time < 86400000;
    if (range === "7d") return now - time < 604800000;

    return true;
  });

  const isOnline =
    Date.now() -
    new Date(latest.Timestamp).getTime() <
    60000;

  return (
    <div className="dashboard">
      <h1>Weather Monitoring Dashboard</h1>

      <div className="status">
        Device Status: {isOnline ? "🟢 Online" : "🔴 Offline"}
      </div>

      <div className="cards">
        <Card title="Temperature" value={latest.Temperature} unit="°C" />
        <Card title="Humidity" value={latest.Humidity} unit="%" />
        {/* Hiding these as they aren't in your Excel sheet */}
        {/* <Card title="Wind Speed" value={latest.wind_speed} unit="km/h" /> */}
        {/* <Card title="Rainfall" value={latest.rainfall} unit="mm" /> */}
        {/* <Card title="Pressure" value={latest.pressure} unit="hPa" /> */}
        {/* <Card title="UV Index" value={latest.uv} unit="" /> */}
      </div>

      <div className="filter">
        <select onChange={(e) => setRange(e.target.value)}>
          <option value="1h">Last 1 Hour</option>
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
        </select>
      </div>

      <div className="chart">
        <h2>Temperature Trend</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={filteredData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="Timestamp" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="Temperature" stroke="#00c2ff" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function Card({ title, value, unit }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <p>
        {value} {unit}
      </p>
    </div>
  );
}

export default App;
