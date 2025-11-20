import React from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/auth';
import { LogOut, Menu, X } from 'lucide-react';

const Navbar = ({ isOpen, setIsOpen }) => {
  const navigate = useNavigate();
  const user = authService.getUser();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-left">
          <h1 className="navbar-logo">📋 Subscriptions</h1>
          <button 
            className="menu-toggle"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        <div className={`navbar-menu ${isOpen ? 'open' : ''}`}>
          <div className="navbar-links">
            <a href="/" className="nav-link">Home</a>
            <a href="/dashboard" className="nav-link">Dashboard</a>
            {user?.role === 'Admin' && (
              <a href="/admin" className="nav-link admin-link">Admin Panel</a>
            )}
          </div>

          <div className="navbar-right">
            <span className="user-info">
              👤 {user?.email}
              <span className="badge">{user?.role}</span>
            </span>
            <button 
              className="logout-btn"
              onClick={handleLogout}
            >
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;