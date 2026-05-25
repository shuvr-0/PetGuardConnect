import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import { Heart } from 'lucide-react';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-tw-bg-card shadow-md px-6 py-4 flex justify-between items-center">
      <Link to="/" className="flex items-center space-x-2">
        <Heart className="h-6 w-6 text-tw-accent" />
        <span className="text-xl font-bold text-tw-text-dark">PetGuard Connect</span>
      </Link>
      
      <div className="space-x-4">
        {!isAuthenticated ? (
          <>
            <Link to="/login" className="text-tw-text-muted hover:text-tw-primary">Login</Link>
            <Link to="/register" className="bg-tw-primary text-white px-4 py-2 rounded-md hover:bg-tw-primary-hover transition">Register</Link>
          </>
        ) : (
          <>
            {user?.role === 'Volunteer' && (
              <>
                <Link to="/volunteer/dashboard" className="text-tw-text-muted hover:text-tw-primary transition">Volunteer Hub</Link>
                <Link to="/volunteer/credentials" className="text-tw-text-muted hover:text-tw-primary transition">Credentials</Link>
              </>
            )}
            {user?.role === 'GovBody' && (
              <>
                <Link to="/gov/dispatch" className="text-tw-text-muted hover:text-tw-primary transition">Dispatch Center</Link>
                <Link to="/gov/volunteers" className="text-tw-text-muted hover:text-tw-primary transition">Volunteers</Link>
              </>
            )}
            {user?.role === 'Admin' && (
              <Link to="/admin/dashboard" className="text-tw-text-muted hover:text-tw-primary transition">Admin Panel</Link>
            )}
            <button 
              onClick={handleLogout}
              className="bg-slate-100 text-tw-text-dark px-4 py-2 rounded-md hover:bg-slate-200 ml-4 transition"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
