import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/api';
import '../styles/Auth.css';

export default function Login() {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const { login } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const onSubmit = async (data) => {
        setLoading(true);
        setError('');
        try {
            const res = await api.post('/auth/login', data);
            login(res.data.accessToken, res.data.user);
            const role = res.data.user.role;
            if (role === 'ADMIN') navigate('/admin/dashboard');
            else if (role === 'USER') navigate('/user/stores');
            else navigate('/owner/dashboard');
        } catch (err) {
            if (!err.response) {
                setError('Cannot reach the server. Make sure the backend is running on port 3001.');
            } else {
                setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-split-container">
            {/* Left panel – cute store image */}
            <div className="auth-image-panel">
                <img
                    src="https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=900&auto=format&fit=crop&q=80"
                    alt="Cute colorful storefronts"
                    className="auth-bg-image"
                />
                <div className="auth-image-overlay">
                    <div className="auth-brand">
                        <span className="auth-brand-icon">🏪</span>
                        <h2 className="auth-brand-title">StoreRate</h2>
                        <p className="auth-brand-subtitle">Discover & rate the best stores around you</p>
                    </div>
                    <div className="auth-image-badges">
                        <span className="img-badge">⭐ Trusted Reviews</span>
                        <span className="img-badge">🗺️ Local Stores</span>
                        <span className="img-badge">🎯 Smart Ratings</span>
                    </div>
                </div>
            </div>

            {/* Right panel – form */}
            <div className="auth-form-panel">
                <div className="auth-card">
                    <div className="auth-header">
                        <div className="auth-logo">⭐</div>
                        <h1>Welcome Back</h1>
                        <p>Sign in to your StoreRate account</p>
                    </div>
                    <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
                        {error && <div className="alert alert-error">{error}</div>}
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                id="login-email"
                                placeholder="you@example.com"
                                {...register('email', { required: 'Email is required' })}
                            />
                            {errors.email && <span className="field-error">{errors.email.message}</span>}
                        </div>
                        <div className="form-group">
                            <label>Password</label>
                            <div className="password-wrapper">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    id="login-password"
                                    placeholder="••••••••"
                                    {...register('password', { required: 'Password is required' })}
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
                            {loading ? 'Signing in...' : 'Sign In →'}
                        </button>
                    </form>
                    <div className="auth-footer">
                        <p>New user? <Link to="/register">Create an account</Link></p>
                    </div>
                </div>
            </div>
        </div>
    );
}
