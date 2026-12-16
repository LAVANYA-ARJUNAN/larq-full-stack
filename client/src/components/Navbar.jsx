import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Search, Settings, ShieldCheck, ShoppingBag, User, X } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import useCart from '../hooks/useCart';
import useSettings from '../hooks/useSettings';
import BrandLogo from './BrandLogo';
import SearchModal from './SearchModal';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount, openDrawer } = useCart();
  const { settings } = useSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <>
      {settings.announcementEnabled && settings.announcementText && (
        <div className="announcement-bar">
          <span>{settings.announcementText}</span>
        </div>
      )}

      {settings.maintenanceBanner && (
        <div
          style={{
            background: '#fef3c7',
            color: '#92400e',
            fontSize: '0.8rem',
            fontWeight: 500,
            padding: '8px 16px',
            textAlign: 'center',
            borderBottom: '1px solid #fde68a',
          }}
        >
          {settings.maintenanceBanner}
        </div>
      )}

      <header className="navbar">
        <div className="container navbar-inner">
          <Link to="/" onClick={() => setMobileOpen(false)} aria-label="AERA Home">
            <BrandLogo variant="dark" />
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/shop" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Shop
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Technology
            </NavLink>
            <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Contact
            </NavLink>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="search-trigger-btn"
              aria-label="Open live product search"
            >
              <Search size={15} />
              <span>Search</span>
              <kbd className="kbd-hint">Ctrl K</kbd>
            </button>

            <div className="nav-auth-desktop">
              {isAuthenticated ? (
                <>
                  {isAdmin && (
                    <Link to="/admin" className="btn btn-sm btn-outline">
                      <ShieldCheck size={14} />
                      Admin
                    </Link>
                  )}
                  <Link to="/profile" className="btn btn-sm btn-ghost">
                    <User size={15} />
                    {user?.name?.split(' ')[0]}
                  </Link>
                  <Link to="/settings" className="icon-btn" title="Account Settings" aria-label="Account Settings">
                    <Settings size={16} />
                  </Link>
                  <button type="button" onClick={handleLogout} className="btn btn-sm btn-outline">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-sm btn-ghost">
                    Sign In
                  </Link>
                  <Link to="/register" className="btn btn-sm btn-primary">
                    Register
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={openDrawer}
              className="icon-btn"
              aria-label={`Open shopping bag with ${itemCount} items`}
            >
              <ShoppingBag size={17} />
              {itemCount > 0 && <span className="cart-count">{itemCount}</span>}
            </button>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="mobile-drawer">
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className="nav-link">
              Home
            </NavLink>
            <NavLink to="/shop" onClick={() => setMobileOpen(false)} className="nav-link">
              Shop Collection
            </NavLink>
            <NavLink to="/about" onClick={() => setMobileOpen(false)} className="nav-link">
              About &amp; Technology
            </NavLink>
            <NavLink to="/contact" onClick={() => setMobileOpen(false)} className="nav-link">
              Contact
            </NavLink>
            <Link to="/cart" onClick={() => setMobileOpen(false)} className="nav-link">
              Shopping Cart ({itemCount})
            </Link>
            <hr style={{ border: 'none', borderTop: '1px solid var(--border-light)', margin: '6px 0' }} />
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)} className="nav-link">
                    Admin Dashboard
                  </Link>
                )}
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="nav-link">
                  Profile &amp; Orders ({user?.name})
                </Link>
                <Link to="/settings" onClick={() => setMobileOpen(false)} className="nav-link">
                  Account Settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-sm btn-outline"
                  style={{ width: 'fit-content' }}
                >
                  Logout
                </button>
              </>
            ) : (
              <div style={{ display: 'flex', gap: '10px', paddingTop: '4px' }}>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn btn-sm btn-outline">
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="btn btn-sm btn-primary">
                  Register
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
};

export default Navbar;
