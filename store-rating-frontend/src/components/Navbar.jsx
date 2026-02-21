import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Navbar.css';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const getLinks = () => {
        if (!user) return null;
        if (user.role === 'ADMIN') return (
            <>
                <Link to="/admin/dashboard">Dashboard</Link>
                <Link to="/admin/users">Users</Link>
                <Link to="/admin/stores">Stores</Link>
            </>
        );
        if (user.role === 'USER') return (
            <>
                <Link to="/user/stores">Browse Stores</Link>
                <Link to="/user/password">Update Password</Link>
            </>
        );
        if (user.role === 'STORE_OWNER') return (
            <>
                <Link to="/owner/dashboard">My Dashboard</Link>
                <Link to="/owner/password">Update Password</Link>
            </>
        );
    };

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <span className="brand-icon">⭐</span>
                <span className="brand-text">StoreRate</span>
            </div>
            <div className="navbar-links">
                {getLinks()}
            </div>
            {user && (
                <div className="navbar-right">
                    <div className="user-badge">
                        <span className="user-role">{user.role}</span>
                        <span className="user-name">{user.name}</span>
                    </div>
                    <button className="btn-logout" onClick={handleLogout}>Logout</button>
                </div>
            )}
        </nav>
    );
}
