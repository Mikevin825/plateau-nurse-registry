import React from 'react';
import { Link } from 'react-router-dom';

const Header = () => (
  <header className="border-b border-gray-200 bg-white sticky top-0 z-10">
    <div className="container flex items-center justify-between h-16">
      <Link to="/" className="text-2xl font-bold tracking-tighter">
        Plateau Nurse Register
      </Link>

      <nav className="flex items-center gap-4">
        <span className="text-sm text-gray-600">
          Logged in as <strong> { /* username from auth context */ }</strong>
        </span>

        <button className="btn btn-secondary">
          Sign out
        </button>
      </nav>
    </div>
  </header>
);

export default Header;