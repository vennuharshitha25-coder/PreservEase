import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, History, LogOut, ShieldCheck } from 'lucide-react';
import API from '../api';

export default function AdminDashboard() {
  const [tab, setTab] = useState('pending'); // 'pending' | 'history'
  const [orgs, setOrgs] = useState([]);
  const [bookings, setBookings] = useState([]);
  const navigate = useNavigate();

  const loadAll = async () => {
    const [oRes, bRes] = await Promise.all([
      API.get('/admin/organizations'),
      API.get('/admin/bookings')
    ]);
    setOrgs(oRes.data);
    setBookings(bRes.data);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const verifyOrg = async (id, status) => {
    await API.patch(`/admin/organizations/${id}`, { status });
    loadAll();
  };

  const verifyBooking = async (id, status) => {
    await API.patch(`/admin/bookings/${id}`, { status });
    loadAll();
  };

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  // Filtered lists for Pending vs History
  const pendingOrgs = orgs.filter((o) => o.status === 'Pending');
  const historyOrgs = orgs.filter((o) => o.status !== 'Pending');

  const pendingBookings = bookings.filter((b) => b.adminVerificationStatus === 'Pending');
  const historyBookings = bookings.filter((b) => b.adminVerificationStatus !== 'Pending');

  return (
    <div className="min-h-screen flex bg-sky-50">
      {/* Left Fixed Sidebar */}
      <aside className="w-64 bg-white border-r border-sky-100 p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-2xl font-bold text-sky-600 mb-8">
            <ShieldCheck className="w-7 h-7 text-sky-500" />
            <span>PreservEase</span>
          </div>

          <nav className="space-y-2">
            <button
              onClick={() => setTab('pending')}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg font-medium transition ${
                tab === 'pending'
                  ? 'bg-sky-100 text-sky-800'
                  : 'text-slate-600 hover:bg-sky-50'
              }`}
            >
              <span className="flex items-center gap-3">
                <Clock className="w-5 h-5" /> Pending Requests
              </span>
              {(pendingOrgs.length + pendingBookings.length) > 0 && (
                <span className="px-2 py-0.5 text-xs font-bold bg-sky-500 text-white rounded-full">
                  {pendingOrgs.length + pendingBookings.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setTab('history')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition ${
                tab === 'history'
                  ? 'bg-sky-100 text-sky-800'
                  : 'text-slate-600 hover:bg-sky-50'
              }`}
            >
              <History className="w-5 h-5" /> Activity History
            </button>
          </nav>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 text-red-600 font-medium px-4 py-2 hover:bg-red-50 rounded-lg"
        >
          <LogOut className="w-5 h-5" /> Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="bg-linear-to-r from-sky-700 to-sky-600 text-white p-6 rounded-2xl shadow-sm mb-8">
          <h1 className="text-2xl font-bold">PreservEase Admin Verification Portal</h1>
          <p className="text-sky-100 text-sm mt-1">
            {tab === 'pending'
              ? 'Review and verify pending cold storage registrations and user crop-photo requests.'
              : 'View complete history of previously approved and rejected verifications.'}
          </p>
        </div>

        {/* TAB 1: ONLY PENDING REQUESTS */}
        {tab === 'pending' && (
          <>
            {/* Section A: Pending Organization Registrations */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-100 mb-8">
              <h2 className="text-xl font-bold text-slate-900 mb-4">
                1. Pending Organization Registrations ({pendingOrgs.length})
              </h2>

              {pendingOrgs.length === 0 ? (
                <p className="text-slate-500 text-sm py-4">
                  No pending organization registration requests right now.
                </p>
              ) : (
                <div className="space-y-4">
                  {pendingOrgs.map((o) => (
                    <div
                      key={o._id}
                      className="border border-slate-200 p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                    >
                      <div>
                        <h3 className="font-bold text-lg text-slate-900">
                          {o.orgName} ({o.location})
                        </h3>
                        <p className="text-sm text-slate-600">
                          Owner: {o.ownerName} | Phone: {o.phone} | Email: {o.email}
                        </p>
                        <p className="text-sm mt-1 text-slate-700">
                          Supported Items:{' '}
                          {o.crops
                            .map(
                              (c) =>
                                `${c.cropName} (${c.temperature}°C, ₹${c.pricePerKgPerDay}/kg/day)`
                            )
                            .join(' | ')}
                        </p>
                        <div className="flex gap-2 mt-2">
                          {o.photos.map((p, i) => (
                            <img
                              key={i}
                              src={`http://localhost:5000${p}`}
                              alt="org"
                              className="w-16 h-16 object-cover rounded-lg border border-sky-200"
                            />
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => verifyOrg(o._id, 'Approved')}
                          className="px-4 py-2 bg-sky-500 text-white rounded-lg font-semibold hover:bg-sky-600"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => verifyOrg(o._id, 'Rejected')}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Section B: Pending User Produce-Photo Verifications */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-100">
              <h2 className="text-xl font-bold text-slate-900 mb-4">
                2. Pending User Produce-Photo Verifications ({pendingBookings.length})
              </h2>

              {pendingBookings.length === 0 ? (
                <p className="text-slate-500 text-sm py-4">
                  No pending user produce-photo verifications right now.
                </p>
              ) : (
                <div className="space-y-4">
                  {pendingBookings.map((b) => (
                    <div
                      key={b._id}
                      className="border border-slate-200 p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                    >
                      <div>
                        <h3 className="font-bold text-slate-900">
                          {b.user?.fullName} → {b.organization?.orgName}
                        </h3>
                        <p className="text-sm text-slate-600">
                          Start: {new Date(b.startDate).toLocaleDateString()} | {b.durationDays}{' '}
                          days | Total: ₹{b.totalCost}
                        </p>
                        <p className="text-sm text-slate-700">
                          Items:{' '}
                          {b.items.map((i) => `${i.cropName} (${i.quantityKg}kg)`).join(', ')}
                        </p>
                        <div className="flex gap-2 mt-2">
                          {b.cropPhotos.map((p, i) => (
                            <img
                              key={i}
                              src={`http://localhost:5000${p}`}
                              alt="crop"
                              className="w-16 h-16 object-cover rounded-lg border border-sky-200"
                            />
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => verifyBooking(b._id, 'Approved')}
                          className="px-4 py-2 bg-sky-500 text-white rounded-lg font-semibold hover:bg-sky-600"
                        >
                          Approve Photos
                        </button>
                        <button
                          onClick={() => verifyBooking(b._id, 'Rejected')}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700"
                        >
                          Reject Photos
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* TAB 2: ACTIVITY HISTORY (APPROVED & REJECTED) */}
        {tab === 'history' && (
          <>
            {/* History Section A: Verified Organizations */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-100 mb-8">
              <h2 className="text-xl font-bold text-slate-900 mb-4">
                Organization Verification History ({historyOrgs.length})
              </h2>

              {historyOrgs.length === 0 ? (
                <p className="text-slate-500 text-sm py-4">
                  No organizations have been approved or rejected yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {historyOrgs.map((o) => (
                    <div
                      key={o._id}
                      className="border border-slate-200 p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                    >
                      <div>
                        <h3 className="font-bold text-lg text-slate-900">
                          {o.orgName} ({o.location})
                        </h3>
                        <p className="text-sm text-slate-600">
                          Owner: {o.ownerName} | Phone: {o.phone} | Email: {o.email}
                        </p>
                        <p className="text-sm mt-1 text-slate-700">
                          Supported Items:{' '}
                          {o.crops
                            .map(
                              (c) =>
                                `${c.cropName} (${c.temperature}°C, ₹${c.pricePerKgPerDay}/kg/day)`
                            )
                            .join(' | ')}
                        </p>
                      </div>
                      <span
                        className={`font-bold px-3.5 py-1.5 rounded-lg text-sm ${
                          o.status === 'Approved'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {o.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* History Section B: Verified User Produce Photos */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-100">
              <h2 className="text-xl font-bold text-slate-900 mb-4">
                User Produce-Photo Verification History ({historyBookings.length})
              </h2>

              {historyBookings.length === 0 ? (
                <p className="text-slate-500 text-sm py-4">
                  No user produce-photo requests have been approved or rejected yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {historyBookings.map((b) => (
                    <div
                      key={b._id}
                      className="border border-slate-200 p-4 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                    >
                      <div>
                        <h3 className="font-bold text-slate-900">
                          {b.user?.fullName} → {b.organization?.orgName}
                        </h3>
                        <p className="text-sm text-slate-600">
                          Start: {new Date(b.startDate).toLocaleDateString()} | {b.durationDays}{' '}
                          days | Total: ₹{b.totalCost}
                        </p>
                        <p className="text-sm text-slate-700">
                          Items:{' '}
                          {b.items.map((i) => `${i.cropName} (${i.quantityKg}kg)`).join(', ')}
                        </p>
                        <div className="flex gap-2 mt-2">
                          {b.cropPhotos.map((p, i) => (
                            <img
                              key={i}
                              src={`http://localhost:5000${p}`}
                              alt="crop"
                              className="w-14 h-14 object-cover rounded-lg border border-sky-200"
                            />
                          ))}
                        </div>
                      </div>
                      <span
                        className={`font-bold px-3.5 py-1.5 rounded-lg text-sm ${
                          b.adminVerificationStatus === 'Approved'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {b.adminVerificationStatus}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}