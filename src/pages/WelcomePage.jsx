import React from 'react';
import { Link } from 'react-router-dom';

const WelcomePage = () => (
  <section className="min-h-screen flex items-center justify-center bg-gray-100">
    <div className="text-center py-20">
      <h1 className="text-4xl font-bold text-primary">
        Welcome to the Plateau Nurse Register
      </h1>
      <p className="mt-4 text-lg text-gray-600">
        Register, verify & print ID cards for Plateau nurses.
      </p>
      <Link to="/nurse/register" className="mt-6 btn btn-primary">
        Get Started
      </Link>
    </div>
  </section>
);

export default WelcomePage;