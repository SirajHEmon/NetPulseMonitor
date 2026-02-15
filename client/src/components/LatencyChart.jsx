import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    return (
        <div className="custom-tooltip">
            <div className="label">{label}</div>
            <div className="value">{payload[0].value} ms</div>
        </div>
    );
};

const LatencyChart = ({ data }) => {
    const chartData = (data || []).map(item => ({
        ...item,
        time: format(new Date(item.timestamp), 'HH:mm:ss'),
        lat: item.latency >= 0 ? item.latency : null
    }));

    return (
        <div className="glass-card chart-card animate-in" style={{ animationDelay: '0.25s' }}>
            <div className="chart-card-header">
                <div className="chart-card-title">📈 Ping Latency</div>
                <span className="chart-badge">Live • 5s interval</span>
            </div>
            <div style={{ height: 260 }}>
                {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                            <defs>
                                <linearGradient id="latGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
                            <XAxis
                                dataKey="time"
                                tick={{ fill: '#64748b', fontSize: 11 }}
                                axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
                                tickLine={false}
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
                                fill="url(#latGrad)"
                                dot={false}
                                activeDot={{ r: 4, stroke: '#6366f1', strokeWidth: 2, fill: '#0a0e1a' }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="empty-state">
                        <div className="empty-icon">📡</div>
                        <div>Waiting for ping data...</div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LatencyChart;
