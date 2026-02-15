import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format } from 'date-fns';

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    return (
        <div className="custom-tooltip">
            <div className="label">{label}</div>
            {payload.map((entry, i) => (
                <div key={i} className="value" style={{ color: entry.color }}>
                    {entry.name === 'download' ? '↓' : '↑'} {entry.value} Mbps
                </div>
            ))}
        </div>
    );
};

const SpeedChart = ({ data }) => {
    const chartData = (data || []).map(item => ({
        ...item,
        formattedTime: format(new Date(item.timestamp), 'MM/dd HH:mm'),
        download: parseFloat(item.download_mbps),
        upload: parseFloat(item.upload_mbps)
    }));

    return (
        <div className="glass-card chart-card animate-in" style={{ animationDelay: '0.3s' }}>
            <div className="chart-card-header">
                <div className="chart-card-title">🌐 Speed History</div>
                <span className="chart-badge">Mbps</span>
            </div>
            <div style={{ height: 260 }}>
                {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                            <defs>
                                <linearGradient id="dlGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.35} />
                                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="ulGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid stroke="rgba(255,255,255,0.04)" strokeDasharray="3 3" />
                            <XAxis
                                dataKey="formattedTime"
                                tick={{ fill: '#64748b', fontSize: 11 }}
                                axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
                                tickLine={false}
                            />
                            <YAxis
                                tick={{ fill: '#64748b', fontSize: 11 }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend
                                wrapperStyle={{ fontSize: 12, color: '#94a3b8' }}
                                iconType="circle"
                                iconSize={8}
                            />
                            <Area
                                type="monotone"
                                dataKey="download"
                                name="Download"
                                stroke="#a855f7"
                                strokeWidth={2}
                                fill="url(#dlGrad)"
                                dot={false}
                                activeDot={{ r: 4, stroke: '#a855f7', strokeWidth: 2, fill: '#0a0e1a' }}
                            />
                            <Area
                                type="monotone"
                                dataKey="upload"
                                name="Upload"
                                stroke="#06b6d4"
                                strokeWidth={2}
                                fill="url(#ulGrad)"
                                dot={false}
                                activeDot={{ r: 4, stroke: '#06b6d4', strokeWidth: 2, fill: '#0a0e1a' }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="empty-state">
                        <div className="empty-icon">🚀</div>
                        <div>No speed tests yet. Run one to see history.</div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SpeedChart;
