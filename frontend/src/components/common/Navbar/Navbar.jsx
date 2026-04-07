import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import Button from '../Button/Button';
import './Navbar.css';

const Navbar = () => {
  const { user, role, logout } = useContext(AuthContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
  };

  const closeMenu = () => setMenuOpen(false);

  const renderLinks = () => {
    if (!user) {
      return (
        <>
          <Link to="/" onClick={closeMenu}>Home</Link>
          <Link to="/creators" onClick={closeMenu}>Creators</Link>
          <div className="nav-actions">
            <Link to="/login" onClick={closeMenu} className="login-link">Login</Link>
            <Button onClick={() => { navigate('/register'); closeMenu(); }} variant="primary" size="sm">Register</Button>
          </div>
        </>
      );
    }

    if (role === 'admin') {
      return (
        <>
          <Link to="/admin" onClick={closeMenu}>Dashboard</Link>
          <Link to="/admin/users" onClick={closeMenu}>Users</Link>
          <Link to="/admin/content" onClick={closeMenu}>Content</Link>
          <Link to="/admin/subscriptions" onClick={closeMenu}>Subscriptions</Link>
          <div className="nav-actions">
            <Button onClick={handleLogout} variant="secondary" size="sm">Logout</Button>
          </div>
        </>
      );
    }

    if (role === 'creator') {
      return (
        <>
          <Link to="/" onClick={closeMenu}>Home</Link>
          <Link to="/creators" onClick={closeMenu}>Creators</Link>
          <Link to="/dashboard/creator" onClick={closeMenu}>My Dashboard</Link>
          <div className="nav-actions">
            <Link to="/profile" onClick={closeMenu} className="user-profile-link" style={{textDecoration: 'none'}}>
              <div className="user-profile">
                {user.avatar_url ? <img src={user.avatar_url} alt="Avatar" className="avatar" /> : <div className="avatar-placeholder">{user.full_name?.charAt(0) || 'U'}</div>}
                <span>{user.full_name}</span>
              </div>
            </Link>
            <Button onClick={handleLogout} variant="secondary" size="sm">Logout</Button>
          </div>
        </>
      );
    }

    // Subscriber
    return (
      <>
        <Link to="/" onClick={closeMenu}>Home</Link>
        <Link to="/creators" onClick={closeMenu}>Creators</Link>
        <div className="nav-actions">
          <Link to="/profile" onClick={closeMenu} className="user-profile-link" style={{textDecoration: 'none'}}>
            <div className="user-profile">
              {user.avatar_url ? <img src={user.avatar_url} alt="Avatar" className="avatar" /> : <div className="avatar-placeholder">{user.full_name?.charAt(0) || 'U'}</div>}
              <span>{user.full_name}</span>
            </div>
          </Link>
          <Button onClick={handleLogout} variant="secondary" size="sm">Logout</Button>
        </div>
      </>
    );
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="brand" onClick={closeMenu}>
          <img src="/src/assets/logo.png" alt="LoopHole" className="brand-logo" />
          <span className="brand-name">LoopHole</span>
        </Link>
        
        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          {renderLinks()}
        </div>

        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          <span className="line"></span>
          <span className="line"></span>
          <span className="line"></span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
