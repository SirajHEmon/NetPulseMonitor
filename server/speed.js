const speedTest = require('speedtest-net');
const db = require('./db');

const INTERVAL_MS = 60 * 60 * 1000; // 1 hour

let isRunning = false;

async function runSpeedTest() {
    if (isRunning) return { error: 'Test already running' };

    isRunning = true;
    console.log('Starting speed test...');

    try {
        const result = await speedTest({ acceptLicense: true, acceptGdpr: true });

        // Result object structure from speedtest-net may vary, need to ensure correct mapping
        // Usually: { download: { bandwidth: bytes, ... }, upload: { bandwidth: bytes, ... }, ping: { latency: ms }, isp: ... }
        // Bandwidth is in bytes/sec. maintain mbps: (bytes * 8) / 1000000

        const downloadMbps = (result.download.bandwidth * 8 / 1000000).toFixed(2);
        const uploadMbps = (result.upload.bandwidth * 8 / 1000000).toFixed(2);
        const pingMs = Math.round(result.ping.latency);
        const isp = result.isp;
        const timestamp = Date.now();

        const stmt = db.prepare("INSERT INTO speed_tests (timestamp, download_mbps, upload_mbps, ping_ms, isp) VALUES (?, ?, ?, ?, ?)");
        stmt.run(timestamp, downloadMbps, uploadMbps, pingMs, isp);
        stmt.finalize();

        console.log(`Speed test complete: D:${downloadMbps} U:${uploadMbps} P:${pingMs}`);
        return {
            timestamp,
            download_mbps: downloadMbps,
            upload_mbps: uploadMbps,
            ping_ms: pingMs,
            isp
        };

    } catch (error) {
        console.error('Speed test failed:', error);
        return { error: error.message };
    } finally {
        isRunning = false;
    }
}

function startSpeedMonitoring() {
    // Run immediately on start? Maybe not to avoid slowing down startup.
    // Schedule for 1 hour from now.
    setInterval(runSpeedTest, INTERVAL_MS);
}

module.exports = { runSpeedTest, startSpeedMonitoring };
