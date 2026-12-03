import React from 'react';
import { useNurseData } from '../apiService';
import { Card } from '../components';

const NurseProfile = () => {
  const { data: nurse, loading } = useNurseData();
  if (loading) return <p className="text-center py-12">Loading…</p>;

  return (
    <section className="p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-primary mb-6">
        My Profile
      </h2>

      <Card>
        {/* Photo */}
        <img
          src={nurse.photo_url || '/images/placeholder-nurse.svg'}
          alt={`Profile of ${nurse.full_name}`}
          className="w-full h-48 rounded-md object-cover mb-4"
        />

        {/* Contact & licence info */}
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="font-medium">NANNM ID</dt>
            <dd>{nurse.nanm_id}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{nurse.email}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{nurse.phone || 'Not provided'}</dd>
          </div>
          <div>
            <dt>Licence expiry</dt>
            <dd>
              {nurse.licence_expiry
                ? new Date(nurse.licence_expiry).toLocaleDateString()
                : 'Not set'}
            </dd>
          </div>
        </dl>
      </Card>
    </section>
  );
};

export default NurseProfile;