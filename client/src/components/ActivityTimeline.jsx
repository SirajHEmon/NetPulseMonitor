import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

const API = 'http://localhost:3000/api';

const RANGES = [
    { key: '5min', label: '5 min' },
    { key: '30min', label: '30 min' },
    { key: '1hour', label: '1 hour' },
    { key: '6hours', label: '6 hours' },
    { key: '24hours', label: '24 hours' },
    { key: '7days', label: '7 days' },
];

const TIME_FORMATS = {
    '5min': 'HH:mm:ss',
    '30min': 'HH:mm:ss',
    '1hour': 'HH:mm',
    '6hours': 'HH:mm',
    '24hours': 'MM/dd HH:mm',
    '7days': 'MM/dd HH:mm',
};

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    return (
        <div className="custom-tooltip">
            <div className="label">{label}</div>
            <div className="value">{payload[0].value} ms</div>
        </div>
    );
};

const ActivityTimeline = () => {
    const [range, setRange] = useState('5min');
    const [activityData, setActivityData] = useState({ data: [], summary: {} });
    const [loading, setLoading] = useState(false);

    const fetchActivity = useCallback(async (r) => {
        setLoading(true);
        try {
            const res = await axios.get(`${API}/activity?range=${r}`);
            setActivityData(res.data);
        } catch (err) {
            console.error('Error fetching activity:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchActivity(range);
        const interval = setInterval(() => fetchActivity(range), 5000);
        return () => clearInterval(interval);
    }, [range, fetchActivity]);

    const handleRangeChange = (newRange) => {
        setRange(newRange);
    };

    const chartData = (activityData.data || []).map(item => ({
        ...item,
        time: format(new Date(item.timestamp), TIME_FORMATS[range] || 'HH:mm:ss'),
        lat: item.latency >= 0 ? item.latency : null,
    }));

    const segments = activityData.data || [];
    const maxSegments = 120;
    const barSegments = [];
    const step = segments.length > maxSegments ? Math.ceil(segments.length / maxSegments) : 1;
    for (let i = 0; i < segments.length; i += step) {
        const slice = segments.slice(i, i + step);
        const hasOffline = slice.some(s => s.status === 'offline');
        barSegments.push(hasOffline ? 'offline' : 'online');
    }
    // Pad from left
    const totalBarSegments = Math.min(maxSegments, Math.max(barSegments.length, 60));
    while (barSegments.length < totalBarSegments) {
        barSegments.unshift('unknown');
    }

    const summary = activityData.summary || {};
    const onlineCount = summary.onlineCount || 0;
    const offlineCount = (summary.totalPoints || 0) - onlineCount;

    return (
        <div className="glass-card timeline-card full-width animate-in" style={{ animationDelay: '0.2s' }}>
            {/* Header */}
            <div className="timeline-header">
                <div className="timeline-title-row">
                    <div className="chart-card-title">📊 Activity Timeline</div>
                    <div className="timeline-legend">
                        <span>
                            <span className="legend-dot" style={{ background: 'var(--accent-green)' }}></span>
                            Online ({onlineCount})
                        </span>
                        <span>
                            <span className="legend-dot" style={{ background: 'var(--accent-red)' }}></span>
                            Offline ({offlineCount})
                        </span>
                    </div>
                </div>

                {/* Filter Pills */}
                <div className="filter-pills">
                    {RANGES.map(r => (
                        <button
                            key={r.key}
                            className={`filter-pill ${range === r.key ? 'active' : ''}`}
                            onClick={() => handleRangeChange(r.key)}
                        >
                            {r.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Segment Bar */}
            <div className="uptime-bar" style={{ marginBottom: '0.5rem' }}>
                {barSegments.map((status, i) => (
                    <div key={i} className={`uptime-bar-segment ${status}`} />
                ))}
            </div>

            {/* Latency Chart */}
            <div style={{ height: 200, marginTop: '0.75rem' }}>
                {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                            <defs>
                                <linearGradient id="activityLatGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
                            <XAxis
                                dataKey="time"
                                tick={{ fill: '#64748b', fontSize: 10 }}
                                axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
                                tickLine={false}
                                interval="preserveStartEnd"
                            />
                            <YAxis
                                tick={{ fill: '#64748b', fontSize: 11 }}
                                axisLine={false}
                                tickLine={false}
                                unit=" ms"
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Area
                                type="monotone"
                                dataKey="lat"
                                stroke="#6366f1"
                                strokeWidth={2}
                                fill="url(#activityLatGrad)"
                                dot={false}
                                activeDot={{ r: 4, stroke: '#6366f1', strokeWidth: 2, fill: '#0a0e1a' }}
                                isAnimationActive={false}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="empty-state">
                        <div className="empty-icon">📡</div>
                        <div>{loading ? 'Loading...' : 'No data for this range'}</div>
                    </div>
                )}
            </div>

            {/* Summary Stats Row */}
            <div className="timeline-summary">
                <div className="timeline-stat">
                    <span className="timeline-stat-label">Avg Latency</span>
                    <span className="timeline-stat-value" style={{ color: 'var(--accent-blue)' }}>{summary.avgLatency || 0} ms</span>
                </div>
                <div className="timeline-stat">
                    <span className="timeline-stat-label">Peak Latency</span>
                    <span className="timeline-stat-value" style={{ color: 'var(--accent-amber)' }}>{summary.peakLatency || 0} ms</span>
                </div>
                <div className="timeline-stat">
                    <span className="timeline-stat-label">Uptime</span>
                    <span className="timeline-stat-value" style={{ color: 'var(--accent-green)' }}>{(summary.uptimePercentage || 100).toFixed(2)}%</span>
                </div>
                <div className="timeline-stat">
                    <span className="timeline-stat-label">Data Points</span>
                    <span className="timeline-stat-value" style={{ color: 'var(--accent-purple)' }}>{summary.totalPoints || 0}</span>
                </div>
            </div>
        </div>
    );
};

export default ActivityTimeline;
