import { useEffect, useState } from "react";
import "../Style/HistoryCard.css";
import { updateDoc, doc, increment } from "firebase/firestore";
import { WEATHER_API_KEY } from "../Server/weatherConfig";
import axios from "axios";
import { db } from "../firebase";

function HistoryCard({ bet }) {
  const [timeLeft, setTimeLeft] = useState(bet.duration * 60);
  const [coords, setCoords] = useState({ latitude: null, longitude: null });

  const resolveBet = async () => {
    if (!coords.latitude || !coords.longitude) return;

    const res = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?lat=${coords.latitude}&lon=${coords.longitude}&units=metric&appid=${WEATHER_API_KEY}`
    );
    const actual = res.data.main.temp;
    const prediction = bet.betData.temperature.value;
    const diff = Math.abs(actual - prediction);

    const won = diff <= 2;

    await updateDoc(doc(db, "bets", bet.id), {
      status: won ? "won" : "lost"
    });

    if (won) {
      await updateDoc(doc(db, "users", bet.userId), {
        balance: increment(bet.possibleWin)
      });
    }
  };

  useEffect(() => {
  if (!bet.createdAt || !bet.duration) return;

  const createdDate = bet.createdAt.toDate();
  const endTime = createdDate.getTime() + bet.duration * 60000;

  const interval = setInterval(() => {
    const remaining = endTime - Date.now();

    setTimeLeft(Math.max(0, Math.floor(remaining / 1000)));

    if (remaining <= 0) {
      clearInterval(interval);
      resolveBet();
    }
  }, 1000);

  return () => clearInterval(interval);
}, [bet]);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      setCoords({ latitude, longitude });
    });
  }, []);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="history-card">
      <div className="history-header">
        <h4>Bet Summary</h4>
        <span className={`countdown ${timeLeft === 0 ? "ended" : ""}`}>
          ⏳ {formatTime(timeLeft)}
        </span>
      </div>
      <div className="history-body">
        <div className="history-row">
          <span>Duration</span>
          <span>{bet.duration} min</span>
        </div>
        <div className="history-row">
          <span>Points</span>
          <span className="highlight">{bet.points}</span>
        </div>
        <div className="history-row win">
          <span>Possible Win</span>
          <span>{bet.possibleWin.toFixed(2)} pts</span>
        </div>
        <div className="history-row">
          <span>Status</span> 
            <span
              className={
                bet.status === "won"
                  ? "status won"
                  : bet.status === "lost"
                  ? "status lost"
                  : "status pending"
              }
            >
              {bet.status}
            </span> 
        </div>
      </div>
    </div>
  );
}

export default HistoryCard;
