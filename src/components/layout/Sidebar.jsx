import React from 'react';
import { Link } from 'react-router-dom';

const Sidebar = ({ isOpen = false, onToggle }) => (
  <nav className="fixed left-0 top-0 h-screen w-64 bg-white shadow-md transform translate-x-full sm:translate-x-0 transition-transform duration-300 ease-in-out z-20 { isOpen ? 'translate-x-0' : 'translate-x-full' }">
    <div className="p-6 border-b">
      <h2 className="text-xl font-semibold text-primary">Menu</h2>
      <ul className="mt-6 space-y-3">
        <li>
          <Link to="/nurse" className="block py-2 px-3 rounded hover:bg-gray-100 text-primary">
            Dashboard
          </Link>
        </li>
        <li>
          <Link to="/verify" className="block py-2 px-3 rounded hover:bg-gray-100 text-primary">
            Verify Nurse
          </Link>
        </li>
        <li>
          <Link to="/card" className="block py-2 px-3 rounded hover:bg-gray-100 text-primary">
            Nurse ID Card
          </Link>
        </li>
        {/* Add other admin links conditionally */}
      </ul>
    </div>
    <button
      className="mt-4 block w-full text-left text-sm text-gray-500 hover:text-primary"
      onClick={onToggle}
    >
      Close menu
    </button>
  </nav>
);

export default Sidebar;