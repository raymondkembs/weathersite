// Dashboard.js
import WeatherGraph from "./WeatherGraph";
import Widget from "./Widget";
import "../Style/Dashboard.css";
import Bet from "./Bet";

function Dashboard() {
  return (
    <div className="dashboard-container">
      <div className="graph-section">
        <WeatherGraph />
      </div>

      <div className="widget-section">
        <Widget />
      </div>
      <div className="extra-section">
         <Bet/>
      </div> 
    </div>
  );
}

export default Dashboard;