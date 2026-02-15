import React from 'react';

const ConnectionQuality = ({ latency }) => {
    let quality = 'Unknown';
    let color = 'blue';
    let emoji = '❓';

    if (latency !== undefined && latency >= 0) {
        if (latency < 20) { quality = 'Excellent'; color = 'green'; emoji = '🚀'; }
        else if (latency < 50) { quality = 'Great'; color = 'green'; emoji = '⚡'; }
        else if (latency < 100) { quality = 'Good'; color = 'cyan'; emoji = '👍'; }
        else if (latency < 200) { quality = 'Fair'; color = 'amber'; emoji = '⚠️'; }
        else { quality = 'Poor'; color = 'red'; emoji = '🐢'; }
    }

    return (
        <div className={`glass-card stat-card ${color} animate-in`} style={{ animationDelay: '0.15s' }}>
            <div className={`stat-icon ${color}`}>{emoji}</div>
            <div className="stat-label">Connection Quality</div>
            <div className={`stat-value ${color}`}>{quality}</div>
            <div className="stat-sub">
                {latency !== undefined && latency >= 0 ? `${latency} ms avg latency` : 'Waiting for data...'}
            </div>
        </div>
    );
};

export default ConnectionQuality;
