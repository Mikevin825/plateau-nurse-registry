import React, { useEffect, useState } from 'react';
import { useNurseData } from '../apiService';
import { Card, Table, TableRow } from '../components';

const NurseDashboard = () => {
  const { data: nurse, loading, error } = useNurseData();
  if (loading) return <p className="text-center py-12">Loading…</p>;
  if (error)   return <p className="text-center text-red-600">Error.</p>;

  return (
    <article className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-semibold text-primary mb-4">
        My Profile
      </h2>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Photo with fallback */}
        <div>
          <img
            src={nurse.photo_url || '/images/placeholder-nurse.svg'}
            alt={nurse.full_name || 'Nurse profile'}
            className="rounded-md w-full h-48 object-cover"
          />
          {nurse.photo_url || (
            <p className="text-sm text-gray-500 mt-2">
              Add a photo in your profile.
            </p>
          )}
        </div>

        {/* Nurse details */}
        <Card>
          <dl className="space-y-2">
            <dt className="font-medium">NANNM ID</dt>
            <dd>{nurse.nanm_id}</dd>

            <dt>Full name</dt>
            <dd>{nurse.full_name}</dd>

            <dt>Licence expiry</dt>
            <dd>
              {nurse.licence_expiry
                ? new Date(nurse.licence_expiry).toLocaleDateString()
                : 'Not set'}
            </dd>

            <dt>Status</dt>
            <dd>
              <span
                className={`inline-block px-2 py-1 rounded text-xs ${
                  nurse.record_status === 'approved'
                    ? 'bg-green-100 text-green-800'
                    : nurse.record_status === 'pending'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                {nurse.record_status}
              </span>
            </dd>
          </dl>
        </Card>
      </div>
    </article>
  );
};

export default NurseDashboard;