import React from 'react';

const MonitoringInfo = ({ totalChecks }) => {
    return (
        <div className="glass-card stat-card purple animate-in" style={{ animationDelay: '0.2s' }}>
            <div className="stat-icon purple">🔍</div>
            <div className="stat-label">Total Checks</div>
            <div className="stat-value purple">{totalChecks || 0}</div>
            <div className="stat-sub">Monitoring every 5 seconds</div>
        </div>
    );
};

export default MonitoringInfo;
