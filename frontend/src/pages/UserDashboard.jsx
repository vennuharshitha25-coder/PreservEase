import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, LogOut, History, LayoutDashboard, Warehouse, User, HelpCircle, Upload } from 'lucide-react';
import API from '../api';

export default function UserDashboard() {
  const [tab, setTab] = useState('dashboard'); // 'dashboard' | 'profile' | 'history' | 'support' | 'bookFlow'
  const [orgs, setOrgs] = useState([]);
  const [search, setSearch] = useState('');
  const [bookings, setBookings] = useState([]);
  const [profile, setProfile] = useState(null);

  // Booking state
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [desiredCrops, setDesiredCrops] = useState([{ cropName: '', quantityKg: '' }]);
  const [startDate, setStartDate] = useState('');
  const [durationDays, setDurationDays] = useState(1);
  const [cropPhotos, setCropPhotos] = useState([]);
  const [matchedOrgs, setMatchedOrgs] = useState([]);

  // Re-upload state for rejected bookings
  const [reuploadId, setReuploadId] = useState(null);
  const [reuploadFiles, setReuploadFiles] = useState([]);

  const navigate = useNavigate();
  const userName = localStorage.getItem('name');

  const fetchOrgs = async (q = '') => {
    const { data } = await API.get(`/orgs/approved?search=${q}`);
    setOrgs(data);
  };

  const fetchHistory = async () => {
    const { data } = await API.get('/bookings/my-bookings');
    setBookings(data);
  };

  const fetchProfile = async () => {
    const { data } = await API.get('/auth/profile');
    setProfile(data);
  };

  useEffect(() => {
    fetchOrgs();
    fetchHistory();
    fetchProfile();
  }, []);

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const handleFindSuitableOrgs = (e) => {
    e.preventDefault();
    const validCrops = desiredCrops.filter((c) => c.cropName && Number(c.quantityKg) > 0);
    const filtered = orgs.filter((org) =>
      validCrops.every((reqCrop) =>
        org.crops.some((oc) => oc.cropName.toLowerCase() === reqCrop.cropName.toLowerCase())
      )
    );
    setMatchedOrgs(filtered);
  };

  const calculateTotal = (org, itemsList) => {
    return itemsList.reduce((sum, item) => {
      const match = org.crops.find((c) => c.cropName.toLowerCase() === item.cropName.toLowerCase());
      const rate = match ? match.pricePerKgPerDay : 0;
      return sum + Number(item.quantityKg || 0) * rate * Number(durationDays || 1);
    }, 0);
  };

  const openOrgBooking = (org) => {
    setSelectedOrg(org);
    setDesiredCrops(org.crops.map((c) => ({ cropName: c.cropName, quantityKg: 0 })));
  };

  const submitBooking = async (e) => {
    e.preventDefault();
    const activeItems = desiredCrops.filter((c) => Number(c.quantityKg) > 0);
    if (!activeItems.length) return alert('Enter quantity for at least one crop');

    const formData = new FormData();
    formData.append('organizationId', selectedOrg._id);
    formData.append('items', JSON.stringify(activeItems));
    formData.append('startDate', startDate);
    formData.append('durationDays', durationDays);
    Array.from(cropPhotos).forEach((f) => formData.append('cropPhotos', f));

    try {
      await API.post('/bookings', formData);
      alert('Booking submitted! Crop photos sent to Admin for verification.');
      setSelectedOrg(null);
      setTab('history');
      fetchHistory();
    } catch (err) {
      alert(err.response?.data?.message || 'Booking failed');
    }
  };

  const handleReupload = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Array.from(reuploadFiles).forEach((f) => formData.append('cropPhotos', f));
    await API.put(`/bookings/${reuploadId}/reupload`, formData);
    alert('New crop photos uploaded for Admin review.');
    setReuploadId(null);
    fetchHistory();
  };

  return (
    <div className="min-h-screen flex bg-green-50">
      {/* Left Fixed Sidebar */}
      <aside className="w-64 bg-white border-r border-green-100 p-6 flex flex-col justify-between">
        <div>
          <h1 className="text-2xl font-bold text-green-700 mb-8">PreservEase</h1>
          <nav className="space-y-2">
            <button onClick={() => { setTab('dashboard'); setSelectedOrg(null); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium ${tab === 'dashboard' ? 'bg-green-100 text-green-800' : 'text-gray-600'}`}>
              <LayoutDashboard className="w-5 h-5" /> Dashboard
            </button>
            <button onClick={() => { setTab('profile'); setSelectedOrg(null); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium ${tab === 'profile' ? 'bg-green-100 text-green-800' : 'text-gray-600'}`}>
              <User className="w-5 h-5" /> My Profile
            </button>
            <button onClick={() => { setTab('history'); setSelectedOrg(null); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium ${tab === 'history' ? 'bg-green-100 text-green-800' : 'text-gray-600'}`}>
              <History className="w-5 h-5" /> Booking History
            </button>
            <button onClick={() => { setTab('support'); setSelectedOrg(null); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium ${tab === 'support' ? 'bg-green-100 text-green-800' : 'text-gray-600'}`}>
              <HelpCircle className="w-5 h-5" /> Help & Support
            </button>
            <button onClick={() => { setTab('bookFlow'); setSelectedOrg(null); setDesiredCrops([{ cropName: '', quantityKg: '' }]); setMatchedOrgs([]); }}
              className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl font-semibold shadow hover:bg-blue-700">
              <Warehouse className="w-5 h-5" /> Book Storage
            </button>
          </nav>
        </div>
        <button onClick={logout} className="flex items-center gap-2 text-red-600 font-medium px-4 py-2 hover:bg-red-50 rounded-lg">
          <LogOut className="w-5 h-5" /> Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="bg-gradient-to-r from-green-700 to-green-600 text-white p-6 rounded-2xl shadow mb-8">
          <h2 className="text-2xl font-bold">Welcome back, {userName}!</h2>
          <p className="text-green-100 text-sm mt-1">Search verified cold storage organizations and reserve space for your harvest.</p>
        </div>

        {/* Specific Organization Booking Panel */}
        {selectedOrg && (
          <div className="bg-white p-6 rounded-2xl shadow border border-green-200 mb-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-green-800">Book Storage at {selectedOrg.orgName} ({selectedOrg.location})</h3>
              <button onClick={() => setSelectedOrg(null)} className="text-sm text-gray-500 underline">Cancel</button>
            </div>
            <form onSubmit={submitBooking} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Starting Date</label>
                  <input type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Duration (Number of Days)</label>
                  <input type="number" min="1" required value={durationDays} onChange={(e) => setDurationDays(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-semibold text-sm text-gray-700">Enter Crop Quantities (KG):</p>
                {desiredCrops.map((item, i) => {
                  const cropInfo = selectedOrg.crops.find((c) => c.cropName.toLowerCase() === item.cropName.toLowerCase());
                  return (
                    <div key={i} className="flex items-center justify-between bg-green-50 p-3 rounded-lg">
                      <div>
                        <span className="font-bold">{item.cropName}</span>
                        {cropInfo && <span className="text-sm text-gray-600 ml-3">({cropInfo.temperature}°C | ₹{cropInfo.pricePerKgPerDay}/kg/day)</span>}
                      </div>
                      <input type="number" min="0" placeholder="Quantity (KG)" value={item.quantityKg}
                        onChange={(e) => {
                          const copy = [...desiredCrops];
                          copy[i].quantityKg = e.target.value;
                          setDesiredCrops(copy);
                        }}
                        className="w-40 px-3 py-1.5 border rounded-lg bg-white" />
                    </div>
                  );
                })}
              </div>

              <div className="p-4 bg-green-100 rounded-xl flex justify-between items-center">
                <span className="font-semibold text-green-900">Estimated Total Cost ({durationDays} days):</span>
                <span className="text-2xl font-bold text-green-800">₹{calculateTotal(selectedOrg, desiredCrops)}</span>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Upload Actual Crop Photos (Mandatory for Admin Verification)</label>
                <input type="file" multiple accept="image/*" required onChange={(e) => setCropPhotos(e.target.files)} className="w-full border p-2 rounded-lg" />
              </div>

              <button type="submit" className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700">
                Submit Booking & Photos for Verification
              </button>
            </form>
          </div>
        )}

        {/* TAB: Dashboard */}
        {tab === 'dashboard' && !selectedOrg && (
          <>
            <div className="relative mb-6">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-3" />
              <input
                placeholder="Search organizations by name, location, or crop..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); fetchOrgs(e.target.value); }}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-green-200 rounded-xl outline-none"
              />
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {orgs.map((org) => (
                <div key={org._id} className="bg-white rounded-2xl shadow-sm border border-green-100 p-5 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{org.orgName}</h3>
                    <p className="text-sm text-green-700 font-medium mb-3">{org.location}</p>
                    <div className="space-y-1.5 border-t pt-3">
                      {org.crops.map((c, idx) => (
                        <div key={idx} className="flex justify-between text-sm bg-green-50 px-3 py-1.5 rounded">
                          <span className="font-medium">{c.cropName} ({c.temperature}°C)</span>
                          <span className="font-bold text-green-800">₹{c.pricePerKgPerDay}/kg/day</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button onClick={() => openOrgBooking(org)}
                    className="mt-5 w-full py-2.5 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700">
                    View Details / Book Now
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* TAB: Method 1 Book Storage Flow */}
        {tab === 'bookFlow' && !selectedOrg && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-green-100">
            <h3 className="text-xl font-bold text-green-800 mb-4">Step 1: Enter Your Crops, Start Date & Duration</h3>
            <form onSubmit={handleFindSuitableOrgs} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Starting Date</label>
                  <input type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Duration (Days)</label>
                  <input type="number" min="1" required value={durationDays} onChange={(e) => setDurationDays(e.target.value)} className="w-full px-3 py-2 border rounded-lg" />
                </div>
              </div>

              {desiredCrops.map((c, i) => (
                <div key={i} className="flex gap-3">
                  <input placeholder="Crop Name (e.g. Tomato)" required value={c.cropName}
                    onChange={(e) => { const copy = [...desiredCrops]; copy[i].cropName = e.target.value; setDesiredCrops(copy); }}
                    className="flex-1 px-3 py-2 border rounded-lg" />
                  <input type="number" placeholder="Quantity (KG)" required value={c.quantityKg}
                    onChange={(e) => { const copy = [...desiredCrops]; copy[i].quantityKg = e.target.value; setDesiredCrops(copy); }}
                    className="w-48 px-3 py-2 border rounded-lg" />
                </div>
              ))}
              <button type="button" onClick={() => setDesiredCrops([...desiredCrops, { cropName: '', quantityKg: '' }])}
                className="flex items-center gap-1 text-sm font-semibold text-green-700">
                <Plus className="w-4 h-4" /> Add Another Crop
              </button>
              <button type="submit" className="block px-6 py-2.5 bg-green-600 text-white font-semibold rounded-lg">
                Find & Compare Organizations
              </button>
            </form>

            {matchedOrgs.length > 0 && (
              <div className="mt-8 grid md:grid-cols-2 gap-4">
                {matchedOrgs.map((org) => (
                  <div key={org._id} className="border border-green-200 p-4 rounded-xl bg-green-50 flex justify-between items-center">
                    <div>
                      <h4 className="font-bold text-lg">{org.orgName}</h4>
                      <p className="text-sm text-gray-600">{org.location}</p>
                      <p className="mt-2 font-bold text-green-800">Estimated Total: ₹{calculateTotal(org, desiredCrops)}</p>
                    </div>
                    <button onClick={() => setSelectedOrg(org)} className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold">
                      Select & Upload Photos
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: Booking History (with Re-upload Option) */}
        {tab === 'history' && (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div key={b._id} className="bg-white p-5 rounded-xl shadow-sm border border-green-100">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-bold text-lg">{b.organization?.orgName} ({b.organization?.location})</h4>
                    <p className="text-sm text-gray-600">
                      Start: {new Date(b.startDate).toLocaleDateString()} | Duration: {b.durationDays} days | Total: <b>₹{b.totalCost}</b>
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Crops: {b.items.map((i) => `${i.cropName} (${i.quantityKg}kg)`).join(', ')}
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                    <span className={`block text-xs font-semibold px-3 py-1 rounded-full ${
                      b.adminVerificationStatus === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      Admin Photo Check: {b.adminVerificationStatus}
                    </span>
                    <span className="block text-xs font-semibold px-3 py-1 rounded-full bg-green-100 text-green-800">
                      Storage Status: {b.orgBookingStatus}
                    </span>
                  </div>
                </div>

                {b.adminVerificationStatus === 'Rejected' && (
                  <div className="mt-4 pt-3 border-t flex items-center justify-between">
                    <span className="text-sm text-red-600 font-medium">Your crop photos were rejected by Admin. Please upload clear crop photos again.</span>
                    {reuploadId === b._id ? (
                      <form onSubmit={handleReupload} className="flex gap-2">
                        <input type="file" multiple accept="image/*" required onChange={(e) => setReuploadFiles(e.target.files)} className="text-sm border p-1 rounded" />
                        <button type="submit" className="px-3 py-1 bg-green-600 text-white rounded text-sm">Upload</button>
                      </form>
                    ) : (
                      <button onClick={() => setReuploadId(b._id)} className="flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm font-semibold">
                        <Upload className="w-4 h-4" /> Re-upload Photos
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* TAB: My Profile */}
        {tab === 'profile' && profile && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-green-100 max-w-lg">
            <h3 className="text-xl font-bold text-green-800 mb-4">My Profile Details</h3>
            <div className="space-y-3 text-gray-700">
              <p><b>Full Name:</b> {profile.fullName}</p>
              <p><b>Email:</b> {profile.email}</p>
              <p><b>Phone:</b> {profile.phone}</p>
              <p><b>Location:</b> {profile.location}</p>
            </div>
          </div>
        )}

        {/* TAB: Help & Support */}
        {tab === 'support' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-green-100 max-w-xl">
            <h3 className="text-xl font-bold text-green-800 mb-3">Help & Support</h3>
            <p className="text-gray-600 mb-4">Need assistance with crop verification, pricing, or cold storage bookings? Reach out to our team:</p>
            <ul className="space-y-2 text-sm text-gray-700">
              <li><b>Support Email:</b> support@preservease.com</li>
              <li><b>Farmer Helpline:</b> +91 98765 43210 (Mon–Sat, 9 AM – 6 PM)</li>
              <li><b>Verification Note:</b> Ensure uploaded crop photos clearly show your harvested produce to avoid rejection.</li>
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}