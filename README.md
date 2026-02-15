# 📡 NetPulse Monitor

A real-time internet health dashboard that monitors your connection's uptime, latency, speed, and outages — all running locally on your machine.

![NetPulse Monitor](https://img.shields.io/badge/status-active-brightgreen) ![License](https://img.shields.io/badge/license-MIT-blue)

## ✨ Features

- **🟢 Real-time Status** — Connection monitoring every 5 seconds with live pulse indicator
- **📈 Latency Charts** — Live ping latency visualization with Recharts
- **📊 Filterable Activity Timeline** — View history from 5 minutes to 7 days with auto-aggregation
- **⚡ Speed Tests** — On-demand download/upload/ping tests with full history table
- **🔴 Outage Detection** — Automatic outage logging with start/end times and duration
- **💾 Session Tracking** — localStorage-based session persistence with export-to-JSON
- **🔔 Notification Bell** — In-app event log + optional browser push notifications
- **❓ FAQ Section** — Built-in answers about bandwidth usage, data storage, and more
- **🌙 Dark Theme** — Sleek glassmorphism UI with smooth animations

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Recharts, date-fns |
| Backend | Node.js, Express |
| Database | SQLite3 (local file) |
| Monitoring | ICMP ping (Google & Cloudflare DNS) |
| Speed Test | speedtest-net (Ookla) |

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) v18+

### Installation

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/netpulse-monitor.git
cd netpulse-monitor

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Running

Open **two terminals**:

```bash
# Terminal 1 — Start the server
cd server
npm run dev
```

```bash
# Terminal 2 — Start the client
cd client
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## 📁 Project Structure

```
UptimeMonitor/
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── App.jsx         # Main application
│   │   ├── App.css         # All styles
│   │   └── index.css       # Design system tokens
│   ├── public/             # Static assets & SEO
│   └── index.html          # SEO-optimized HTML
├── server/                 # Express backend
│   ├── server.js           # API routes
│   ├── monitor.js          # Ping monitoring logic
│   ├── speed.js            # Speed test logic
│   └── db.js               # SQLite setup
└── .gitignore
```

## 📊 Bandwidth Usage

| Activity | Bandwidth |
|----------|-----------|
| Ping monitoring (24/7) | ~2.2 MB/day |
| Dashboard API calls | 0 (localhost) |
| Each speed test | 100–500 MB |

## 📜 License

MIT — free to use, modify, and distribute.
