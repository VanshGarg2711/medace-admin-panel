import React from 'react';
import { LogOut, User, Menu } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  setSidebarOpen: (open: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({ setSidebarOpen }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const getTitle = () => {
    const path = location.pathname.split('/').pop()?.replace('-', ' ');
    if (!path || path === 'dashboard') return 'Dashboard';
    if (path === 'question bank') return 'Question Bank';
    return path.charAt(0).toUpperCase() + path.slice(1);
  };

  const handleProfileClick = () => {
    navigate('/profile');
  };
  
  return (
    <header className="bg-white dark:bg-dark-card shadow-sm p-4 flex justify-between items-center">
      <div className="flex items-center">
        <button
          onClick={() => setSidebarOpen(true)}
          className="md:hidden mr-4 text-gray-600 dark:text-gray-300"
          aria-label="Open sidebar"
        >
          <Menu />
        </button>
        <h2 className="text-xl font-semibold text-gray-800 dark:text-dark-text">{getTitle()}</h2>
      </div>
      <div className="flex items-center space-x-4">
        <div 
          className="flex items-center space-x-2 cursor-pointer"
          onClick={handleProfileClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter') handleProfileClick(); }}
          aria-label="Open profile settings"
        >
          <User className="w-8 h-8 p-1.5 rounded-full bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300" />
          <span className="text-gray-700 dark:text-gray-300 hidden sm:inline">{user?.name || 'Admin'}</span>
        </div>
        <button
          onClick={logout}
          className="flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;