import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, LogOut } from 'lucide-react';
import API from '../api';

export default function OrgDashboard() {
  const [org, setOrg] = useState(null);
  const [crops, setCrops] = useState([]);
  const [bookings, setBookings] = useState([]);
  const navigate = useNavigate();

  const loadData = async () => {
    const [orgRes, bookRes] = await Promise.all([API.get('/orgs/me'), API.get('/orgs/bookings')]);
    setOrg(orgRes.data);
    setCrops(orgRes.data.crops);
    setBookings(bookRes.data);
  };

  useEffect(() => { loadData(); }, []);

  const saveCrops = async () => {
    await API.put('/orgs/crops', { crops });
    alert('Crops & daily prices updated!');
    loadData();
  };

  const handleDecision = async (id, status) => {
    await API.patch(`/orgs/bookings/${id}`, { status });
    loadData();
  };

  if (!org) return <div className="p-10">Loading...</div>;

  return (
    <div className="min-h-screen bg-green-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center bg-green-700 text-white p-6 rounded-2xl mb-8">
          <div>
            <h1 className="text-2xl font-bold">{org.orgName} Dashboard</h1>
            <p className="text-green-100 text-sm">{org.location} | Owner: {org.ownerName}</p>
          </div>
          <button onClick={() => { localStorage.clear(); navigate('/login'); }} className="flex items-center gap-2 bg-green-800 px-4 py-2 rounded-lg">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>

        {/* Manage Crops & Prices */}
        <div className="bg-white p-6 rounded-2xl shadow-sm mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-green-800">Manage Supported Crops & Daily Prices</h2>
            <button onClick={() => setCrops([...crops, { cropName: '', temperature: '', pricePerKgPerDay: '' }])}
              className="flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-800 rounded-lg text-sm font-semibold">
              <Plus className="w-4 h-4" /> Add Crop
            </button>
          </div>
          {crops.map((c, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-3 mb-2">
              <input value={c.cropName} onChange={(e) => { const u = [...crops]; u[idx].cropName = e.target.value; setCrops(u); }}
                placeholder="Crop" className="col-span-5 px-3 py-2 border rounded-lg" />
              <input type="number" value={c.temperature} onChange={(e) => { const u = [...crops]; u[idx].temperature = e.target.value; setCrops(u); }}
                placeholder="Temp °C" className="col-span-3 px-3 py-2 border rounded-lg" />
              <input type="number" value={c.pricePerKgPerDay} onChange={(e) => { const u = [...crops]; u[idx].pricePerKgPerDay = e.target.value; setCrops(u); }}
                placeholder="₹/kg/day" className="col-span-3 px-3 py-2 border rounded-lg" />
              <button onClick={() => crops.length > 1 && setCrops(crops.filter((_, i) => i !== idx))} className="col-span-1 text-red-500 flex justify-center items-center">
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
          <button onClick={saveCrops} className="mt-3 px-5 py-2 bg-green-600 text-white rounded-lg font-semibold">Save Changes</button>
        </div>

        {/* Verified Booking Requests */}
        <div className="bg-white p-6 rounded-2xl shadow-sm">
          <h2 className="text-xl font-bold text-green-800 mb-4">Verified Booking Requests</h2>
          <div className="space-y-4">
            {bookings.map((b) => (
              <div key={b._id} className="border p-4 rounded-xl flex flex-col md:flex-row justify-between gap-4">
                <div>
                  <h4 className="font-bold">{b.user?.fullName} ({b.user?.phone} - {b.user?.location})</h4>
                  <p className="text-sm text-gray-600">
                    From: {new Date(b.startDate).toLocaleDateString()} for <b>{b.durationDays} days</b> | Total: <b>₹{b.totalCost}</b>
                  </p>
                  <p className="text-sm mt-1">Crops: {b.items.map((i) => `${i.cropName}: ${i.quantityKg}kg`).join(', ')}</p>
                  <div className="flex gap-2 mt-2">
                    {b.cropPhotos.map((p, i) => (
                      <img key={i} src={`http://localhost:5000${p}`} alt="crop" className="w-16 h-16 object-cover rounded border" />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {b.orgBookingStatus === 'Pending' ? (
                    <>
                      <button onClick={() => handleDecision(b._id, 'Accepted')} className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold">Accept</button>
                      <button onClick={() => handleDecision(b._id, 'Rejected')} className="px-4 py-2 bg-red-600 text-white rounded-lg font-semibold">Reject</button>
                    </>
                  ) : (
                    <span className="font-bold px-3 py-1 bg-green-100 text-green-800 rounded-lg">{b.orgBookingStatus}</span>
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