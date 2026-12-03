import React from 'react';

const AdminPage = () => {
  const path = window.location.pathname;
  return (
    <section className="p-6">
      <h2 className="text-2xl font-bold text-primary">Admin Area</h2>
      <p>Placeholder for {path.replace('/admin/', '').replace(/\//g, ' ')}</p>
      <p className="mt-4 text-sm text-gray-500">This area is under construction. The full admin UI will be implemented in a future iteration.</p>
    </section>
  );
};

export default AdminPage;