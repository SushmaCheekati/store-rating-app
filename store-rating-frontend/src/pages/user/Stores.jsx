import { useEffect, useState } from 'react';
import api from '../../api/api';
import '../../styles/User.css';
import { getStoreImage } from '../../utils/storeImage';

function StarRating({ value, onChange, disabled }) {
    const [hovered, setHovered] = useState(0);
    return (
        <div className="star-rating">
            {[1, 2, 3, 4, 5].map(star => (
                <span
                    key={star}
                    className={`star ${(hovered || value) >= star ? 'star-filled' : 'star-empty'} ${disabled ? 'star-disabled' : ''}`}
                    onClick={() => !disabled && onChange(star)}
                    onMouseEnter={() => !disabled && setHovered(star)}
                    onMouseLeave={() => !disabled && setHovered(0)}
                >
                    ★
                </span>
            ))}
        </div>
    );
}

const SORT_OPTIONS = [
    { value: 'name-asc', label: 'Name (A → Z)' },
    { value: 'name-desc', label: 'Name (Z → A)' },
    { value: 'rating-desc', label: 'Rating (High → Low)' },
    { value: 'rating-asc', label: 'Rating (Low → High)' },
];

export default function UserStores() {
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('name-asc');
    const [ratingMap, setRatingMap] = useState({});
    const [submitting, setSubmitting] = useState({});
    const [message, setMessage] = useState({});

    const fetchStores = () => {
        setLoading(true);
        api.get('/stores', { params: { search } })
            .then(res => {
                setStores(res.data);
                const rm = {};
                res.data.forEach(s => {
                    if (s.myRating) rm[s.id] = { value: s.myRating, id: s.myRatingId };
                });
                setRatingMap(rm);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    };

    useEffect(() => {
        const timer = setTimeout(fetchStores, 300);
        return () => clearTimeout(timer);
    }, [search]);

    const handleRate = async (storeId, value) => {
        const existing = ratingMap[storeId];
        setSubmitting(s => ({ ...s, [storeId]: true }));
        try {
            if (existing) {
                await api.patch(`/ratings/${existing.id}`, { value });
                setRatingMap(r => ({ ...r, [storeId]: { ...existing, value } }));
                setMessage(m => ({ ...m, [storeId]: '✓ Rating updated!' }));
            } else {
                const res = await api.post('/ratings', { storeId, value });
                setRatingMap(r => ({ ...r, [storeId]: { value, id: res.data.id } }));
                setMessage(m => ({ ...m, [storeId]: '✓ Rating submitted!' }));
            }
            fetchStores();
        } catch {
            setMessage(m => ({ ...m, [storeId]: '✗ Failed to submit rating' }));
        } finally {
            setSubmitting(s => ({ ...s, [storeId]: false }));
            setTimeout(() => setMessage(m => ({ ...m, [storeId]: '' })), 3000);
        }
    };

    const sortedStores = [...stores].sort((a, b) => {
        if (sort === 'name-asc') return a.name.localeCompare(b.name);
        if (sort === 'name-desc') return b.name.localeCompare(a.name);
        if (sort === 'rating-desc') return (b.overallRating || 0) - (a.overallRating || 0);
        if (sort === 'rating-asc') return (a.overallRating || 0) - (b.overallRating || 0);
        return 0;
    });

    const renderAvgStars = (avg) => {
        const filled = Math.round(avg);
        return <span className="stars-display">{'★'.repeat(filled)}{'☆'.repeat(5 - filled)}</span>;
    };

    return (
        <div className="page-container">
            {/* Page Hero Banner */}
            <div className="stores-hero-banner">
                <img
                    src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1400&auto=format&fit=crop&q=70"
                    alt="Browse Stores"
                    className="stores-hero-img"
                />
                <div className="stores-hero-overlay">
                    <h1 className="stores-hero-title">🏪 Browse Stores</h1>
                    <p className="stores-hero-sub">Discover and rate amazing stores near you</p>
                </div>
            </div>

            <div className="filters-bar" style={{ marginTop: '20px' }}>
                <input
                    className="search-input"
                    type="text"
                    placeholder="🔍 Search stores by name or address..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
                <select
                    className="sort-select"
                    value={sort}
                    onChange={e => setSort(e.target.value)}
                >
                    {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
            </div>

            {loading ? (
                <div className="spinner-container"><div className="spinner"></div></div>
            ) : sortedStores.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">🏪</div>
                    <h3>No stores found</h3>
                    <p>Try a different search term</p>
                </div>
            ) : (
                <div className="stores-grid">
                    {sortedStores.map(store => (
                        <div key={store.id} className="store-card">
                            {/* Store photo thumbnail */}
                            <div className="store-card-image-wrap">
                                <img
                                    src={getStoreImage(store.name)}
                                    alt={store.name}
                                    className="store-card-image"
                                    loading="lazy"
                                />
                                <div className="store-card-img-overlay" />
                                {ratingMap[store.id] && (
                                    <div className="store-rated-badge">✓ Rated</div>
                                )}
                            </div>

                            <div className="store-card-body">
                                <div className="store-card-header">
                                    <div className="store-initial">{store.name?.charAt(0)}</div>
                                    <div className="store-card-info">
                                        <h3>{store.name}</h3>
                                        <p className="store-email">{store.email}</p>
                                    </div>
                                </div>
                                <div className="store-address">📍 {store.address}</div>
                                <div className="store-avg-rating">
                                    {renderAvgStars(store.overallRating || 0)}
                                    <span className="avg-label">
                                        {store.overallRating ? `${store.overallRating.toFixed(1)} out of 5` : 'No ratings yet'}
                                    </span>
                                </div>
                                <div className="store-rating-section">
                                    <label className="rating-label">
                                        {ratingMap[store.id] ? 'Your rating:' : 'Rate this store:'}
                                    </label>
                                    <StarRating
                                        value={ratingMap[store.id]?.value || 0}
                                        onChange={(v) => handleRate(store.id, v)}
                                        disabled={submitting[store.id]}
                                    />
                                    {message[store.id] && (
                                        <span className={`rating-msg ${message[store.id].startsWith('✓') ? 'msg-success' : 'msg-error'}`}>
                                            {message[store.id]}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
