import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/api';
import '../../styles/Admin.css';

export default function UserDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get(`/admin/users/${id}`)
            .then(res => { setUser(res.data); setLoading(false); })
            .catch(err => { setError(err.response?.data?.message || 'User not found'); setLoading(false); });
    }, [id]);

    const handleDelete = async () => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        await api.delete(`/admin/users/${id}`);
        navigate('/admin/users');
    };

    const getRoleBadge = (role) => {
        const cls = { ADMIN: 'badge-admin', USER: 'badge-user', STORE_OWNER: 'badge-owner' };
        return <span className={`badge ${cls[role] || ''}`}>{role}</span>;
    };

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
                    <button className="btn-back" onClick={() => navigate('/admin/users')}>← Back to Users</button>
                    <h1>User Details</h1>
                </div>
                <button className="btn-danger" onClick={handleDelete}>🗑 Delete User</button>
            </div>

            <div className="detail-grid">
                <div className="detail-card">
                    <div className="detail-avatar">{user.name?.charAt(0).toUpperCase()}</div>
                    <h2>{user.name}</h2>
                    <div className="detail-role">{getRoleBadge(user.role)}</div>
                    <div className="detail-fields">
                        <div className="detail-field">
                            <span className="field-label">Email</span>
                            <span className="field-value">{user.email}</span>
                        </div>
                        <div className="detail-field">
                            <span className="field-label">Address</span>
                            <span className="field-value">{user.address || '—'}</span>
                        </div>
                        <div className="detail-field">
                            <span className="field-label">Joined</span>
                            <span className="field-value">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</span>
                        </div>
                    </div>
                </div>

                {user.role === 'STORE_OWNER' && user.storeName && (
                    <div className="detail-card">
                        <h3>🏪 Owned Store</h3>
                        <div className="store-detail-info">
                            <div className="detail-field">
                                <span className="field-label">Store Name</span>
                                <span className="field-value">{user.storeName}</span>
                            </div>
                            <div className="detail-field">
                                <span className="field-label">Average Rating</span>
                                <span className="field-value stars-text">
                                    {renderStars(user.storeRating || 0)} ({user.storeRating?.toFixed(1) || '0.0'})
                                </span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
