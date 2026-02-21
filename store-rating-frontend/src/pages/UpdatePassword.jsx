import { useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../api/api';
import '../styles/Auth.css';

const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*]).{8,16}$/;

export default function UpdatePassword() {
    const { register, handleSubmit, formState: { errors }, reset } = useForm();
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [showOld, setShowOld] = useState(false);
    const [showNew, setShowNew] = useState(false);

    const onSubmit = async (data) => {
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            await api.patch('/auth/password', data);
            setSuccess('Password updated successfully!');
            reset();
        } catch (err) {
            const msg = err.response?.data?.message;
            setError(Array.isArray(msg) ? msg.join(', ') : (msg || 'Update failed.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <h1>Update Password</h1>
                <p>Change your account password</p>
            </div>
            <div className="form-card">
                <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
                    {error && <div className="alert alert-error">{error}</div>}
                    {success && <div className="alert alert-success">{success}</div>}
                    <div className="form-group">
                        <label>Current Password</label>
                        <div className="password-wrapper">
                            <input
                                id="old-password"
                                type={showOld ? 'text' : 'password'}
                                placeholder="Your current password"
                                {...register('oldPassword', { required: 'Current password is required' })}
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowOld(v => !v)}
                                aria-label={showOld ? 'Hide password' : 'Show password'}
                            >
                                {showOld ? '🙈' : '👁'}
                            </button>
                        </div>
                        {errors.oldPassword && <span className="field-error">{errors.oldPassword.message}</span>}
                    </div>
                    <div className="form-group">
                        <label>New Password <span className="hint">(8–16 chars, 1 uppercase, 1 special)</span></label>
                        <div className="password-wrapper">
                            <input
                                id="new-password"
                                type={showNew ? 'text' : 'password'}
                                placeholder="Your new password"
                                {...register('newPassword', {
                                    required: 'New password is required',
                                    pattern: { value: PASSWORD_REGEX, message: 'Must be 8-16 chars with uppercase & special character' },
                                })}
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => setShowNew(v => !v)}
                                aria-label={showNew ? 'Hide password' : 'Show password'}
                            >
                                {showNew ? '🙈' : '👁'}
                            </button>
                        </div>
                        {errors.newPassword && <span className="field-error">{errors.newPassword.message}</span>}
                    </div>
                    <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? 'Updating...' : 'Update Password'}
                    </button>
                </form>
            </div>
        </div>
    );
}
