import React from 'react';

const UptimeCard = ({ uptimePercentage }) => {
    const pct = typeof uptimePercentage === 'number' ? uptimePercentage : 100;
    const color = pct >= 99.5 ? 'green' : pct >= 95 ? 'amber' : 'red';

    return (
        <div className={`glass-card stat-card ${color} animate-in`} style={{ animationDelay: '0.1s' }}>
            <div className={`stat-icon ${color}`}>📊</div>
            <div className="stat-label">Uptime (24h)</div>
            <div className={`stat-value ${color}`}>{pct.toFixed(2)}%</div>
            <div className="stat-sub">
                {pct >= 99.5 ? 'Excellent reliability' : pct >= 95 ? 'Some disruptions' : 'Significant downtime'}
            </div>
        </div>
    );
};

export default UptimeCard;
