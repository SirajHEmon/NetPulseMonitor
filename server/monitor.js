const ping = require('ping');
const db = require('./db');

const TARGETS = ['8.8.8.8', '1.1.1.1']; // Google and Cloudflare DNS
const INTERVAL_MS = 5000;

let isMonitoring = false;
let currentStatus = 'unknown'; // 'online', 'offline'
let outageStartTime = null;

async function pingTarget(target) {
    try {
        const res = await ping.promise.probe(target, { timeout: 2 });
        return res;
    } catch (error) {
        console.error(`Error pinging ${target}:`, error);
        return { alive: false, time: null };
    }
}

async function checkInternet() {
    const results = await Promise.all(TARGETS.map(pingTarget));

    // Consider online if at least one target is reachable
    const isOnline = results.some(r => r.alive);
    const avgLatency = results.reduce((acc, curr) => acc + (typeof curr.time === 'number' ? curr.time : 0), 0) / (results.filter(r => typeof r.time === 'number').length || 1);

    const status = isOnline ? 'online' : 'offline';
    const timestamp = Date.now();

    // Log ping result (maybe sample or only on change to save space? For now, log every check but clean up old data later)
    // For MVP, enable WAL mode or verify writes don't lock too much.
    // Actually, let's keep it simple: log every X seconds.

    const stmt = db.prepare("INSERT INTO pings (timestamp, target, latency, status) VALUES (?, ?, ?, ?)");
    stmt.run(timestamp, 'all', isOnline ? Math.round(avgLatency) : -1, status);
    stmt.finalize();

    if (status !== currentStatus) {
        console.log(`Status changed: ${currentStatus} -> ${status}`);
        if (status === 'offline') {
            outageStartTime = timestamp;
        } else if (status === 'online' && outageStartTime) {
            const outageDuration = timestamp - outageStartTime;
            const outageStmt = db.prepare("INSERT INTO outages (start_time, end_time, duration) VALUES (?, ?, ?)");
            outageStmt.run(outageStartTime, timestamp, outageDuration);
            outageStmt.finalize();
            outageStartTime = null;
        }
        currentStatus = status;
    }
}

function startMonitoring() {
    if (isMonitoring) return;
    isMonitoring = true;
    console.log('Starting monitoring...');
    setInterval(checkInternet, INTERVAL_MS);
}

module.exports = { startMonitoring };
