import { useEffect, useState } from 'react';
import api from '../../api/api';
import '../../styles/Admin.css';

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/admin/stats').then(res => {
            setStats(res.data);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;

    return (
        <div className="page-container">
            {/* Hero banner */}
            <div className="admin-hero-banner">
                <img
                    src="https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=1400&auto=format&fit=crop&q=70"
                    alt="Admin Dashboard"
                    className="admin-hero-img"
                />
                <div className="admin-hero-overlay">
                    <div className="admin-hero-text">
                        <h1>🛡️ Admin Dashboard</h1>
                        <p>Platform-wide overview at a glance</p>
                    </div>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card stat-users">
                    <div className="stat-icon">👥</div>
                    <div className="stat-info">
                        <div className="stat-number">{stats?.totalUsers ?? 0}</div>
                        <div className="stat-label">Total Users</div>
                    </div>
                </div>
                <div className="stat-card stat-stores">
                    <div className="stat-icon">🏪</div>
                    <div className="stat-info">
                        <div className="stat-number">{stats?.totalStores ?? 0}</div>
                        <div className="stat-label">Total Stores</div>
                    </div>
                </div>
                <div className="stat-card stat-ratings">
                    <div className="stat-icon">⭐</div>
                    <div className="stat-info">
                        <div className="stat-number">{stats?.totalRatings ?? 0}</div>
                        <div className="stat-label">Total Ratings</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
