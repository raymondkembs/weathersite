import { useState } from "react";
import "../Style/Bet.css";
import "../Style/DaysGrid.css";

function DaysGrid() {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Get today's day index
  const todayIndex = new Date().getDay();

  // Set current day dynamically
  const [activeDay, setActiveDay] = useState(days[todayIndex]);

  return (
    <div className="days-grid">
      {days.map((day) => (
        <button
          key={day}
          className={`day ${activeDay === day ? "active" : ""}`}
          onClick={() => setActiveDay(day)}
        >
          {day}
        </button>
      ))}
    </div>
  );
}

export default DaysGrid;