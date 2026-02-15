import React, { useState, useEffect, useRef } from 'react';

const EVENTS_STORAGE_KEY = 'netpulse_events';
const NOTIF_PREF_KEY = 'netpulse_notifications';

const NotificationBell = ({ online }) => {
    const [events, setEvents] = useState([]);
    const [open, setOpen] = useState(false);
    const [notifEnabled, setNotifEnabled] = useState(false);
    const prevOnlineRef = useRef(null);
    const dropdownRef = useRef(null);

    // Load events & notification preference
    useEffect(() => {
        const saved = JSON.parse(localStorage.getItem(EVENTS_STORAGE_KEY) || '[]');
        setEvents(saved);
        const pref = localStorage.getItem(NOTIF_PREF_KEY);
        setNotifEnabled(pref === 'true');
    }, []);

    // Track status changes
    useEffect(() => {
        if (prevOnlineRef.current === null) {
            prevOnlineRef.current = online;
            return;
        }
        if (prevOnlineRef.current !== online) {
            const event = {
                id: Date.now(),
                type: online ? 'recovery' : 'outage',
                message: online ? 'Connection restored' : 'Connection lost — outage detected',
                timestamp: Date.now(),
                read: false,
            };
            setEvents(prev => {
                const updated = [event, ...prev].slice(0, 50);
                localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(updated));
                return updated;
            });

            // Browser notification
            if (notifEnabled && 'Notification' in window && Notification.permission === 'granted') {
                new Notification(online ? '✅ Connection Restored' : '🔴 Outage Detected', {
                    body: event.message,
                    icon: online ? '✅' : '🔴',
                });
            }
        }
        prevOnlineRef.current = online;
    }, [online, notifEnabled]);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClick = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const unreadCount = events.filter(e => !e.read).length;

    const handleToggle = () => {
        setOpen(!open);
        // Mark all as read when opening
        if (!open) {
            const updated = events.map(e => ({ ...e, read: true }));
            setEvents(updated);
            localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(updated));
        }
    };

    const toggleNotifications = async () => {
        if (!notifEnabled) {
            if ('Notification' in window) {
                const perm = await Notification.requestPermission();
                if (perm === 'granted') {
                    setNotifEnabled(true);
                    localStorage.setItem(NOTIF_PREF_KEY, 'true');
                }
            }
        } else {
            setNotifEnabled(false);
            localStorage.setItem(NOTIF_PREF_KEY, 'false');
        }
    };

    const clearEvents = () => {
        setEvents([]);
        localStorage.setItem(EVENTS_STORAGE_KEY, '[]');
    };

    const formatEventTime = (ts) => {
        const now = Date.now();
        const diff = now - ts;
        if (diff < 60000) return 'just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        return new Date(ts).toLocaleDateString();
    };

    return (
        <div className="notification-bell-wrapper" ref={dropdownRef}>
            <button className="notification-bell-btn" onClick={handleToggle} title="Notifications">
                🔔
                {unreadCount > 0 && (
                    <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                )}
            </button>

            {open && (
                <div className="notification-dropdown">
                    <div className="notification-dropdown-header">
                        <span className="notification-dropdown-title">Notifications</span>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <button
                                className={`notif-toggle-btn ${notifEnabled ? 'on' : 'off'}`}
                                onClick={toggleNotifications}
                                title={notifEnabled ? 'Disable browser notifications' : 'Enable browser notifications'}
                            >
                                {notifEnabled ? '🔊' : '🔇'}
                            </button>
                            {events.length > 0 && (
                                <button className="notif-clear-btn" onClick={clearEvents}>Clear</button>
                            )}
                        </div>
                    </div>

                    <div className="notification-event-list">
                        {events.length === 0 ? (
                            <div className="notification-empty">
                                <span>🔕</span>
                                <span>No events yet</span>
                            </div>
                        ) : (
                            events.map(event => (
                                <div key={event.id} className={`notification-event ${event.type}`}>
                                    <span className="notification-event-icon">
                                        {event.type === 'outage' ? '🔴' : '✅'}
                                    </span>
                                    <div className="notification-event-content">
                                        <span className="notification-event-msg">{event.message}</span>
                                        <span className="notification-event-time">{formatEventTime(event.timestamp)}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
