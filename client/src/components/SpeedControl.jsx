import React, { useState } from 'react';
import axios from 'axios';
import { format } from 'date-fns';

const SpeedControl = ({ onTestComplete, lastSpeed, speedHistory }) => {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    const data = result || lastSpeed;

    const runTest = async () => {
        setLoading(true);
        try {
            const res = await axios.post('http://localhost:3000/api/speedtest');
            if (res.data && !res.data.error) {
                setResult(res.data);
                if (onTestComplete) onTestComplete();
            } else {
                console.error('Speed test returned error:', res.data.error);
            }
        } catch (error) {
            console.error('Speed test failed:', error);
        } finally {
            setLoading(false);
        }
    };

    // Reverse for newest-first display
    const history = [...(speedHistory || [])].reverse();

    return (
        <div className="glass-card speed-section animate-in" style={{ animationDelay: '0.35s' }}>
            <div className="speed-header">
                <div className="speed-title">⚡ Speed Test</div>
                <button className="btn-speed" onClick={runTest} disabled={loading}>
                    {loading ? (
                        <>
                            <span className="spinner"></span>
                            Testing...
                        </>
                    ) : (
                        '🚀 Run Test'
                    )}
                </button>
            </div>

            {data ? (
                <>
                    <div className="speed-results">
                        <div className="speed-metric">
                            <div className="speed-metric-icon">⬇️</div>
                            <div className="speed-metric-value" style={{ color: 'var(--accent-purple)' }}>
                                {parseFloat(data.download_mbps).toFixed(1)}
                            </div>
                            <div className="speed-metric-unit">Download Mbps</div>
                        </div>
                        <div className="speed-metric">
                            <div className="speed-metric-icon">⬆️</div>
                            <div className="speed-metric-value" style={{ color: 'var(--accent-cyan)' }}>
                                {parseFloat(data.upload_mbps).toFixed(1)}
                            </div>
                            <div className="speed-metric-unit">Upload Mbps</div>
                        </div>
                        <div className="speed-metric">
                            <div className="speed-metric-icon">📡</div>
                            <div className="speed-metric-value" style={{ color: 'var(--accent-amber)' }}>
                                {data.ping_ms}
                            </div>
                            <div className="speed-metric-unit">Ping ms</div>
                        </div>
                    </div>
                    {data.isp && (
                        <div className="speed-meta">ISP: {data.isp}</div>
                    )}
                </>
            ) : (
                <div className="empty-state" style={{ padding: '1.5rem 1rem' }}>
                    <div className="empty-icon">🏎️</div>
                    <div>Click "Run Test" to check your internet speed</div>
                </div>
            )}

            {/* Speed Test History */}
            {history.length > 0 && (
                <div className="speed-history">
                    <div className="speed-history-header">
                        <span className="speed-history-title">📋 Test History</span>
                        <span className="chart-badge">{history.length} test{history.length !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="speed-history-scroll">
                        <table className="speed-history-table">
                            <thead>
                                <tr>
                                    <th>Date & Time</th>
                                    <th>↓ Down</th>
                                    <th>↑ Up</th>
                                    <th>Ping</th>
                                    <th>ISP</th>
                                </tr>
                            </thead>
                            <tbody>
                                {history.map((item, i) => (
                                    <tr key={item.id || i} style={{ animation: `slideIn 0.3s ease-out ${i * 0.04}s both` }}>
                                        <td className="speed-history-time">
                                            {format(new Date(item.timestamp), 'MMM dd, HH:mm')}
                                        </td>
                                        <td>
                                            <span className="speed-val-badge dl">
                                                {parseFloat(item.download_mbps).toFixed(1)}
                                            </span>
                                        </td>
                                        <td>
                                            <span className="speed-val-badge ul">
                                                {parseFloat(item.upload_mbps).toFixed(1)}
                                            </span>
                                        </td>
                                        <td>
                                            <span className="speed-val-badge ping">
                                                {item.ping_ms} ms
                                            </span>
                                        </td>
                                        <td className="speed-history-isp">{item.isp || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SpeedControl;
