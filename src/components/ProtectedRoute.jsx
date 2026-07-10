import {useSelector} from 'react-redux';
import {Navigate, useLocation} from 'react-router-dom';

export default function ProtectedRoute({children, role}) {
    const {user, token , loading} = useSelector((s)=> s.auth);
    const location = useLocation();

    if (loading) {
        return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
        </div>
        );
    }

    if(!token){
        return <Navigate to="/login" state={{from: location}} replace />;
    }

    if(role && user.role !== role){
        return <Navigate to="/" state={{from: location}} replace />;
    }

    return children;

}