import React from 'react';
import { useState } from 'react';

const Register = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    // TODO: call register API when ready
    setLoading(false);
    setSuccess(true);
  };

  return (
    <section className="p-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold text-primary mb-4">Nurse Registration</h2>

      {loading ? (
        <p className="text-center">Registering…</p>
      ) : success ? (
        <p className="text-center">Registration submitted successfully!</p>
      ) : (
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Full name</label>
            <input
              className="input w-full"
              type="text"
              placeholder="e.g. Jane Doe"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Email</label>
            <input
              className="input w-full"
              type="email"
              placeholder="jane@example.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Phone</label>
            <input
              className="input w-full"
              type="tel"
              placeholder="+1 555 123 4567"
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Register
          </button>
        </form>
      )}
    </section>
  );
};

export default Register;