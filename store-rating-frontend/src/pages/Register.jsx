import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../api/api';
import '../styles/Auth.css';

const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,16}$/;

export default function Register() {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const onSubmit = async (data) => {
        setLoading(true);
        setError('');
        try {
            await api.post('/auth/register', data);
            navigate('/');
        } catch (err) {
            if (!err.response) {
                setError('Cannot reach the server. Make sure the backend is running on port 3001.');
            } else {
                const msg = err.response?.data?.message;
                setError(Array.isArray(msg) ? msg.join(', ') : (msg || 'Registration failed.'));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-split-container auth-split-reverse">
            {/* Left panel – form */}
            <div className="auth-form-panel">
                <div className="auth-card">
                    <div className="auth-header">
                        <div className="auth-logo">⭐</div>
                        <h1>Create Account</h1>
                        <p>Join StoreRate and start rating stores</p>
                    </div>
                    <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
                        {error && <div className="alert alert-error">{error}</div>}
                        <div className="form-group">
                            <label>Full Name <span className="hint">(20–60 characters)</span></label>
                            <input
                                id="reg-name"
                                type="text"
                                placeholder="Your full name"
                                {...register('name', {
                                    required: 'Name is required',
                                    minLength: { value: 20, message: 'Name must be at least 20 characters' },
                                    maxLength: { value: 60, message: 'Name cannot exceed 60 characters' },
                                })}
                            />
                            {errors.name && <span className="field-error">{errors.name.message}</span>}
                        </div>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                id="reg-email"
                                type="email"
                                placeholder="you@example.com"
                                {...register('email', { required: 'Email is required' })}
                            />
                            {errors.email && <span className="field-error">{errors.email.message}</span>}
                        </div>
                        <div className="form-group">
                            <label>Address <span className="hint">(max 400 chars)</span></label>
                            <textarea
                                id="reg-address"
                                placeholder="Your address..."
                                rows={2}
                                {...register('address', {
                                    required: 'Address is required',
                                    maxLength: { value: 400, message: 'Address cannot exceed 400 characters' },
                                })}
                            />
                            {errors.address && <span className="field-error">{errors.address.message}</span>}
                        </div>
                        <div className="form-group">
                            <label>Password <span className="hint">(8–16 chars, 1 uppercase, 1 special)</span></label>
                            <div className="password-wrapper">
                                <input
                                    id="reg-password"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    {...register('password', {
                                        required: 'Password is required',
                                        pattern: { value: PASSWORD_REGEX, message: 'Must be 8-16 chars with uppercase & special character' },
                                    })}
                                />
                                <button
                                    type="button"
                                    className="toggle-password"
                                    onClick={() => setShowPassword(v => !v)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword ? '🙈' : '👁'}
                                </button>
                            </div>
                            {errors.password && <span className="field-error">{errors.password.message}</span>}
                        </div>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Creating account...' : 'Create Account →'}
                        </button>
                    </form>
                    <div className="auth-footer">
                        <p>Already have an account? <Link to="/">Sign in</Link></p>
                    </div>
                </div>
            </div>

            {/* Right panel – image */}
            <div className="auth-image-panel">
                <img
                    src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&auto=format&fit=crop&q=80"
                    alt="Cozy store interior"
                    className="auth-bg-image"
                />
                <div className="auth-image-overlay">
                    <div className="auth-brand">
                        <span className="auth-brand-icon">🛍️</span>
                        <h2 className="auth-brand-title">Join the Community</h2>
                        <p className="auth-brand-subtitle">Help others find amazing stores by sharing your experience</p>
                    </div>
                    <div className="auth-image-badges">
                        <span className="img-badge">🌟 Rate Stores</span>
                        <span className="img-badge">💬 Share Reviews</span>
                        <span className="img-badge">🏆 Top Picks</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
