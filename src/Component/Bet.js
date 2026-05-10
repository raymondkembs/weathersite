import { useState, useEffect } from "react";
import "../Style/Bet.css";
import DaysGrid from "./DaysGrid";
import { WEATHER_API_KEY } from "../Server/weatherConfig";
import { db, auth } from "../firebase";
import axios from "axios";
import HistoryCard from "./HistoryCard"; 
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  onSnapshot,
  doc,
  getDoc,
  updateDoc,
  setDoc
} from "firebase/firestore";

function Bet() {
  const [weather, setWeather] = useState(null);
  const [points, setPoints] = useState(0);
  const [odds, setOdds] = useState(2.5);
  const [betData, setBetData] = useState({
  temperature: { value: "", odds: 2.5 },
  wind: { value: "", odds: 1.8 },
  humidity: { value: "", odds: 3.1 },
  pressure: { value: "", odds: 2.1 },
  cloud: { value: "", odds: 4.0 },
});
const [duration, setDuration] = useState(null); // in minutes
const [betHistory, setBetHistory] = useState([]);
const [balance, setBalance] = useState(90); // default starting balance
const [coords, setCoords] = useState({ latitude: null, longitude: null });



//   const possibleWin = points * odds;

  const handlePointsChange = (e) => {
    setPoints(Number(e.target.value));
  };
 
const handleSubmit = async (e) => {
  e.preventDefault();

  if (!points || points <= 0) {
    alert("Enter valid points");
    return;
  }

  if (points > balance) {
    alert("Insufficient balance");
    return;
  }

  if (!duration) {
    alert("Select duration");
    return;
  }

  const bet = {
    betData,
    points,
    possibleWin,
    duration,
    createdAt: serverTimestamp(),
    status: "pending",
  };

  try {
  await addDoc(collection(db, "bets"), {
    ...bet,
    userId: auth.currentUser.uid,
  });

  const newBalance = balance - points;

  setBalance(newBalance);

  await updateDoc(
    doc(db, "users", auth.currentUser.uid),
    {
      balance: newBalance,
    }
  );

  // reset form
  setPoints(0);
  setDuration(null);

  setBetData({
    temperature: { value: "", odds: 2.5 },
    wind: { value: "", odds: 1.8 },
    humidity: { value: "", odds: 3.1 },
    pressure: { value: "", odds: 2.1 },
    cloud: { value: "", odds: 4.0 },
  });

} catch (err) {
  console.error(err);
}
};

 
const handleOdds = (key, odds) => {
  setBetData((prev) => ({
    ...prev,
    [key]: {
      ...prev[key],
      odds,
    },
  }));
};

const possibleWin = Object.values(betData).reduce(
  (acc, item) => acc + (item.value ? item.value * item.odds : 0),
  0
);


 const handleChange = (key, value, actual) => {
  const prediction = Number(value);

  // If you want odds calculation:
  const odds = actual !== undefined ? calculateOdds(actual, prediction) : betData[key].odds;

  setBetData((prev) => ({
    ...prev,
    [key]: {
      ...prev[key],
      value: prediction,
      odds
    },
  }));
};



const calculateOdds = (actual, prediction) => {
  if (!prediction) return 1;
  const diff = Math.abs(actual - prediction);
  if (diff === 0) return 5.0;     // exact match
  if (diff <= 2) return 3.0;      // close
  if (diff <= 5) return 2.0;      // moderate
  return 1.5;                     // far off
};


useEffect(() => {
  navigator.geolocation.getCurrentPosition((pos) => {
    setCoords({
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude
    });
  });
}, []);

useEffect(() => {
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      const res = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${WEATHER_API_KEY}`
      );
      setWeather(res.data);
    });
  }, []);

  

useEffect(() => {
  if (!auth.currentUser) return;

  const q = query(
    collection(db, "bets"),
    where("userId", "==", auth.currentUser.uid)
  );

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const bets = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));
    setBetHistory(bets);
  });

  return () => unsubscribe();
}, []);


useEffect(() => {
  const fetchBalance = async () => {
    if (!auth.currentUser) return;

    const userRef = doc(db, "users", auth.currentUser.uid);

    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      setBalance(userSnap.data().balance);
    } else {
      // create new user with default balance
      await setDoc(userRef, {
        balance: 90,
      });

      setBalance(90);
    }
  };

  fetchBalance();
}, []);

  return (
    <div className="extra-section">
      <div className="glass-container">

        {/* Days */}
        <DaysGrid/> 

        {/* Top */}
        <div className="top-grid">

          <div className="glass-card">
            <h3>Session Duration</h3>

            <div className="time-options"> 
                    {[20, 30, 40, 50].map((min) => (
                        <button
                          key={min}
                          className={`duration-btn ${duration === min ? "active" : ""}`}
                          onClick={() => setDuration(min)}
                          >
                          {min} min
                        </button>
                    ))} 
 
            </div>
          </div>

          <div className="glass-card">
            <h3>Balance & Points</h3>

            <div className="balance-points">
              <p>
                Balance
                <span>{balance}</span>
              </p>

              <label>
                Points
                <input
                  type="number"
                  placeholder="Enter points"
                  value={points}
                  onChange={handlePointsChange}
                />
              </label>
            </div>
          </div>

        </div>

        {/* Prediction Layout */}
        <div className="prediction-layout">

          {/* LEFT */}
          <div className="glass-card weather-cards">
            <div className="weather-header">
              <h3>Weather Predictions</h3>
              <p>Forecast betting analytics</p>
            </div>

            <div className="weather-table">

              <div className={`weather-row ${betData.temperature.value ? "active-row" : ""}`}>
                <span>Temperature</span>
                <span>{weather?.main.temp} °C</span>
                <input
                    type="number"
                    value={betData.temperature.value}
                    onChange={(e) => handleChange("temperature", e.target.value, weather?.main.temp)}
                    placeholder="Prediction"
                />
                <button
                    className="odds-btn"
                >
                    {betData.temperature.odds.toFixed(1)}x
                </button>
              </div> 
              

              <div className={`weather-row ${betData.wind.value ? "active-row" : ""}`}>
                <span>Wind</span>
                <span>{weather?.wind.speed} m/s</span>

                <input
                    type="number"
                    placeholder="Prediction"
                    value={betData.wind.value}
                    onChange={(e) => handleChange("wind", e.target.value, weather?.wind.speed)}
                />

                <button
                    className="odds-btn" 
                >
                    {betData.wind.odds.toFixed(1)}x
                </button>
                </div>

              <div className={`weather-row ${betData.humidity.value ? "active-row" : ""}`}>
                <span>Humidity</span>
                <span>{weather?.main.humidity}%</span>

                <input
                    type="number"
                    placeholder="Prediction"
                    value={betData.humidity.value}
                    onChange={(e) => handleChange("humidity", e.target.value, weather?.main.humidity)}
                />

                <button
                    className="odds-btn" 
                >
                     {betData.humidity.odds.toFixed(1)}x
                </button>
                </div>

              <div className={`weather-row ${betData.pressure.value ? "active-row" : ""}`}>
                <span>Pressure</span>
                <span>{weather?.main.pressure} hPa</span>

                <input
                    type="number"
                    placeholder="Prediction"
                    value={betData.pressure.value}
                    onChange={(e) => handleChange("pressure", e.target.value, weather?.main.pressure)}
                />

                <button
                    className="odds-btn" 
                >
                    {betData.pressure.odds.toFixed(1)}x
                </button>
                </div>

              <div className={`weather-row ${betData.cloud.value ? "active-row" : ""}`}>
                <span>Cloud Cover</span>
                <span>{weather?.clouds.all}%</span>

                <input
                    type="number"
                    placeholder="Prediction"
                    value={betData.cloud.value}
                    onChange={(e) => handleChange("cloud", e.target.value, weather?.clouds.all)}
                />

                <button
                    className="odds-btn" 
                >
                    {betData.cloud.odds.toFixed(1)}x
                </button>
                </div>

            </div>
          </div>

          {/* RIGHT */}
          <div className="glass-card summary-card">

            <div className="possible-win">
              <p>Possible Win</p>
              <span>{possibleWin.toFixed(2)} pts</span>
            </div>

            <form onSubmit={handleSubmit}> 
                <button type="submit" className="submit-btn">Submit Prediction</button>
            </form>
 
          </div>

          {/* History container */}
           <div className="history-container">
                
                {betHistory.map((bet, idx) => (
                    <HistoryCard 
                      key={idx} 
                      bet={bet} 
                      latitude={coords.latitude}
                      longitude={coords.longitude} 
                    />
                ))}
            </div>


        </div>

      </div>
    </div>
  );
}

export default Bet;