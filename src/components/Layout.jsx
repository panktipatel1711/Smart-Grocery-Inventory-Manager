import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Layout = ({ children }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogoutClick = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path ? 'bg-indigo-700 text-white' : 'text-indigo-100 hover:bg-indigo-600';

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Sidebar navigation frame container node component */}
      <aside className="w-full md:w-64 bg-indigo-800 text-white flex flex-col shadow-xl">
        <div className="p-5 text-center border-b border-indigo-700">
          <h1 className="text-xl font-bold tracking-wider uppercase">PantryMaster v1.0</h1>
          {user && <p className="text-xs text-indigo-300 mt-1">Operator Profile: {user.name}</p>}
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link to="/" className={`flex items-center space-x-3 p-3 rounded-lg font-medium transition ${isActive('/')}`}>
            <span>📊 Dashboard Control Matrix</span>
          </Link>
          <Link to="/inventory" className={`flex items-center space-x-3 p-3 rounded-lg font-medium transition ${isActive('/inventory')}`}>
            <span>📦 Storehouse Catalog</span>
          </Link>
          <Link to="/shopping-list" className={`flex items-center space-x-3 p-3 rounded-lg font-medium transition ${isActive('/shopping-list')}`}>
            <span>🛒 Production Shopping Sheet</span>
          </Link>
        </nav>
        <div className="p-4 border-t border-indigo-700">
          <button onClick={handleLogoutClick} className="w-full bg-red-600 hover:bg-red-700 text-white p-2.5 rounded-lg font-medium transition text-center flex items-center justify-center space-x-2 shadow">
            <span>🚪 Kill Authorization (Signout)</span>
          </button>
        </div>
      </aside>

      {/* Main Execution Output Application Content Container Context Panel Node Frame */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};

export default Layout;