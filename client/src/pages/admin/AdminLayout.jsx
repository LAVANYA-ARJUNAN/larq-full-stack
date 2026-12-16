import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingCart,
  Users,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import BrandLogo from '../../components/BrandLogo';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div>
          <Link to="/" aria-label="AERA Home">
            <BrandLogo variant="light" badge="Admin" compact />
          </Link>
          <p style={{ fontSize: '0.78rem', color: '#8c8c8c', marginTop: '8px' }}>
            Signed in as {user?.name}
          </p>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
          >
            <LayoutDashboard size={17} /> Overview
          </NavLink>
          <NavLink
            to="/admin/products"
            className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
          >
            <Package size={17} /> Products
          </NavLink>
          <NavLink
            to="/admin/orders"
            className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
          >
            <ShoppingCart size={17} /> Orders
          </NavLink>
          <NavLink
            to="/admin/users"
            className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
          >
            <Users size={17} /> Users
          </NavLink>
          <NavLink
            to="/admin/settings"
            className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
          >
            <Settings size={17} /> Website Settings
          </NavLink>
        </nav>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <Link to="/" className="admin-nav-link">
            <ArrowLeft size={16} /> Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="admin-nav-link"
            style={{ background: 'transparent', border: 'none', textAlign: 'left' }}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
