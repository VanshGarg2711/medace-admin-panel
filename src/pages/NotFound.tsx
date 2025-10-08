
import React from 'react';
import { Link } from 'react-router-dom';

const NotFound: React.FC = () => {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="bg-white dark:bg-dark-card p-8 md:p-12 rounded-2xl shadow-lg text-center max-w-lg">
        <img src="https://i.imgur.com/Q2BAOd2.png" alt="Doctor with clipboard" className="w-48 mx-auto mb-6" />
        <h1 className="text-5xl font-bold text-primary mb-2">404</h1>
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-4">Something went wrong</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8">
          We're experiencing some internal server problems. Please try again later.
        </p>
        <Link to="/dashboard">
          <button className="px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark transition-colors">
            Go to Dashboard
          </button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
