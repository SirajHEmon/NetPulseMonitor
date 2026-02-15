import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const API = 'http://localhost:3000/api';
const STORAGE_KEY = 'netpulse_sessions';
const CURRENT_SESSION_KEY = 'netpulse_current_session';

const formatDuration = (ms) => {
    if (!ms || ms < 0) return '0s';
    const totalSeconds = Math.floor(ms / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const parts = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    parts.push(`${seconds}s`);
    return parts.join(' ');
};

const formatTime = (ts) => {
    if (!ts) return '—';
    return new Date(ts).toLocaleString();
};

const SessionPanel = () => {
    const [sessionStart, setSessionStart] = useState(null);
    const [elapsed, setElapsed] = useState(0);
    const [serverStats, setServerStats] = useState(null);
    const [pastSessions, setPastSessions] = useState([]);
    const [showPast, setShowPast] = useState(false);
    const latestStatsRef = useRef(null);

    // Initialize or restore session
    useEffect(() => {
        let saved = localStorage.getItem(CURRENT_SESSION_KEY);
        if (saved) {
            saved = JSON.parse(saved);
            setSessionStart(saved.startTime);
        } else {
            const now = Date.now();
            localStorage.setItem(CURRENT_SESSION_KEY, JSON.stringify({ startTime: now }));
            setSessionStart(now);
        }

        // Load past sessions
        const past = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        setPastSessions(past);
    }, []);

    // Live timer
    useEffect(() => {
        if (!sessionStart) return;
        const interval = setInterval(() => {
            setElapsed(Date.now() - sessionStart);
        }, 1000);
        return () => clearInterval(interval);
    }, [sessionStart]);

    // Fetch server stats
    useEffect(() => {
        const fetch = async () => {
            try {
                const res = await axios.get(`${API}/session-stats`);
                setServerStats(res.data);
                latestStatsRef.current = res.data;
            } catch (err) {
                console.error('Error fetching session stats:', err);
            }
        };
        fetch();
        const interval = setInterval(fetch, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleNewSession = () => {
        // Save current session to history
        const current = {
            startTime: sessionStart,
            endTime: Date.now(),
            duration: Date.now() - sessionStart,
            stats: latestStatsRef.current
        };
        const past = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        past.unshift(current);
        const trimmed = past.slice(0, 5);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
        setPastSessions(trimmed);

        // Start new session
        const now = Date.now();
        localStorage.setItem(CURRENT_SESSION_KEY, JSON.stringify({ startTime: now }));
        setSessionStart(now);
        setElapsed(0);
    };

    const handleExport = () => {
        const exportData = {
            session: {
                startTime: sessionStart,
                startTimeFormatted: formatTime(sessionStart),
                duration: elapsed,
                durationFormatted: formatDuration(elapsed),
            },
            serverStats: serverStats || {},
            exportedAt: new Date().toISOString(),
        };
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `netpulse-session-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="glass-card session-panel animate-in" style={{ animationDelay: '0.5s' }}>
            <div className="session-header">
                <div className="chart-card-title">💾 Session Tracking</div>
                <div className="session-actions">
                    <button className="btn-session export" onClick={handleExport} title="Export session data">
                        📥 Export
                    </button>
                    <button className="btn-session new" onClick={handleNewSession} title="Start new session">
                        🔄 New Session
                    </button>
                </div>
            </div>

            {/* Live Session Info */}
            <div className="session-live">
                <div className="session-timer">
                    <span className="session-timer-label">Session Duration</span>
                    <span className="session-timer-value">{formatDuration(elapsed)}</span>
                </div>
                <div className="session-started">
                    <span className="session-timer-label">Started</span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{formatTime(sessionStart)}</span>
                </div>
            </div>

            {/* Server Stats Grid */}
            {serverStats && (
                <div className="session-stats-grid">
                    <div className="session-stat-item">
                        <span className="session-stat-icon" style={{ color: 'var(--accent-blue)' }}>📡</span>
                        <span className="session-stat-num">{serverStats.totalPings}</span>
                        <span className="session-stat-lbl">Pings</span>
                    </div>
                    <div className="session-stat-item">
                        <span className="session-stat-icon" style={{ color: 'var(--accent-cyan)' }}>⚡</span>
                        <span className="session-stat-num">{serverStats.avgLatency} ms</span>
                        <span className="session-stat-lbl">Avg Latency</span>
                    </div>
                    <div className="session-stat-item">
                        <span className="session-stat-icon" style={{ color: 'var(--accent-green)' }}>📉</span>
                        <span className="session-stat-num">{serverStats.minLatency} ms</span>
                        <span className="session-stat-lbl">Min Latency</span>
                    </div>
                    <div className="session-stat-item">
                        <span className="session-stat-icon" style={{ color: 'var(--accent-amber)' }}>📈</span>
                        <span className="session-stat-num">{serverStats.maxLatency} ms</span>
                        <span className="session-stat-lbl">Peak Latency</span>
                    </div>
                    <div className="session-stat-item">
                        <span className="session-stat-icon" style={{ color: 'var(--accent-red)' }}>🔴</span>
                        <span className="session-stat-num">{serverStats.outagesCount}</span>
                        <span className="session-stat-lbl">Outages</span>
                    </div>
                    <div className="session-stat-item">
                        <span className="session-stat-icon" style={{ color: 'var(--accent-purple)' }}>⏱</span>
                        <span className="session-stat-num">{formatDuration(serverStats.totalDowntimeMs)}</span>
                        <span className="session-stat-lbl">Downtime</span>
                    </div>
                </div>
            )}

            {/* Past Sessions Toggle */}
            {pastSessions.length > 0 && (
                <div className="past-sessions">
                    <button className="btn-past-toggle" onClick={() => setShowPast(!showPast)}>
                        {showPast ? '▾' : '▸'} Previous Sessions ({pastSessions.length})
                    </button>
                    {showPast && (
                        <div className="past-sessions-list">
                            {pastSessions.map((s, i) => (
                                <div key={i} className="past-session-item">
                                    <span>{formatTime(s.startTime)}</span>
                                    <span className="duration-badge">⏱ {formatDuration(s.duration)}</span>
                                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                        {s.stats ? `${s.stats.totalPings} pings` : '—'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SessionPanel;
