import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/api';
import '../../styles/Admin.css';

const MEDALS = ['🥇', '🥈', '🥉'];

function KpiCard({ icon, value, label, accent, sub }) {
    return (
        <div className={`stat-card ${accent}`}>
            <div className="stat-icon">{icon}</div>
            <div className="stat-info">
                <div className="stat-number">{value}</div>
                <div className="stat-label">{label}</div>
                {sub && <div className="stat-sub">{sub}</div>}
            </div>
        </div>
    );
}

function RoleBar({ label, count, total, color }) {
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return (
        <div className="role-bar-row">
            <div className="role-bar-meta">
                <span className="role-bar-label">{label}</span>
                <span className="role-bar-count">{count} <span className="role-bar-pct">({pct}%)</span></span>
            </div>
            <div className="role-bar-track">
                <div className="role-bar-fill" style={{ width: `${pct}%`, background: color }} />
            </div>
        </div>
    );
}

function DistBar({ star, count, total }) {
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    const colors = ['#ef4444', '#f97316', '#facc15', '#84cc16', '#22c55e'];
    return (
        <div className="dist-row">
            <span className="dist-star-label">{'★'.repeat(star)}{'☆'.repeat(5 - star)}</span>
            <div className="dist-track">
                <div
                    className="dist-fill"
                    style={{ width: `${pct}%`, background: colors[star - 1] }}
                />
            </div>
            <span className="dist-count">{count}</span>
        </div>
    );
}

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        api.get('/admin/stats').then(res => {
            setStats(res.data);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;

    const totalUsers = stats?.totalUsers ?? 0;
    const totalStores = stats?.totalStores ?? 0;
    const totalRatings = stats?.totalRatings ?? 0;
    const avgPlatformRating = stats?.avgPlatformRating ?? 0;
    const storesWithNoOwner = stats?.storesWithNoOwner ?? 0;
    const usersByRole = stats?.usersByRole ?? {};
    const ratingDist = stats?.ratingDistribution ?? { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    const topStores = stats?.topStores ?? [];

    const storeOwnerCount = usersByRole['STORE_OWNER'] ?? 0;
    const adminCount = usersByRole['ADMIN'] ?? 0;
    const normalUserCount = usersByRole['USER'] ?? 0;

    return (
        <div className="page-container">
            {/* Hero */}
            <div className="admin-hero-banner">
                <img
                    src="https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=1400&auto=format&fit=crop&q=70"
                    alt="Admin Dashboard"
                    className="admin-hero-img"
                />
                <div className="admin-hero-overlay">
                    <div className="admin-hero-text">
                        <h1>🛡️ Admin Dashboard</h1>
                        <p>Platform-wide analytics &amp; management overview</p>
                    </div>
                    <div className="hero-quick-actions">
                        <button className="btn-primary hero-add-btn" onClick={() => navigate('/admin/users')}>👥 Manage Users</button>
                        <button className="btn-outline hero-add-btn" onClick={() => navigate('/admin/stores')}>🏪 Manage Stores</button>
                    </div>
                </div>
            </div>

            {/* KPI Cards — 6 cards */}
            <div className="stats-grid stats-grid-6">
                <KpiCard icon="👥" value={totalUsers} label="Total Users" accent="stat-users" />
                <KpiCard icon="🏪" value={totalStores} label="Total Stores" accent="stat-stores" />
                <KpiCard icon="⭐" value={totalRatings} label="Total Ratings" accent="stat-ratings" />
                <KpiCard
                    icon="📊"
                    value={avgPlatformRating > 0 ? avgPlatformRating.toFixed(1) : '—'}
                    label="Avg Platform Rating"
                    accent="stat-avg"
                    sub={avgPlatformRating > 0 ? '★'.repeat(Math.round(avgPlatformRating)) + '☆'.repeat(5 - Math.round(avgPlatformRating)) : ''}
                />
                <KpiCard icon="🏷️" value={storeOwnerCount} label="Store Owners" accent="stat-owners" />
                <KpiCard icon="🔓" value={storesWithNoOwner} label="Unowned Stores" accent="stat-unowned" />
            </div>

            {/* Bottom two-column analytics */}
            <div className="analytics-row">

                {/* Role Breakdown */}
                <div className="analytics-card">
                    <div className="analytics-card-header">
                        <span className="analytics-icon">👤</span>
                        <h2 className="analytics-title">User Role Breakdown</h2>
                    </div>
                    <div className="role-bars">
                        <RoleBar label="Normal Users" count={normalUserCount} total={totalUsers} color="#6366f1" />
                        <RoleBar label="Store Owners" count={storeOwnerCount} total={totalUsers} color="#8b5cf6" />
                        <RoleBar label="Admins" count={adminCount} total={totalUsers} color="#a855f7" />
                    </div>
                </div>

                {/* Rating Distribution */}
                <div className="analytics-card">
                    <div className="analytics-card-header">
                        <span className="analytics-icon">📈</span>
                        <h2 className="analytics-title">Rating Distribution</h2>
                    </div>
                    <div className="dist-bars">
                        {[5, 4, 3, 2, 1].map(star => (
                            <DistBar key={star} star={star} count={ratingDist[star] ?? 0} total={totalRatings} />
                        ))}
                    </div>
                </div>

            </div>

            {/* Top Stores Leaderboard */}
            <div className="analytics-card leaderboard-card" style={{ marginTop: 20 }}>
                <div className="analytics-card-header">
                    <span className="analytics-icon">🏆</span>
                    <h2 className="analytics-title">Top 5 Stores Leaderboard</h2>
                    <button className="analytics-link" onClick={() => navigate('/admin/stores')}>View All →</button>
                </div>
                {topStores.length === 0 ? (
                    <div className="leaderboard-empty">No rated stores yet</div>
                ) : (
                    <div className="leaderboard-list">
                        {topStores.map((store, idx) => (
                            <div key={store.id} className={`leaderboard-row ${idx < 3 ? 'leaderboard-top' : ''}`}>
                                <span className="leaderboard-rank">
                                    {idx < 3 ? MEDALS[idx] : `#${idx + 1}`}
                                </span>
                                <div className="leaderboard-info">
                                    <span className="leaderboard-name">{store.name}</span>
                                    <span className="leaderboard-meta">{store.ratingCount} rating{store.ratingCount !== 1 ? 's' : ''}</span>
                                </div>
                                <div className="leaderboard-rating">
                                    <span className="leaderboard-stars">
                                        {'★'.repeat(Math.round(store.avgRating))}{'☆'.repeat(5 - Math.round(store.avgRating))}
                                    </span>
                                    <span className="leaderboard-avg">{store.avgRating.toFixed(1)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
