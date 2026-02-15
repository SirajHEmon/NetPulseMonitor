import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import StatusIndicator from './components/StatusIndicator';
import UptimeCard from './components/UptimeCard';
import ConnectionQuality from './components/ConnectionQuality';
import MonitoringInfo from './components/MonitoringInfo';
import LatencyChart from './components/LatencyChart';
import SpeedChart from './components/SpeedChart';
import SpeedControl from './components/SpeedControl';
import OutageLog from './components/OutageLog';
import ActivityTimeline from './components/ActivityTimeline';
import SessionPanel from './components/SessionPanel';
import NotificationBell from './components/NotificationBell';
import FAQSection from './components/FAQSection';
import './App.css';

const API = 'http://localhost:3000/api';

function App() {
  const [statusData, setStatusData] = useState({ online: true, latency: 0, history: [] });
  const [outages, setOutages] = useState([]);
  const [stats, setStats] = useState({ uptimePercentage: 100, totalChecks: 0 });
  const [speedHistory, setSpeedHistory] = useState([]);
  const [clock, setClock] = useState(new Date());

  const fetchData = async () => {
    try {
      const [statusRes, outagesRes, statsRes, speedRes] = await Promise.all([
        axios.get(`${API}/status`),
        axios.get(`${API}/outages`),
        axios.get(`${API}/stats`),
        axios.get(`${API}/speed-history`),
      ]);
      setStatusData(statusRes.data);
      setOutages(outagesRes.data);
      setStats(statsRes.data);
      setSpeedHistory(speedRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  useEffect(() => {
    fetchData();
    const dataInterval = setInterval(fetchData, 5000);
    const clockInterval = setInterval(() => setClock(new Date()), 1000);
    return () => { clearInterval(dataInterval); clearInterval(clockInterval); };
  }, []);

  return (
    <div className="app-shell">
      {/* Header */}
      <header className="app-header">
        <div className="app-header-left">
          <div className="app-logo">📡</div>
          <div>
            <div className="app-title">NetPulse Monitor</div>
            <div className="app-subtitle">Real-time Internet Health Dashboard</div>
          </div>
        </div>
        <div className="header-right">
          <NotificationBell online={statusData.online} />
          <div className="header-clock">
            <div>{format(clock, 'hh:mm:ss a')}</div>
            <div className="header-date">{format(clock, 'EEEE, MMM dd, yyyy')}</div>
          </div>
        </div>
      </header>

      {/* Stat Cards */}
      <div className="stats-grid">
        <StatusIndicator
          online={statusData.online}
          uptimePercentage={stats.uptimePercentage}
          latency={statusData.latency}
        />
        <UptimeCard uptimePercentage={stats.uptimePercentage} />
        <ConnectionQuality latency={statusData.latency} />
        <MonitoringInfo totalChecks={stats.totalChecks} />
      </div>

      {/* Filterable Activity Timeline (replaces UptimeBar) */}
      <ActivityTimeline />

      {/* Charts */}
      <div className="charts-grid">
        <LatencyChart data={statusData.history} />
        <SpeedChart data={speedHistory} />
      </div>

      {/* Speed Control + Outage Log */}
      <div className="charts-grid">
        <SpeedControl
          onTestComplete={fetchData}
          lastSpeed={speedHistory.length > 0 ? speedHistory[speedHistory.length - 1] : null}
          speedHistory={speedHistory}
        />
        <OutageLog outages={outages} />
      </div>

      {/* Session Panel */}
      <SessionPanel />

      {/* FAQ / Info */}
      <FAQSection />
    </div>
  );
}

export default App;
