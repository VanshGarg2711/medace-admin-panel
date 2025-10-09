import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BookCopy, BarChart3, Settings as SettingsIcon, X } from 'lucide-react';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Question Bank', path: '/question-bank', icon: BookCopy },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Settings', path: '/settings', icon: SettingsIcon },
  ];

  const linkClasses = "flex items-center px-4 py-3 text-gray-300 hover:bg-primary/20 hover:text-white transition-colors duration-200 rounded-lg";
  const activeLinkClasses = "bg-primary text-white";

  return (
    <>
      {/* Mobile sidebar overlay */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden ${
          sidebarOpen ? 'block' : 'hidden'
        }`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      ></div>

      {/* Sidebar */}
      <aside
        className={`w-64 flex-shrink-0 bg-dark-sidebar text-white fixed inset-y-0 left-0 z-30 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white tracking-wider">medACE</h1>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden text-gray-400 hover:text-white"
            aria-label="Close sidebar"
          >
            <X />
          </button>
        </div>
        <nav className="px-4">
          <ul>
            {navItems.map((item) => (
              <li key={item.name} className="mb-2">
                <NavLink
                  to={item.path}
                  onClick={() => setSidebarOpen(false)} // Close sidebar on nav item click on mobile
                  className={({ isActive }) =>
                    [linkClasses, isActive ? activeLinkClasses : null]
                      .filter(Boolean)
                      .join(' ')
                  }
                  end
                >
                  <item.icon className="w-5 h-5 mr-3" />
                  <span>{item.name}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;