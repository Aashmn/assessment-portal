import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function Header({ onLoginClick }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isLoggedIn } = useAuth();
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Home' },
    { path: '/about', label: 'About SEAL' },
    { path: '/solutions', label: 'Solutions' },
    { path: '/coaches', label: 'Coaches' },
    { path: '/contact', label: 'Contact Us' },
  ];

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const handleLoginClick = () => {
    if (onLoginClick) {
      onLoginClick();
    }
  };

  return (
    <header className="site-header">
      <div className="site-header-content">
        <Link to="/" className="site-logo">
          <img
            src="https://skopeindia.com/wp-content/uploads/2025/11/cropped-seal1-2.png"
            alt="SEAL Logo"
          />
        </Link>
        
        <nav className="site-nav">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`site-nav-item ${isActive(item.path) ? 'active' : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="site-header-right">
          {onLoginClick ? (
            <button className="site-login-btn" onClick={handleLoginClick}>
              <User size={18} />
              <span>{isLoggedIn ? 'Account' : 'Login'}</span>
            </button>
          ) : (
            <Link to="/" className="site-login-btn">
              <User size={18} />
              <span>{isLoggedIn ? 'Account' : 'Login'}</span>
            </Link>
          )}
          <button 
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <nav className="site-mobile-nav">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`site-mobile-nav-item ${isActive(item.path) ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

export default Header;
