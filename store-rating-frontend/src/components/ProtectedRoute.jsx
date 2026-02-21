import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ children, role }) {
    const { user, token } = useAuth();

    if (!token || !user) {
        return <Navigate to="/" replace />;
    }

    if (role && user.role !== role) {
        // redirect to appropriate dashboard
        const redirectMap = {
            ADMIN: '/admin/dashboard',
            USER: '/user/stores',
            STORE_OWNER: '/owner/dashboard',
        };
        return <Navigate to={redirectMap[user.role] || '/'} replace />;
    }

    return children;
}
