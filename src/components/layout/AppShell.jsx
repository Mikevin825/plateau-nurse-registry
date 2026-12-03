import React, { useState } from 'react';
import Header from '../layout/Header';
import Sidebar from '../layout/Sidebar';
import { Outlet, Navigate } from 'react-router-dom';

const AppShell = () => {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      {process.env.NODE_ENV !== 'production' && (
        <button
          className="md:hidden btn btn-secondary"
          onClick={() => setOpen(!open)}
        >
          Menu ☰
        </button>
      )}
      <Sidebar isOpen={open} onToggle={() => setOpen(!open)} />
      <main className="container pt-6">
        <Outlet />
        <Navigate to="/" />
      </main>
    </div>
  );
};

export default AppShell;