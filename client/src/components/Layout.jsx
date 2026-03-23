import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import * as Separator from '@radix-ui/react-separator';
import {
  LayoutDashboard,
  Building2,
  ClipboardList,
  Settings,
  FileText,
  Menu,
  Search,
  User,
  Users,
  LogOut,
  PlayCircle
} from 'lucide-react';

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/clients', label: 'Clients', icon: Building2 },
  { to: '/admin/tests', label: 'Test Management', icon: ClipboardList },
  { to: '/admin/assessments', label: 'Take Assessment', icon: PlayCircle }
];

function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('isAdminLoggedIn');
    navigate('/admin/login');
  };

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <div className="app-container">
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <motion.div
            className="logo"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <img
              src="https://skopeindia.com/wp-content/uploads/2025/11/cropped-seal1-2.png"
              alt="SEAL Logo"
              className="logo-image"
            />
          </motion.div>
          <p className="logo-subtitle">Admin Portal</p>
        </div>

        <nav className="nav">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            const active = isActive(item.to);
            return (
              <motion.div
                key={item.to}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={item.to}
                  className={`nav-item ${active ? 'nav-item-active' : ''}`}
                >
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    className="nav-icon-wrapper"
                  >
                    <Icon size={20} />
                  </motion.div>
                  <span>{item.label}</span>
                  {active && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="active-indicator"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    />
                  )}
                </Link>
              </motion.div>
            );
          })}
        </nav>
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className="mobile-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      <div className="main">
        <motion.header
          className="header"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <motion.button
            className="hamburger"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Toggle menu"
          >
            <Menu size={24} />
          </motion.button>

          <motion.h1
            className="page-title"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {navItems.find(item => isActive(item.to))?.label || 'Admin Portal'}
          </motion.h1>

          <div className="header-right">
            <motion.div
              className={`search-wrapper ${searchFocused ? 'search-focused' : ''}`}
              animate={{
                width: searchFocused ? '320px' : '280px',
                scale: searchFocused ? 1.02 : 1
              }}
              transition={{ type: 'spring', damping: 20 }}
            >
              <Search size={18} className="search-icon" />
              <input
                type="search"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                className="search-input"
                aria-label="Search"
              />
            </motion.div>

            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <motion.button
                  className="profile-button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label="Admin menu"
                >
                  <div className="avatar">
                    <User size={20} />
                  </div>
                </motion.button>
              </DropdownMenu.Trigger>

              <DropdownMenu.Portal>
                <DropdownMenu.Content className="dropdown-content" sideOffset={5}>
                  <DropdownMenu.Item className="dropdown-item">
                    <User size={16} />
                    Profile
                  </DropdownMenu.Item>
                  <DropdownMenu.Item className="dropdown-item">
                    <Users size={16} />
                    Team
                  </DropdownMenu.Item>
                  <Separator.Root className="dropdown-separator" />
                  <DropdownMenu.Item className="dropdown-item logout" onClick={handleLogout}>
                    <LogOut size={16} />
                    Logout
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </motion.header>

        <div className="content">
          {children}
        </div>
      </div>
    </div>
  );
}

export default Layout;
