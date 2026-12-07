import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  History,
  Warehouse,
  HelpCircle,
  LogOut,
  Plus,
  Trash2,
  Snowflake,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import API from '../api';

export default function OrgDashboard() {
  const [tab, setTab] = useState('dashboard'); // 'dashboard' | 'profile' | 'history' | 'storage' | 'support'
  const [org, setOrg] = useState(null);
  const [crops, setCrops] = useState([]);
  const [bookings, setBookings] = useState([]);
  const navigate = useNavigate();

  const loadData = async () => {
    const [orgRes, bookRes] = await Promise.all([
      API.get('/orgs/me'),
      API.get('/orgs/bookings')
    ]);
    setOrg(orgRes.data);
    setCrops(orgRes.data.crops);
    setBookings(bookRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const saveCrops = async () => {
    if (!crops.length) return alert('At least one crop/item is required.');
    for (const c of crops) {
      if (!c.cropName.trim() || c.temperature === '' || c.pricePerKgPerDay === '') {
        return alert('Please fill in all fields (Item Name, Temperature, and Price per KG/day).');
      }
    }
    try {
      await API.put('/orgs/crops', { crops });
      alert('Storage details & daily prices updated successfully!');
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update storage details');
    }
  };

  const handleDecision = async (id, status) => {
    try {
      await API.patch(`/orgs/bookings/${id}`, { status });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed');
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  if (!org) {
    return (
      <div className="min-h-screen bg-sky-50 flex items-center justify-center text-sky-700 font-semibold">
        Loading Organization Dashboard...
      </div>
    );
  }

  // Separate Pending Requests vs Past History (Accepted / Rejected)
  const pendingRequests = bookings.filter((b) => b.orgBookingStatus === 'Pending');
  const historyRequests = bookings.filter(
    (b) => b.orgBookingStatus === 'Accepted' || b.orgBookingStatus === 'Rejected'
  );

  return (
    <div className="min-h-screen flex bg-sky-50">
      {/* Left Fixed Sidebar */}
      <aside className="w-64 bg-white border-r border-sky-100 p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-2xl font-bold text-sky-600 mb-8">
            <Snowflake className="w-7 h-7 text-sky-500" />
            <span>PreservEase</span>
          </div>

          <nav className="space-y-2">
            <button
              onClick={() => setTab('dashboard')}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg font-medium transition ${
                tab === 'dashboard'
                  ? 'bg-sky-100 text-sky-800'
                  : 'text-slate-600 hover:bg-sky-50'
              }`}
            >
              <span className="flex items-center gap-3">
                <LayoutDashboard className="w-5 h-5" /> Dashboard
              </span>
              {pendingRequests.length > 0 && (
                <span className="px-2 py-0.5 text-xs font-bold bg-sky-500 text-white rounded-full">
                  {pendingRequests.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setTab('profile')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition ${
                tab === 'profile'
                  ? 'bg-sky-100 text-sky-800'
                  : 'text-slate-600 hover:bg-sky-50'
              }`}
            >
              <User className="w-5 h-5" /> My Profile
            </button>

            <button
              onClick={() => setTab('history')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition ${
                tab === 'history'
                  ? 'bg-sky-100 text-sky-800'
                  : 'text-slate-600 hover:bg-sky-50'
              }`}
            >
              <History className="w-5 h-5" /> Booking History
            </button>

            <button
              onClick={() => setTab('storage')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition ${
                tab === 'storage'
                  ? 'bg-sky-100 text-sky-800'
                  : 'text-slate-600 hover:bg-sky-50'
              }`}
            >
              <Warehouse className="w-5 h-5" /> Storage Details
            </button>

            <button
              onClick={() => setTab('support')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition ${
                tab === 'support'
                  ? 'bg-sky-100 text-sky-800'
                  : 'text-slate-600 hover:bg-sky-50'
              }`}
            >
              <HelpCircle className="w-5 h-5" /> Help & Support
            </button>
          </nav>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 text-red-600 font-medium px-4 py-2 hover:bg-red-50 rounded-lg transition"
        >
          <LogOut className="w-5 h-5" /> Logout
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">
        {/* Welcome Banner */}
        <div className="bg-linear-to-r from-sky-600 to-sky-500 text-white p-6 rounded-2xl shadow-sm mb-8">
          <h2 className="text-2xl font-bold">Welcome back, {org.orgName}!</h2>
          <p className="text-sky-100 text-sm mt-1">
            {org.location} • Manage incoming storage requests, pricing, and facility details.
          </p>
        </div>

        {/* TAB 1: DASHBOARD (ONLY PENDING REQUESTS) */}
        {tab === 'dashboard' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-100">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-bold text-slate-900">
                Pending Booking Requests ({pendingRequests.length})
              </h3>
              <span className="text-xs font-semibold px-3 py-1 bg-sky-50 text-sky-700 border border-sky-200 rounded-full">
                Admin Photo-Verified Requests
              </span>
            </div>

            {pendingRequests.length === 0 ? (
              <div className="text-center py-10 text-slate-500 bg-sky-50/40 rounded-xl border border-dashed border-sky-200">
                No pending booking requests at the moment.
              </div>
            ) : (
              <div className="space-y-4">
                {pendingRequests.map((b) => (
                  <div
                    key={b._id}
                    className="border border-slate-200 p-5 rounded-xl flex flex-col md:flex-row justify-between gap-4 hover:border-sky-300 transition"
                  >
                    <div className="space-y-1.5">
                      <h4 className="font-bold text-lg text-slate-900">
                        {b.user?.fullName}{' '}
                        <span className="text-sm font-normal text-slate-500">
                          ({b.user?.phone} • {b.user?.location})
                        </span>
                      </h4>
                      <p className="text-sm text-slate-600">
                        Start Date: <b>{new Date(b.startDate).toLocaleDateString()}</b> • Duration:{' '}
                        <b>{b.durationDays} days</b> • Total Rent:{' '}
                        <b className="text-sky-700">₹{b.totalCost}</b>
                      </p>

                      {/* Requested Crops & Quantities */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        {b.items.map((item, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 bg-sky-50 border border-sky-100 text-sky-800 text-xs font-semibold rounded-lg"
                          >
                            {item.cropName}: {item.quantityKg} KG (₹{item.itemCost})
                          </span>
                        ))}
                      </div>

                      {/* Uploaded Crop Photos */}
                      <div className="flex gap-2 pt-2">
                        {b.cropPhotos.map((p, i) => (
                          <img
                            key={i}
                            src={`http://localhost:5000${p}`}
                            alt="produce"
                            className="w-16 h-16 object-cover rounded-lg border border-sky-200"
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start md:self-center">
                      <button
                        onClick={() => handleDecision(b._id, 'Accepted')}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-sky-500 text-white rounded-lg font-semibold hover:bg-sky-600 transition"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Accept
                      </button>
                      <button
                        onClick={() => handleDecision(b._id, 'Rejected')}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition"
                      >
                        <XCircle className="w-4 h-4" /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MY PROFILE */}
        {tab === 'profile' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-100 max-w-2xl">
            <h3 className="text-xl font-bold text-slate-900 mb-5">Organization & Owner Profile</h3>
            <div className="grid sm:grid-cols-2 gap-4 text-sm text-slate-700 mb-6">
              <div className="p-3.5 bg-sky-50/70 rounded-xl border border-sky-100">
                <p className="text-xs text-slate-500">Organization Name</p>
                <p className="font-bold text-base text-slate-900 mt-0.5">{org.orgName}</p>
              </div>
              <div className="p-3.5 bg-sky-50/70 rounded-xl border border-sky-100">
                <p className="text-xs text-slate-500">Owner / Contact Person</p>
                <p className="font-bold text-base text-slate-900 mt-0.5">{org.ownerName}</p>
              </div>
              <div className="p-3.5 bg-sky-50/70 rounded-xl border border-sky-100">
                <p className="text-xs text-slate-500">Email Address</p>
                <p className="font-bold text-base text-slate-900 mt-0.5">{org.email}</p>
              </div>
              <div className="p-3.5 bg-sky-50/70 rounded-xl border border-sky-100">
                <p className="text-xs text-slate-500">Phone Number</p>
                <p className="font-bold text-base text-slate-900 mt-0.5">{org.phone}</p>
              </div>
              <div className="p-3.5 bg-sky-50/70 rounded-xl border border-sky-100 sm:col-span-2">
                <p className="text-xs text-slate-500">Facility Location</p>
                <p className="font-bold text-base text-slate-900 mt-0.5">{org.location}</p>
              </div>
            </div>

            {org.photos?.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-slate-700 mb-2">Registered Facility Photos</p>
                <div className="flex flex-wrap gap-3">
                  {org.photos.map((photo, idx) => (
                    <img
                      key={idx}
                      src={`http://localhost:5000${photo}`}
                      alt="facility"
                      className="w-24 h-24 object-cover rounded-xl border border-sky-200"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: BOOKING HISTORY (ACCEPTED & REJECTED) */}
        {tab === 'history' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-100">
            <h3 className="text-xl font-bold text-slate-900 mb-5">
              Booking History ({historyRequests.length})
            </h3>

            {historyRequests.length === 0 ? (
              <p className="text-slate-500 text-sm py-6 text-center">
                No accepted or rejected bookings yet.
              </p>
            ) : (
              <div className="space-y-4">
                {historyRequests.map((b) => (
                  <div
                    key={b._id}
                    className="border border-slate-200 p-5 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                  >
                    <div className="space-y-1">
                      <h4 className="font-bold text-slate-900">
                        {b.user?.fullName}{' '}
                        <span className="text-sm font-normal text-slate-500">
                          ({b.user?.phone} • {b.user?.location})
                        </span>
                      </h4>
                      <p className="text-sm text-slate-600">
                        Start: {new Date(b.startDate).toLocaleDateString()} • Duration:{' '}
                        {b.durationDays} days • Total: <b>₹{b.totalCost}</b>
                      </p>
                      <p className="text-xs text-slate-500">
                        Items: {b.items.map((i) => `${i.cropName} (${i.quantityKg} KG)`).join(', ')}
                      </p>
                      <div className="flex gap-2 pt-2">
                        {b.cropPhotos.map((p, i) => (
                          <img
                            key={i}
                            src={`http://localhost:5000${p}`}
                            alt="produce"
                            className="w-14 h-14 object-cover rounded-lg border border-sky-200"
                          />
                        ))}
                      </div>
                    </div>

                    <span
                      className={`font-bold px-3.5 py-1.5 rounded-lg text-sm ${
                        b.orgBookingStatus === 'Accepted'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {b.orgBookingStatus}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: STORAGE DETAILS (MANAGE CROPS, TEMPERATURES & PRICES) */}
        {tab === 'storage' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-100">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Storage Details & Daily Pricing Table
                </h3>
                <p className="text-sm text-slate-500 mt-0.5">
                  Add new produce or edit storage temperatures (°C) and daily rates (₹/KG/day).
                </p>
              </div>
              <button
                onClick={() =>
                  setCrops([...crops, { cropName: '', temperature: '', pricePerKgPerDay: '' }])
                }
                className="flex items-center gap-1.5 px-4 py-2 bg-sky-100 text-sky-700 rounded-lg text-sm font-semibold hover:bg-sky-200 transition"
              >
                <Plus className="w-4 h-4" /> Add Crop / Item
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-sky-100 bg-sky-50/70 text-xs font-bold uppercase text-sky-900">
                    <th className="py-3 px-4 rounded-tl-lg">Crop / Flower / Spice Name</th>
                    <th className="py-3 px-4">Storage Temp (°C)</th>
                    <th className="py-3 px-4">Price per KG / Day (₹)</th>
                    <th className="py-3 px-4 text-center rounded-tr-lg">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {crops.map((c, idx) => (
                    <tr key={idx} className="hover:bg-sky-50/30">
                      <td className="py-3 px-4">
                        <input
                          value={c.cropName}
                          onChange={(e) => {
                            const updated = [...crops];
                            updated[idx].cropName = e.target.value;
                            setCrops(updated);
                          }}
                          placeholder="e.g. Tomato"
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          value={c.temperature}
                          onChange={(e) => {
                            const updated = [...crops];
                            updated[idx].temperature = e.target.value;
                            setCrops(updated);
                          }}
                          placeholder="e.g. 4"
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          value={c.pricePerKgPerDay}
                          onChange={(e) => {
                            const updated = [...crops];
                            updated[idx].pricePerKgPerDay = e.target.value;
                            setCrops(updated);
                          }}
                          placeholder="e.g. 10"
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
                        />
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() =>
                            crops.length > 1 && setCrops(crops.filter((_, i) => i !== idx))
                          }
                          disabled={crops.length === 1}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-30"
                          title="Delete item"
                        >
                          <Trash2 className="w-5 h-5 mx-auto" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={saveCrops}
                className="px-6 py-2.5 bg-sky-500 text-white rounded-lg font-semibold hover:bg-sky-600 shadow-sm transition"
              >
                Save Storage Details
              </button>
            </div>
          </div>
        )}

        {/* TAB 5: HELP & SUPPORT */}
        {tab === 'support' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-100 max-w-xl">
            <h3 className="text-xl font-bold text-slate-900 mb-3">Organization Help & Support</h3>
            <p className="text-slate-600 mb-4">
              Need help managing your cold storage listings, pricing updates, or verified farmer bookings? Contact our partner support team:
            </p>
            <ul className="space-y-2.5 text-sm text-slate-700">
              <li>
                <b>Partner Support Email:</b> partners@preservease.com
              </li>
              <li>
                <b>Facility Helpline:</b> +91 98765 43210 (Mon–Sat, 9 AM – 6 PM)
              </li>
              <li>
                <b>Booking Verification Note:</b> All incoming booking requests on your Dashboard have already passed Admin produce-photo verification.
              </li>
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}