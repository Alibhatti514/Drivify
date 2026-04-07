import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export interface Notification {
    id: number;
    message: string;
    type: string;
    rental_id: number;
    is_read: boolean;
    created_at: string;
}

const NotificationTray: React.FC = () => {
    const { token } = useAuth();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications(res.data);
            setUnreadCount(res.data.filter((n: Notification) => !n.is_read).length);
        } catch (err) {
            console.error("Failed to load alerts");
        }
    };

    useEffect(() => {
        if (token) {
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 10000); // Check every 10s
            return () => clearInterval(interval);
        }
    }, [token]);

    const markAsRead = async (id: number) => {
        try {
            await api.put(`/notifications/${id}/read`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchNotifications();
        } catch (err) {
            console.error(err);
        }
    };

    const clearReadNotifications = async (e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            await api.delete('/notifications/clear-read', {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchNotifications();
        } catch (err) {
            console.error("Failed to aggressively wipe read notifications");
        }
    };

    const getIcon = (type: string) => {
        switch(type) {
            case 'APPROVAL': return 'fa-clipboard-check text-warning';
            case 'FINE': return 'fa-exclamation-triangle text-danger';
            default: return 'fa-info-circle text-primary';
        }
    };

    return (
        <div className="nav-item dropdown px-3 d-flex align-items-center">
            <a href="#" className="nav-link dropdown-toggle position-relative px-2" data-bs-toggle="dropdown" aria-expanded="false">
                <i className="fas fa-bell fs-4 text-dark"></i>
                {unreadCount > 0 && (
                    <span className="position-absolute top-25 start-100 translate-middle badge rounded-pill bg-danger shadow-sm" style={{transform: 'translate(-30%, -20%)'}}>
                        {unreadCount}
                    </span>
                )}
            </a>
            <div className="dropdown-menu dropdown-menu-end shadow-lg border-0 m-0" style={{ minWidth: '280px', maxHeight: '350px', overflowY: 'auto' }}>
                <div className="px-3 py-2 bg-light border-bottom d-flex justify-content-between align-items-center sticky-top">
                    <span className="fw-bold">Global Notifications</span>
                    <div className="d-flex align-items-center">
                        {notifications.some(n => n.is_read) && (
                            <button className="btn btn-sm btn-link text-danger p-0 me-3 text-decoration-none" onClick={clearReadNotifications}>
                                <i className="fas fa-trash-alt me-1"></i>Clear Read
                            </button>
                        )}
                        <span className="badge bg-secondary">{unreadCount} New</span>
                    </div>
                </div>
                {notifications.length === 0 ? (
                    <div className="p-4 text-center text-muted small">
                        <i className="fas fa-box-open fs-2 mb-2 opacity-50"></i>
                        <p className="mb-0">Your inbox is currently empty.</p>
                    </div>
                ) : (
                    notifications.map(n => (
                        <div key={n.id} onClick={() => !n.is_read && markAsRead(n.id)} className={`dropdown-item border-bottom p-3 text-wrap cursor-pointer ${n.is_read ? 'bg-white opacity-75' : 'bg-primary bg-opacity-10'}`} style={{ whiteSpace: 'normal', cursor: 'pointer' }}>
                            <div className="d-flex align-items-start">
                                <i className={`fas ${getIcon(n.type)} mt-1 me-3 fs-5`}></i>
                                <div>
                                    <p className="mb-1 small text-dark fw-bold" style={{ lineHeight: '1.2' }}>{n.message}</p>
                                    <small className="text-muted" style={{ fontSize: '11px' }}>{new Date(n.created_at).toLocaleString()}</small>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default NotificationTray;
