import { useEffect, useState } from 'react';
import api from '../../api/api';
import '../../styles/Owner.css';

function SortableTh({ label, sortKey, currentKey, currentDir, onSort }) {
    const active = currentKey === sortKey;
    return (
        <th onClick={() => onSort(sortKey)} className="sortable-th">
            {label} {active ? (currentDir === 'asc' ? '↑' : '↓') : '↕'}
        </th>
    );
}

export default function OwnerDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [sortKey, setSortKey] = useState('ratedAt');
    const [sortDir, setSortDir] = useState('desc');

    useEffect(() => {
        api.get('/owner/dashboard')
            .then(res => { setData(res.data); setLoading(false); })
            .catch(err => { setError(err.response?.data?.message || 'Failed to load dashboard'); setLoading(false); });
    }, []);

    const handleSort = (key) => {
        if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        else { setSortKey(key); setSortDir('asc'); }
    };

    const sorted = (data?.raters || []).slice().sort((a, b) => {
        let aVal = a[sortKey], bVal = b[sortKey];
        if (sortKey === 'ratedAt') { aVal = new Date(aVal); bVal = new Date(bVal); }
        if (sortKey === 'value') { aVal = Number(aVal); bVal = Number(bVal); }
        if (typeof aVal === 'string') aVal = aVal.toLowerCase();
        if (typeof bVal === 'string') bVal = bVal.toLowerCase();
        if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
        return 0;
    });

    const renderStars = (avg) => {
        const filled = Math.round(avg);
        return '★'.repeat(filled) + '☆'.repeat(5 - filled);
    };

    if (loading) return <div className="spinner-container"><div className="spinner"></div></div>;
    if (error) return <div className="page-container"><div className="alert alert-error">{error}</div></div>;

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1>Owner Dashboard</h1>
                    <p>{data?.storeName}</p>
                </div>
            </div>

            <div className="owner-stats">
                <div className="owner-stat-card">
                    <div className="owner-stat-icon">⭐</div>
                    <div className="owner-stat-number">{data?.avgRating?.toFixed(1) || '0.0'}</div>
                    <div className="owner-stat-label">Average Rating</div>
                    <div className="owner-stars">{renderStars(data?.avgRating || 0)}</div>
                </div>
                <div className="owner-stat-card">
                    <div className="owner-stat-icon">👥</div>
                    <div className="owner-stat-number">{data?.totalRatings || 0}</div>
                    <div className="owner-stat-label">Total Ratings</div>
                </div>
            </div>

            <div className="section-header">
                <h2>People Who Rated Your Store</h2>
            </div>

            {sorted.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">⭐</div>
                    <h3>No ratings yet</h3>
                    <p>Your store hasn't received any ratings yet</p>
                </div>
            ) : (
                <div className="table-card">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <SortableTh label="Customer Name" sortKey="userName" currentKey={sortKey} currentDir={sortDir} onSort={handleSort} />
                                <SortableTh label="Email" sortKey="userEmail" currentKey={sortKey} currentDir={sortDir} onSort={handleSort} />
                                <SortableTh label="Rating" sortKey="value" currentKey={sortKey} currentDir={sortDir} onSort={handleSort} />
                                <SortableTh label="Date" sortKey="ratedAt" currentKey={sortKey} currentDir={sortDir} onSort={handleSort} />
                            </tr>
                        </thead>
                        <tbody>
                            {sorted.map(r => (
                                <tr key={r.ratingId} className="table-row-hover">
                                    <td>
                                        <div className="user-cell">
                                            <div className="user-mini-avatar">{r.userName?.charAt(0).toUpperCase()}</div>
                                            <span>{r.userName}</span>
                                        </div>
                                    </td>
                                    <td>{r.userEmail}</td>
                                    <td>
                                        <span className="stars-text inline-stars">{'★'.repeat(r.value)}{'☆'.repeat(5 - r.value)}</span>
                                        <span className="rating-number"> {r.value}</span>
                                    </td>
                                    <td>{new Date(r.ratedAt).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
