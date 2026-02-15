import React from 'react';

const StatusIndicator = ({ online, uptimePercentage, latency }) => {
    const statusClass = online ? 'online' : 'offline';
    const accentClass = online ? 'green' : 'red';

    return (
        <div className={`glass-card stat-card ${accentClass} animate-in`} style={{ animationDelay: '0.05s' }}>
            <div className={`stat-icon ${accentClass}`}>
                <div className="pulse-container">
                    <span className={`pulse-ring ${statusClass}`}></span>
                    <span className={`pulse-dot ${statusClass}`}></span>
                </div>
            </div>
            <div className="stat-label">Connection Status</div>
            <div className={`stat-value ${accentClass}`}>
                {online ? 'Online' : 'Offline'}
            </div>
            <div className="stat-sub">
                {online
                    ? `Latency: ${latency !== undefined && latency >= 0 ? latency + ' ms' : '—'}`
                    : 'No connection detected'
                }
            </div>
        </div>
    );
};

export default StatusIndicator;
