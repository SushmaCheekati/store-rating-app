import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../../api/api';
import '../../styles/Admin.css';

const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,16}$/;

function AddUserModal({ onClose, onSuccess }) {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const onSubmit = async (data) => {
        setLoading(true);
        setError('');
        try {
            await api.post('/admin/users', data);
            onSuccess();
            onClose();
        } catch (err) {
            const msg = err.response?.data?.message;
            setError(Array.isArray(msg) ? msg.join(', ') : (msg || 'Failed to create user'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Add New User</h2>
                    <button className="modal-close" onClick={onClose}>✕</button>
                </div>
                <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
                    {error && <div className="alert alert-error">{error}</div>}
                    <div className="form-group">
                        <label>Full Name <span className="hint">(20-60 chars)</span></label>
                        <input type="text" placeholder="Full name" {...register('name', {
                            required: 'Name is required',
                            minLength: { value: 20, message: 'At least 20 characters' },
                            maxLength: { value: 60, message: 'Max 60 characters' },
                        })} />
                        {errors.name && <span className="field-error">{errors.name.message}</span>}
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input type="email" placeholder="user@example.com" {...register('email', { required: 'Email required' })} />
                        {errors.email && <span className="field-error">{errors.email.message}</span>}
                    </div>
                    <div className="form-group">
                        <label>Address <span className="hint">(max 400 chars)</span></label>
                        <textarea placeholder="Address..." rows={2} {...register('address', {
                            required: 'Address is required',
                            maxLength: { value: 400, message: 'Max 400 characters' }
                        })} />
                        {errors.address && <span className="field-error">{errors.address.message}</span>}
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input type="password" placeholder="••••••••" {...register('password', {
                            required: 'Password required',
                            pattern: { value: PASSWORD_REGEX, message: '8-16 chars, 1 uppercase, 1 special' }
                        })} />
                        {errors.password && <span className="field-error">{errors.password.message}</span>}
                    </div>
                    <div className="form-group">
                        <label>Role</label>
                        <select {...register('role', { required: true })}>
                            <option value="USER">Normal User</option>
                            <option value="STORE_OWNER">Store Owner</option>
                            <option value="ADMIN">Admin</option>
                        </select>
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Creating...' : 'Create User'}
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
    { key: 'role', label: 'Role' },
];

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [sortKey, setSortKey] = useState('name');
    const [sortDir, setSortDir] = useState('asc');
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();

    const fetchUsers = () => {
        setLoading(true);
        api.get('/admin/users', { params: { search, role: roleFilter, sortBy: sortKey, sortDir } })
            .then(res => { setUsers(res.data); setLoading(false); })
            .catch(() => setLoading(false));
    };

    useEffect(() => { fetchUsers(); }, [search, roleFilter, sortKey, sortDir]);

    const handleSort = (key) => {
        if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        else { setSortKey(key); setSortDir('asc'); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this user?')) return;
        await api.delete(`/admin/users/${id}`);
        fetchUsers();
    };

    const getRoleBadge = (role) => {
        const cls = { ADMIN: 'badge-admin', USER: 'badge-user', STORE_OWNER: 'badge-owner' };
        return <span className={`badge ${cls[role] || ''}`}>{role}</span>;
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1>Users</h1>
                    <p>Manage all registered users</p>
                </div>
                <button className="btn-primary" onClick={() => setShowModal(true)}>+ Add User</button>
            </div>

            <div className="filters-bar">
                <input
                    className="search-input"
                    type="text"
                    placeholder="🔍 Search by name or email..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
                <select className="filter-select" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
                    <option value="">All Roles</option>
                    <option value="ADMIN">Admin</option>
                    <option value="USER">User</option>
                    <option value="STORE_OWNER">Store Owner</option>
                </select>
            </div>

            {loading ? <div className="spinner-container"><div className="spinner"></div></div> : (
                <div className="table-card">
                    <table className="data-table">
                        <thead>
                            <tr>
                                {SORTABLE_COLS.map(col => (
                                    <th key={col.key} onClick={() => handleSort(col.key)} className="sortable-th">
                                        {col.label} {sortKey === col.key ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
                                    </th>
                                ))}
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.length === 0 ? (
                                <tr><td colSpan={5} className="empty-row">No users found</td></tr>
                            ) : users.map(u => (
                                <tr key={u.id} className="table-row-hover">
                                    <td><span className="clickable" onClick={() => navigate(`/admin/users/${u.id}`)}>{u.name}</span></td>
                                    <td>{u.email}</td>
                                    <td className="truncate-cell">{u.address}</td>
                                    <td>{getRoleBadge(u.role)}</td>
                                    <td>
                                        <button className="btn-icon btn-view" onClick={() => navigate(`/admin/users/${u.id}`)}>👁</button>
                                        <button className="btn-icon btn-delete" onClick={() => handleDelete(u.id)}>🗑</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showModal && <AddUserModal onClose={() => setShowModal(false)} onSuccess={fetchUsers} />}
        </div>
    );
}
