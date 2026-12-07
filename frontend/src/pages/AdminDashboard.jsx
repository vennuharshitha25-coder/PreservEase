import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';

export default function AdminDashboard() {
  const [orgs, setOrgs] = useState([]);
  const [bookings, setBookings] = useState([]);
  const navigate = useNavigate();

  const loadAll = async () => {
    const [oRes, bRes] = await Promise.all([API.get('/admin/organizations'), API.get('/admin/bookings')]);
    setOrgs(oRes.data);
    setBookings(bRes.data);
  };

  useEffect(() => { loadAll(); }, []);

  const verifyOrg = async (id, status) => {
    await API.patch(`/admin/organizations/${id}`, { status });
    loadAll();
  };

  const verifyBooking = async (id, status) => {
    await API.patch(`/admin/bookings/${id}`, { status });
    loadAll();
  };

  return (
    <div className="min-h-screen bg-green-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center bg-green-800 text-white p-6 rounded-2xl mb-8">
          <h1 className="text-2xl font-bold">PreservEase Admin Verification Portal</h1>
          <button onClick={() => { localStorage.clear(); navigate('/login'); }} className="bg-green-900 px-4 py-2 rounded-lg">Logout</button>
        </div>

        {/* Section A: Organization Registration Verification */}
        <div className="bg-white p-6 rounded-2xl shadow-sm mb-8">
          <h2 className="text-xl font-bold text-green-800 mb-4">1. Cold Storage Organization Verification</h2>
          <div className="space-y-4">
            {orgs.map((o) => (
              <div key={o._id} className="border p-4 rounded-xl flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-lg">{o.orgName} ({o.location})</h3>
                  <p className="text-sm text-gray-600">Owner: {o.ownerName} | Phone: {o.phone} | Email: {o.email}</p>
                  <p className="text-sm mt-1">Crops: {o.crops.map((c) => `${c.cropName} (${c.temperature}°C, ₹${c.pricePerKgPerDay}/kg/day)`).join(' | ')}</p>
                  <div className="flex gap-2 mt-2">
                    {o.photos.map((p, i) => (
                      <img key={i} src={`http://localhost:5000${p}`} alt="org" className="w-16 h-16 object-cover rounded border" />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {o.status === 'Pending' ? (
                    <>
                      <button onClick={() => verifyOrg(o._id, 'Approved')} className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold">Approve</button>
                      <button onClick={() => verifyOrg(o._id, 'Rejected')} className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold">Reject</button>
                    </>
                  ) : (
                    <span className="font-bold px-3 py-1 bg-gray-100 rounded-lg">{o.status}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section B: User Crop-Photo Verification */}
        <div className="bg-white p-6 rounded-2xl shadow-sm">
          <h2 className="text-xl font-bold text-green-800 mb-4">2. User Crop-Photo Booking Verification</h2>
          <div className="space-y-4">
            {bookings.map((b) => (
              <div key={b._id} className="border p-4 rounded-xl flex justify-between items-center">
                <div>
                  <h3 className="font-bold">{b.user?.fullName} → {b.organization?.orgName}</h3>
                  <p className="text-sm text-gray-600">
                    Start: {new Date(b.startDate).toLocaleDateString()} | {b.durationDays} days | Total: ₹{b.totalCost}
                  </p>
                  <p className="text-sm">Crops: {b.items.map((i) => `${i.cropName} (${i.quantityKg}kg)`).join(', ')}</p>
                  <div className="flex gap-2 mt-2">
                    {b.cropPhotos.map((p, i) => (
                      <img key={i} src={`http://localhost:5000${p}`} alt="crop" className="w-16 h-16 object-cover rounded border" />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {b.adminVerificationStatus === 'Pending' ? (
                    <>
                      <button onClick={() => verifyBooking(b._id, 'Approved')} className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold">Approve Photos</button>
                      <button onClick={() => verifyBooking(b._id, 'Rejected')} className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold">Reject Photos</button>
                    </>
                  ) : (
                    <span className="font-bold px-3 py-1 bg-gray-100 rounded-lg">{b.adminVerificationStatus}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}