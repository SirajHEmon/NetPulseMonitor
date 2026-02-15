const express = require('express');
const cors = require('cors');
const db = require('./db');
const { startMonitoring } = require('./monitor');
const { runSpeedTest } = require('./speed');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Start monitoring on server start
startMonitoring();

// ---------- API Endpoints ----------

// Get current status and recent pings (last 90 for timeline bar)
app.get('/api/status', (req, res) => {
    db.all("SELECT * FROM pings ORDER BY timestamp DESC LIMIT 90", (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        const current = rows[0] || {};
        res.json({
            online: current.status === 'online',
            latency: current.latency,
            history: rows.reverse()
        });
    });
});

// Get recent outages
app.get('/api/outages', (req, res) => {
    db.all("SELECT * FROM outages ORDER BY start_time DESC LIMIT 20", (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Get uptime stats (last 24h) with total checks
app.get('/api/stats', (req, res) => {
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    db.get(
        "SELECT COUNT(*) as total, SUM(CASE WHEN status = 'online' THEN 1 ELSE 0 END) as online_count FROM pings WHERE timestamp > ?",
        [oneDayAgo],
        (err, row) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            const uptimePercentage = row.total > 0 ? (row.online_count / row.total) * 100 : 100;

            // Also get total checks ever
            db.get("SELECT COUNT(*) as allTotal FROM pings", (err2, row2) => {
                res.json({
                    uptimePercentage,
                    totalChecks: row2 ? row2.allTotal : 0
                });
            });
        }
    );
});

// ---------- Activity Timeline (filtered history) ----------

const RANGE_CONFIG = {
    '5min': { ms: 5 * 60 * 1000, aggregate: null },
    '30min': { ms: 30 * 60 * 1000, aggregate: null },
    '1hour': { ms: 60 * 60 * 1000, aggregate: 60 * 1000 },        // 1-min buckets
    '6hours': { ms: 6 * 60 * 60 * 1000, aggregate: 5 * 60 * 1000 },    // 5-min buckets
    '24hours': { ms: 24 * 60 * 60 * 1000, aggregate: 15 * 60 * 1000 },   // 15-min buckets
    '7days': { ms: 7 * 24 * 60 * 60 * 1000, aggregate: 60 * 60 * 1000 } // 1-hour buckets
};

app.get('/api/activity', (req, res) => {
    const range = req.query.range || '5min';
    const config = RANGE_CONFIG[range];
    if (!config) {
        return res.status(400).json({ error: 'Invalid range. Use: 5min, 30min, 1hour, 6hours, 24hours, 7days' });
    }

    const since = Date.now() - config.ms;

    db.all("SELECT * FROM pings WHERE timestamp > ? ORDER BY timestamp ASC", [since], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        let data = rows || [];

        // Aggregate if needed
        if (config.aggregate && data.length > 0) {
            const buckets = new Map();
            for (const row of data) {
                const bucketKey = Math.floor(row.timestamp / config.aggregate) * config.aggregate;
                if (!buckets.has(bucketKey)) {
                    buckets.set(bucketKey, { timestamps: [], latencies: [], statuses: [] });
                }
                const b = buckets.get(bucketKey);
                b.timestamps.push(row.timestamp);
                if (row.latency >= 0) b.latencies.push(row.latency);
                b.statuses.push(row.status);
            }

            data = Array.from(buckets.entries()).map(([ts, b]) => ({
                timestamp: ts,
                latency: b.latencies.length > 0 ? Math.round(b.latencies.reduce((a, c) => a + c, 0) / b.latencies.length) : -1,
                status: b.statuses.includes('offline') ? 'offline' : 'online',
                count: b.statuses.length
            }));
        }

        // Compute summary stats for this window
        const onlineCount = data.filter(d => d.status === 'online').length;
        const validLatencies = data.filter(d => d.latency >= 0).map(d => d.latency);
        const avgLatency = validLatencies.length > 0 ? Math.round(validLatencies.reduce((a, c) => a + c, 0) / validLatencies.length) : 0;
        const peakLatency = validLatencies.length > 0 ? Math.max(...validLatencies) : 0;
        const uptimePct = data.length > 0 ? (onlineCount / data.length) * 100 : 100;

        res.json({
            range,
            data,
            summary: { avgLatency, peakLatency, uptimePercentage: uptimePct, totalPoints: data.length, onlineCount }
        });
    });
});

// ---------- Session Stats ----------

const serverStartTime = Date.now();

app.get('/api/session-stats', (req, res) => {
    const since = serverStartTime;
    db.all("SELECT * FROM pings WHERE timestamp > ? ORDER BY timestamp ASC", [since], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        const data = rows || [];
        const validLat = data.filter(r => r.latency >= 0).map(r => r.latency);

        db.all("SELECT * FROM outages WHERE start_time > ? ORDER BY start_time ASC", [since], (err2, outRows) => {
            const outages = outRows || [];
            const totalDowntimeMs = outages.reduce((acc, o) => acc + (o.duration || 0), 0);

            res.json({
                serverStartTime: since,
                totalPings: data.length,
                avgLatency: validLat.length > 0 ? Math.round(validLat.reduce((a, c) => a + c, 0) / validLat.length) : 0,
                minLatency: validLat.length > 0 ? Math.min(...validLat) : 0,
                maxLatency: validLat.length > 0 ? Math.max(...validLat) : 0,
                outagesCount: outages.length,
                totalDowntimeMs
            });
        });
    });
});

// ---------- Speed Test Routes ----------

app.post('/api/speedtest', async (req, res) => {
    console.log('Manual speed test triggered');
    try {
        const result = await runSpeedTest();
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/speed-history', (req, res) => {
    db.all("SELECT * FROM speed_tests ORDER BY timestamp DESC LIMIT 20", (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows.reverse());
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
