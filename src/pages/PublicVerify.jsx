import React, { useEffect, useState } from 'react';
import { useVerifyData } from '../apiService';
import { Table } from '../components';

const PublicVerify = ({ location }) => {
  const { nanmId } = location.query;          // from ?nanmId=…
  const { data, loading, error } = useVerifyData(nanmId); // same API call

  if (loading) return <p className="text-center py-12">Loading…</p>;
  if (error)   return <p className="text-center text-red-600">Verification error.</p>;
  if (!nanmId) {
    return (
      <section className="p-6 text-center">
        <h2 className="text-2xl font-bold text-primary">
          Verify a Nurse
        </h2>
        <input
          className="input w-full max-w-md mx-auto mb-4"
          type="text"
          placeholder="NANNM ID (e.g. PLT‑NUR‑00123)"
          onChange={e => {/* store or trigger fetch */}}
        />
        <button className="btn btn-primary">Search</button>
      </section>
    );
  }

  return (
    <article className="p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-primary">
        Verification – {nanmId}
      </h2>

      {data ? (
        <Card>
          <dl className="space-y-2">
            <dt className="font-medium">Full name</dt>
            <dd>{data.full_name}</dd>

            <dt>Licence expiry</dt>
            <dd>
              {data.licence_expiry
                ? new Date(data.licence_expiry).toLocaleDateString()
                : 'Not set'}
            </dd>

            <dt>Status</dt>
            <dd>
              <span
                className={`inline-block px-2 py-1 rounded text-xs ${
                  data.record_status === 'approved'
                    ? 'bg-green-100 text-green-800'
                    : data.record_status === 'pending'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                {data.record_status}
              </span>
            </dd>

            <dt>Employer</dt>
            <dd>{data.employer_name || '—'}</dd>

            <dt>Photo</dt>
            <dd>
              {data.photo_url ? (
                <img
                  src={data.photo_url}
                  alt={`Photo of ${data.full_name}`}
                  className="mt-2 rounded w-24 h-24 object-cover"
                />
              ) : (
                <p className="text-sm text-gray-500">No photo on file.</p>
              )}
            </dd>
          </dl>
        </Card>
      ) : (
        <p className="text-red-600">Nurse not found.</p>
      )}
    </article>
  );
};

export default PublicVerify;