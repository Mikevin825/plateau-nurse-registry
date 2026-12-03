import React from 'react';

const ForgotPassword = () => {
  return (
    <section className="p-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold text-primary">Forgot Password</h2>
      <p className="text-gray-600 mb-4">
        Enter your email address below to receive a password reset link.
      </p>
      <form className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input
            className="input w-full"
            type="email"
            placeholder="you@example.com"
            required
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Send reset link
        </button>
      </form>
    </section>
  );
};

export default ForgotPassword;