import React, { useEffect, useState } from 'react';
import { useCardData } from '../apiService';
import { Card, Button } from '../components';

const PublicCard = ({ match }) => {
  const token = match.params.token;
  const { data, loading, error } = useCardData(token);

  if (loading) return <p className="text-center py-12">Loading card…</p>;
  if (error)   return <p className="text-center text-red-600">Invalid or expired card link.</p>;

  if (!data) return <p className="text-center">Card not found.</p>;

  return (
    <section className="p-6 max-w-2xl mx-auto bg-white shadow-md">
      <h1 className="text-3xl font-bold text-primary mb-2">
        Nurse ID Card
      </h1>
      <p className="text-lg text-gray-600 mb-4">
        NANNM ID: {data.nanm_id}
      </p>

      <Card>
        {/* Photo */}
        {data.photo_url ? (
          <img
            src={data.photo_url}
            alt={`Photo of ${data.full_name}`}
            className="w-full h-48 rounded-md object-cover mb-4"
          />
        ) : (
          <div
            className="border rounded-md h-48 bg-gray-200 flex items-center justify-center text-gray-400"
          >
            No photo
          </div>
        )}

        <dl className="grid grid-cols-2 gap-2 text-sm">
          <dt className="font-medium">Full name</dt>
          <dd>{data.full_name}</dt>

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
        </dl>
      </Card>

      <div className="mt-6 flex justify-between">
        <Button className="btn-primary" onClick={() => window.print()}>
          Print ID Card
        </Button>

        <a
          href={`/verify?nanmId=${data.nanm_id}`}
          className="text-sm text-primary underline"
        >
          View verification
        </a>
      </div>
    </section>
  );
};

export default PublicCard;