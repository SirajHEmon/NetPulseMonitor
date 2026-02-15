import React from 'react';
import { format, formatDistanceStrict } from 'date-fns';

const OutageLog = ({ outages }) => {
    const formatDuration = (ms) => {
        if (!ms) return '—';
        const seconds = Math.floor(ms / 1000);
        if (seconds < 60) return `${seconds}s`;
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        if (minutes < 60) return `${minutes}m ${secs}s`;
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins}m`;
    };

    return (
        <div className="glass-card outage-section animate-in" style={{ animationDelay: '0.4s' }}>
            <div className="outage-section-header">
                <div className="outage-section-title">🔴 Outage Log</div>
                {outages.length > 0 && (
                    <span className="outage-count">{outages.length} event{outages.length !== 1 ? 's' : ''}</span>
                )}
            </div>

            {outages.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">🎉</div>
                    <div>No outages recorded — your connection is solid!</div>
                </div>
            ) : (
                <table className="outage-table">
                    <thead>
                        <tr>
                            <th>Start</th>
                            <th>End</th>
                            <th>Duration</th>
                        </tr>
                    </thead>
                    <tbody>
                        {outages.map((outage, i) => (
                            <tr key={i} style={{ animation: `slideIn 0.3s ease-out ${i * 0.05}s both` }}>
                                <td>{format(new Date(outage.start_time), 'MMM dd, HH:mm:ss')}</td>
                                <td>
                                    {outage.end_time
                                        ? format(new Date(outage.end_time), 'MMM dd, HH:mm:ss')
                                        : <span className="ongoing-badge">● Ongoing</span>
                                    }
                                </td>
                                <td>
                                    {outage.duration
                                        ? <span className="duration-badge">⏱ {formatDuration(outage.duration)}</span>
                                        : '—'
                                    }
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default OutageLog;
