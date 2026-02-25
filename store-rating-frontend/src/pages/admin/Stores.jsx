import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../../api/api';
import '../../styles/Admin.css';
import { getStoreImage } from '../../utils/storeImage';

function AddStoreModal({ onClose, onSuccess }) {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [users, setUsers] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        api.get('/admin/users', { params: { role: 'STORE_OWNER' } })
            .then(res => setUsers(res.data));
    }, []);

    const onSubmit = async (data) => {
        setLoading(true);
        setError('');
        try {
            const payload = {
                ...data,
                // HTML selects return strings — convert to number, omit if blank
                ownerId: data.ownerId ? Number(data.ownerId) : undefined,
            };
            await api.post('/admin/stores', payload);
            onSuccess();
            onClose();
        } catch (err) {
            const msg = err.response?.data?.message;
            setError(Array.isArray(msg) ? msg.join(', ') : (msg || 'Failed to create store'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Add New Store</h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>
                <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
                    {error && <div className="alert alert-error">{error}</div>}
                    <div className="form-group">
                        <label>Store Name <span className="hint">(20-60 chars)</span></label>
                        <input type="text" placeholder="Store name" {...register('name', {
                            required: 'Name is required',
                            minLength: { value: 20, message: 'At least 20 characters' },
                            maxLength: { value: 60, message: 'Max 60 characters' },
                        })} />
                        {errors.name && <span className="field-error">{errors.name.message}</span>}
                    </div>
                    <div className="form-group">
                        <label>Store Email</label>
                        <input type="email" placeholder="store@example.com" {...register('email', { required: 'Email required' })} />
                        {errors.email && <span className="field-error">{errors.email.message}</span>}
                    </div>
                    <div className="form-group">
                        <label>Address <span className="hint">(max 400 chars)</span></label>
                        <textarea placeholder="Store address..." rows={2} {...register('address', {
                            required: 'Address is required',
                            maxLength: { value: 400, message: 'Max 400 characters' }
                        })} />
                        {errors.address && <span className="field-error">{errors.address.message}</span>}
                    </div>
                    <div className="form-group">
                        <label>Store Owner <span className="hint">(optional)</span></label>
                        <select {...register('ownerId')}>
                            <option value="">No owner assigned</option>
                            {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
                        </select>
                        {errors.ownerId && <span className="field-error">{errors.ownerId.message}</span>}
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Creating...' : 'Create Store'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

const SORTABLE_COLS = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
];

export default function AdminStores() {
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [sortKey, setSortKey] = useState('name');
    const [sortDir, setSortDir] = useState('asc');
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();

    const fetchStores = () => {
        setLoading(true);
        api.get('/admin/stores', { params: { search, sortBy: sortKey, sortDir } })
            .then(res => { setStores(res.data); setLoading(false); })
            .catch(() => setLoading(false));
    };

    useEffect(() => { fetchStores(); }, [search, sortKey, sortDir]);

    const handleSort = (key) => {
        if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        else { setSortKey(key); setSortDir('asc'); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this store?')) return;
        await api.delete(`/admin/stores/${id}`);
        fetchStores();
    };

    const renderStars = (avg) => {
        const filled = Math.round(avg);
        return '★'.repeat(filled) + '☆'.repeat(5 - filled);
    };

    return (
        <div className="page-container">
            {/* Hero banner */}
            <div className="admin-hero-banner">
                <img
                    src="https://images.unsplash.com/photo-1534723452862-4c874018d66d?w=1400&auto=format&fit=crop&q=70"
                    alt="Stores Management"
                    className="admin-hero-img"
                />
                <div className="admin-hero-overlay">
                    <div className="admin-hero-text">
                        <h1>🏪 Stores Management</h1>
                        <p>View, search and manage all registered stores</p>
                    </div>
                    <button className="btn-primary hero-add-btn" onClick={() => setShowModal(true)}>+ Add Store</button>
                </div>
            </div>

            <div className="filters-bar" style={{ marginTop: '20px' }}>
                <input
                    className="search-input"
                    type="text"
                    placeholder="🔍 Search by name or address..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            {loading ? <div className="spinner-container"><div className="spinner"></div></div> : (
                <div className="table-card">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th style={{ width: 60 }}></th>
                                {SORTABLE_COLS.map(col => (
                                    <th key={col.key} onClick={() => handleSort(col.key)} className="sortable-th">
                                        {col.label} {sortKey === col.key ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
                                    </th>
                                ))}
                                <th>Owner</th>
                                <th>Avg Rating</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stores.length === 0 ? (
                                <tr><td colSpan={7} className="empty-row">No stores found</td></tr>
                            ) : stores.map(s => (
                                <tr key={s.id} className="table-row-hover">
                                    <td>
                                        <img
                                            src={getStoreImage(s.name)}
                                            alt={s.name}
                                            className="store-table-thumb"
                                            loading="lazy"
                                        />
                                    </td>
                                    <td><strong>{s.name}</strong></td>
                                    <td>{s.email}</td>
                                    <td className="truncate-cell">{s.address}</td>
                                    <td>
                                        {s.owner ? (
                                            <span className="clickable" onClick={() => navigate(`/admin/users/${s.owner.id}`)}>
                                                {s.owner.name}
                                            </span>
                                        ) : '—'}
                                    </td>
                                    <td>
                                        <span className="stars-text">{renderStars(s.overallRating || 0)}</span>
                                        <span className="avg-number"> {s.overallRating?.toFixed(1) || '0.0'}</span>
                                    </td>
                                    <td>
                                        <button className="btn-icon btn-delete" onClick={() => handleDelete(s.id)}>🗑</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showModal && <AddStoreModal onClose={() => setShowModal(false)} onSuccess={fetchStores} />}
        </div>
    );
}
