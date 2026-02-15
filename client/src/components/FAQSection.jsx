import React, { useState } from 'react';

const FAQ_ITEMS = [
    {
        question: 'How much bandwidth does this app use?',
        answer: `**Minimal — under 3 MB/day for monitoring alone.**

• **Ping checks** (every 5s): Each check sends ~128 bytes to 2 DNS servers (Google & Cloudflare). That's roughly **~2.2 MB/day** of internet traffic.
• **Dashboard API calls** are all local (localhost), so they use **zero internet bandwidth**.
• **Speed tests** are the exception — each test downloads/uploads a sample file and can use **100–500 MB per test** depending on your connection speed. These only run when you click "Run Test" manually.

**Bottom line:** Leave the monitor running 24/7 and it costs less bandwidth than loading a single webpage. Just be mindful of manual speed tests.`
    },
    {
        question: 'Does it slow down my internet?',
        answer: `**No.** The monitoring uses tiny ICMP ping packets (64 bytes each) sent to Google DNS (8.8.8.8) and Cloudflare DNS (1.1.1.1). This has virtually no impact on your connection speed or latency. Speed tests will temporarily saturate your connection while running (~15–30 seconds), which is normal and expected.`
    },
    {
        question: 'Where is my data stored?',
        answer: `All data is stored **locally on your machine**:

• **Server data** (pings, outages, speed tests): Stored in a SQLite database file (\`uptime.db\`) in the server directory. No cloud, no third parties.
• **Session data** (session history, notification preferences): Stored in your browser's localStorage.
• **Nothing is sent to external servers** — only ICMP pings to DNS resolvers and optional speed test traffic to Ookla servers.`
    },
    {
        question: 'How accurate is the uptime monitoring?',
        answer: `The monitor checks every **5 seconds** by pinging two independent DNS servers (Google & Cloudflare). Your connection is marked "online" if **at least one** responds. This means:

• Brief blips under 5 seconds may not be captured.
• False negatives are rare since we check 2 targets — both must fail for an outage to register.
• Latency shown is the average of both successful responses.`
    },
    {
        question: 'Can I leave it running all the time?',
        answer: `**Yes, absolutely.** The app is designed for 24/7 operation. Resource usage is minimal:

• **CPU:** Near zero — just tiny ping packets every 5 seconds.
• **RAM:** ~50–80 MB for the Node.js server process.
• **Disk:** The SQLite database grows slowly (~5 MB/day of ping data). Old data can be manually cleared by deleting \`uptime.db\` and restarting.
• **Network:** ~2.2 MB/day (see bandwidth question above).`
    },
    {
        question: 'What do the Activity Timeline ranges show?',
        answer: `Each range shows your connection history at different granularity:

• **5 min / 30 min:** Raw individual ping results (every 5 seconds).
• **1 hour:** Averaged into 1-minute buckets.
• **6 hours:** Averaged into 5-minute buckets.
• **24 hours:** Averaged into 15-minute buckets.  
• **7 days:** Averaged into 1-hour buckets.

Larger ranges aggregate data to keep charts readable. Any bucket containing even one offline ping is marked as "offline" to ensure outages are visible.`
    }
];

const FAQSection = () => {
    const [openIndex, setOpenIndex] = useState(null);

    const toggle = (i) => {
        setOpenIndex(openIndex === i ? null : i);
    };

    return (
        <div className="glass-card faq-section animate-in" style={{ animationDelay: '0.55s' }}>
            <div className="faq-header">
                <div className="chart-card-title">❓ Frequently Asked Questions</div>
                <span className="chart-badge">{FAQ_ITEMS.length} topics</span>
            </div>

            <div className="faq-list">
                {FAQ_ITEMS.map((item, i) => (
                    <div key={i} className={`faq-item ${openIndex === i ? 'open' : ''}`}>
                        <button className="faq-question" onClick={() => toggle(i)}>
                            <span>{item.question}</span>
                            <span className="faq-chevron">{openIndex === i ? '▾' : '▸'}</span>
                        </button>
                        {openIndex === i && (
                            <div className="faq-answer">
                                {item.answer.split('\n').map((line, j) => {
                                    // Simple markdown-like rendering
                                    let processed = line;
                                    // Bold
                                    processed = processed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                                    // Inline code
                                    processed = processed.replace(/`(.*?)`/g, '<code>$1</code>');

                                    if (processed.trim().startsWith('•')) {
                                        return <div key={j} className="faq-bullet" dangerouslySetInnerHTML={{ __html: processed }} />;
                                    }
                                    if (processed.trim() === '') return <div key={j} style={{ height: '0.5rem' }} />;
                                    return <p key={j} className="faq-text" dangerouslySetInnerHTML={{ __html: processed }} />;
                                })}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div className="faq-footer">
                <span>📡 NetPulse Monitor — Lightweight, local-first internet monitoring</span>
            </div>
        </div>
    );
};

export default FAQSection;
