import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  LogOut,
  History,
  LayoutDashboard,
  Warehouse,
  User,
  HelpCircle,
  UploadCloud,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  ArrowLeft,
  Calendar,
  Thermometer
} from 'lucide-react';
import API from '../api';

const PRODUCE_CATEGORIES = {
  Crops: ['Tomato', 'Corn', 'Potato', 'Carrot'],
  Flowers: ['Rose', 'Jasmine', 'Marigold'],
  'Spices & Pulses': ['Turmeric', 'Red Chilli', 'Chickpeas']
};

const getTomorrowDateString = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const year = tomorrow.getFullYear();
  const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const day = String(tomorrow.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function UserDashboard() {
  const tomorrowDate = getTomorrowDateString();

  const [tab, setTab] = useState('dashboard'); // 'dashboard' | 'profile' | 'history' | 'support' | 'bookFlow'
  const [orgs, setOrgs] = useState([]);
  const [nameSearch, setNameSearch] = useState('');
  const [filterBy, setFilterBy] = useState('location'); // 'location' (default, sorted nearest first) | 'crop'
  const [selectedCategory, setSelectedCategory] = useState('Crops');
  const [selectedCropItem, setSelectedCropItem] = useState(PRODUCE_CATEGORIES.Crops[0]);
  const [bookings, setBookings] = useState([]);
  const [profile, setProfile] = useState(null);

  // Track which confirmed bookings the user has already seen
  const [seenConfirmedIds, setSeenConfirmedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('seenConfirmedBookings') || '[]');
    } catch {
      return [];
    }
  });

  // View Organization Details state vs Direct Booking state
  const [viewingOrg, setViewingOrg] = useState(null);
  const [selectedOrg, setSelectedOrg] = useState(null);

  // Booking form state
  const [desiredCrops, setDesiredCrops] = useState([{ cropName: '', quantityKg: '' }]);
  const [startDate, setStartDate] = useState(tomorrowDate);
  const [durationDays, setDurationDays] = useState(1);
  const [cropPhotos, setCropPhotos] = useState([]);
  const [matchedOrgs, setMatchedOrgs] = useState([]);

  // Re-upload state for rejected bookings
  const [reuploadId, setReuploadId] = useState(null);
  const [reuploadFiles, setReuploadFiles] = useState([]);

  const navigate = useNavigate();
  const userName = localStorage.getItem('name');

  const fetchOrgs = async (
    orgNameQuery = nameSearch,
    filter = filterBy,
    cropVal = selectedCropItem
  ) => {
    const params = new URLSearchParams();
    if (orgNameQuery.trim() !== '') params.append('nameSearch', orgNameQuery);
    params.append('filterBy', filter);
    if (filter === 'crop' && cropVal) params.append('cropItem', cropVal);

    const { data } = await API.get(`/orgs/approved?${params.toString()}`);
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
    fetchOrgs('', 'location', selectedCropItem);
    fetchHistory();
    fetchProfile();
  }, []);

  const logout = () => {
    const savedSeen = localStorage.getItem('seenConfirmedBookings');
    localStorage.clear();
    if (savedSeen) localStorage.setItem('seenConfirmedBookings', savedSeen);
    navigate('/login');
  };

  // Mark all currently confirmed bookings as seen once user views Booking History
  const openHistoryTab = () => {
    setTab('history');
    setSelectedOrg(null);
    setViewingOrg(null);

    const allConfirmedIds = bookings
      .filter((b) => b.orgBookingStatus === 'Accepted')
      .map((b) => b._id);

    if (allConfirmedIds.length > 0) {
      const mergedSeen = Array.from(new Set([...seenConfirmedIds, ...allConfirmedIds]));
      setSeenConfirmedIds(mergedSeen);
      localStorage.setItem('seenConfirmedBookings', JSON.stringify(mergedSeen));
    }
  };

  const handleFindSuitableOrgs = (e) => {
    e.preventDefault();
    if (startDate < tomorrowDate) {
      return alert('Starting date must be from tomorrow onwards.');
    }
    if (Number(durationDays) < 1 || Number(durationDays) > 30) {
      return alert('Duration must be between 1 and 30 days.');
    }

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
    setViewingOrg(null);
    setSelectedOrg(org);
    setCropPhotos([]);
    if (!startDate || startDate < tomorrowDate) {
      setStartDate(tomorrowDate);
    }
    setDesiredCrops(org.crops.map((c) => ({ cropName: c.cropName, quantityKg: 0 })));
  };

  const submitBooking = async (e) => {
    e.preventDefault();
    if (startDate < tomorrowDate) {
      return alert('Starting date must be from tomorrow onwards.');
    }
    if (Number(durationDays) < 1 || Number(durationDays) > 30) {
      return alert('Duration cannot exceed 30 days.');
    }

    const activeItems = desiredCrops.filter((c) => Number(c.quantityKg) > 0);
    if (!activeItems.length) return alert('Enter quantity for at least one item');
    if (!cropPhotos.length) return alert('Please upload photos of your crops/produce');

    const formData = new FormData();
    formData.append('organizationId', selectedOrg._id);
    formData.append('items', JSON.stringify(activeItems));
    formData.append('startDate', startDate);
    formData.append('durationDays', durationDays);
    Array.from(cropPhotos).forEach((f) => formData.append('cropPhotos', f));

    try {
      await API.post('/bookings', formData);
      alert('Booking submitted! Photos sent to Admin for verification.');
      setSelectedOrg(null);
      setCropPhotos([]);
      setTab('history');
      fetchHistory();
    } catch (err) {
      alert(err.response?.data?.message || 'Booking failed');
    }
  };

  const handleReupload = async (e) => {
    e.preventDefault();
    if (!reuploadFiles.length) return alert('Select images first');
    const formData = new FormData();
    Array.from(reuploadFiles).forEach((f) => formData.append('cropPhotos', f));
    await API.put(`/bookings/${reuploadId}/reupload`, formData);
    alert('New photos uploaded for Admin review.');
    setReuploadId(null);
    setReuploadFiles([]);
    fetchHistory();
  };

  // Only show notification badge & banner for newly confirmed bookings not yet viewed
  const unseenConfirmedBookings = bookings.filter(
    (b) => b.orgBookingStatus === 'Accepted' && !seenConfirmedIds.includes(b._id)
  );

  return (
    <div className="min-h-screen flex bg-sky-50">
      {/* Left Fixed Sidebar */}
      <aside className="w-64 bg-white border-r border-sky-100 p-6 flex flex-col justify-between">
        <div>
          <h1 className="text-2xl font-bold text-sky-600 mb-8">PreservEase</h1>
          <nav className="space-y-2">
            <button
              onClick={() => {
                setTab('dashboard');
                setSelectedOrg(null);
                setViewingOrg(null);
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition ${
                tab === 'dashboard' ? 'bg-sky-100 text-sky-800' : 'text-slate-600 hover:bg-sky-50'
              }`}
            >
              <LayoutDashboard className="w-5 h-5" /> Dashboard
            </button>

            <button
              onClick={() => {
                setTab('profile');
                setSelectedOrg(null);
                setViewingOrg(null);
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition ${
                tab === 'profile' ? 'bg-sky-100 text-sky-800' : 'text-slate-600 hover:bg-sky-50'
              }`}
            >
              <User className="w-5 h-5" /> My Profile
            </button>

            <button
              onClick={openHistoryTab}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg font-medium transition ${
                tab === 'history' ? 'bg-sky-100 text-sky-800' : 'text-slate-600 hover:bg-sky-50'
              }`}
            >
              <span className="flex items-center gap-3">
                <History className="w-5 h-5" /> Booking History
              </span>
              {unseenConfirmedBookings.length > 0 && (
                <span className="px-2 py-0.5 text-xs font-bold bg-emerald-500 text-white rounded-full">
                  {unseenConfirmedBookings.length}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                setTab('support');
                setSelectedOrg(null);
                setViewingOrg(null);
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition ${
                tab === 'support' ? 'bg-sky-100 text-sky-800' : 'text-slate-600 hover:bg-sky-50'
              }`}
            >
              <HelpCircle className="w-5 h-5" /> Help & Support
            </button>

            <button
              onClick={() => {
                setTab('bookFlow');
                setSelectedOrg(null);
                setViewingOrg(null);
                setStartDate(tomorrowDate);
                setDurationDays(1);
                setDesiredCrops([{ cropName: '', quantityKg: '' }]);
                setMatchedOrgs([]);
                fetchOrgs('', 'location', selectedCropItem);
              }}
              className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 bg-sky-500 text-white rounded-xl font-semibold shadow-sm hover:bg-sky-600 transition"
            >
              <Warehouse className="w-5 h-5" /> Book Storage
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
        <div className="bg-linear-to-r from-sky-600 to-sky-500 text-white p-6 rounded-2xl shadow-sm mb-6">
          <h2 className="text-2xl font-bold">Welcome back, {userName}!</h2>
          <p className="text-sky-100 text-sm mt-1">
            {profile?.location
              ? `Showing cold storage organizations prioritized near ${profile.location}.`
              : 'Search verified cold storage organizations or filter by location and produce.'}
          </p>
        </div>

        {/* One-Time Booking Confirmed Notification Banner */}
        {unseenConfirmedBookings.length > 0 && tab === 'dashboard' && !selectedOrg && !viewingOrg && (
          <div className="mb-6 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              <div>
                <p className="font-bold text-emerald-900">
                  Booking Confirmed! ({unseenConfirmedBookings.length} new{' '}
                  {unseenConfirmedBookings.length === 1 ? 'confirmation' : 'confirmations'})
                </p>
                <p className="text-xs text-emerald-700">
                  Confirmed storage at{' '}
                  <b>{unseenConfirmedBookings[0].organization?.orgName}</b> starting{' '}
                  {new Date(unseenConfirmedBookings[0].startDate).toLocaleDateString()} (
                  {unseenConfirmedBookings[0].durationDays} days)
                </p>
              </div>
            </div>
            <button
              onClick={openHistoryTab}
              className="px-4 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-lg hover:bg-emerald-700 transition self-start sm:self-auto"
            >
              View Booking Details
            </button>
          </div>
        )}

        {/* Cold Storage Organization Details View (Triggered when clicking Organization Name) */}
        {viewingOrg && !selectedOrg && (
          <div className="bg-white rounded-2xl shadow-sm border border-sky-200 overflow-hidden mb-8">
            <div className="p-6 border-b border-sky-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <button
                  onClick={() => setViewingOrg(null)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 hover:text-sky-700 mb-2"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to Cold Storages
                </button>
                <h3 className="text-2xl font-bold text-slate-900">{viewingOrg.orgName}</h3>
                <p className="flex items-center gap-1.5 text-sm text-sky-700 font-medium mt-1">
                  <MapPin className="w-4 h-4" /> {viewingOrg.location}
                </p>
              </div>
              <button
                onClick={() => openOrgBooking(viewingOrg)}
                className="px-6 py-3 bg-sky-500 text-white font-semibold rounded-xl hover:bg-sky-600 shadow-sm transition self-start sm:self-center"
              >
                Book Storage Now
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Facility Photo Gallery */}
              {viewingOrg.photos && viewingOrg.photos.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
                    Cold Storage Facility Photos
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {viewingOrg.photos.map((photo, idx) => (
                      <img
                        key={idx}
                        src={`http://localhost:5000${photo}`}
                        alt={`${viewingOrg.orgName} ${idx + 1}`}
                        className="w-full h-40 object-cover rounded-xl border border-sky-100 shadow-xs"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Owner & Facility Contact Details */}
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="p-4 bg-sky-50/70 border border-sky-100 rounded-xl">
                  <p className="text-xs text-slate-500">Owner / Manager</p>
                  <p className="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-sky-600" /> {viewingOrg.ownerName}
                  </p>
                </div>
                <div className="p-4 bg-sky-50/70 border border-sky-100 rounded-xl">
                  <p className="text-xs text-slate-500">Contact Number</p>
                  <p className="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
                    <Phone className="w-4 h-4 text-sky-600" /> {viewingOrg.phone}
                  </p>
                </div>
                <div className="p-4 bg-sky-50/70 border border-sky-100 rounded-xl">
                  <p className="text-xs text-slate-500">Official Email</p>
                  <p className="font-bold text-slate-900 mt-0.5 flex items-center gap-1.5 truncate">
                    <Mail className="w-4 h-4 text-sky-600 shrink-0" /> {viewingOrg.email}
                  </p>
                </div>
              </div>

              {/* Supported Produce & Daily Pricing Table */}
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Supported Crops, Temperatures & Daily Rates
                </h4>
                <div className="overflow-x-auto border border-sky-100 rounded-xl">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-sky-50 text-sky-900 text-xs uppercase font-bold border-b border-sky-100">
                        <th className="py-3 px-4">Crop / Produce</th>
                        <th className="py-3 px-4">Storage Temperature</th>
                        <th className="py-3 px-4">Rate per KG / Day</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {viewingOrg.crops.map((c, idx) => (
                        <tr key={idx} className="hover:bg-sky-50/40">
                          <td className="py-3 px-4 font-bold text-slate-800">{c.cropName}</td>
                          <td className="py-3 px-4 text-slate-600">
                            <span className="inline-flex items-center gap-1">
                              <Thermometer className="w-4 h-4 text-sky-500" /> {c.temperature}°C
                            </span>
                          </td>
                          <td className="py-3 px-4 font-bold text-sky-700">
                            ₹{c.pricePerKgPerDay} / kg / day
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Specific Organization Booking Form Panel */}
        {selectedOrg && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-200 mb-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-slate-900">
                Book Storage at <span className="text-sky-600">{selectedOrg.orgName}</span> (
                {selectedOrg.location})
              </h3>
              <button
                onClick={() => setSelectedOrg(null)}
                className="text-sm text-slate-500 hover:text-sky-600 underline"
              >
                Cancel
              </button>
            </div>
            <form onSubmit={submitBooking} className="space-y-5">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Starting Date (From Tomorrow Onwards)
                  </label>
                  <input
                    type="date"
                    required
                    min={tomorrowDate}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Duration (Max 30 Days)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    required
                    value={durationDays}
                    onChange={(e) => setDurationDays(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-semibold text-sm text-slate-700">Enter Quantities (KG):</p>
                {desiredCrops.map((item, i) => {
                  const cropInfo = selectedOrg.crops.find(
                    (c) => c.cropName.toLowerCase() === item.cropName.toLowerCase()
                  );
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between bg-sky-50/70 border border-sky-100 p-3 rounded-lg"
                    >
                      <div>
                        <span className="font-bold text-slate-800">{item.cropName}</span>
                        {cropInfo && (
                          <span className="text-sm text-slate-600 ml-3">
                            ({cropInfo.temperature}°C | ₹{cropInfo.pricePerKgPerDay}/kg/day)
                          </span>
                        )}
                      </div>
                      <input
                        type="number"
                        min="0"
                        placeholder="Quantity (KG)"
                        value={item.quantityKg}
                        onChange={(e) => {
                          const copy = [...desiredCrops];
                          copy[i].quantityKg = e.target.value;
                          setDesiredCrops(copy);
                        }}
                        className="w-40 px-3 py-1.5 border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-sky-400 outline-none"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="p-4 bg-sky-100/80 border border-sky-200 rounded-xl flex justify-between items-center">
                <span className="font-semibold text-sky-900">
                  Estimated Total Cost ({durationDays} days):
                </span>
                <span className="text-2xl font-bold text-sky-700">
                  ₹{calculateTotal(selectedOrg, desiredCrops)}
                </span>
              </div>

              {/* Neat Crop Photo Upload Card */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Actual Produce / Crop Photos (Mandatory for Admin Verification)
                </label>
                <label className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed border-sky-300 rounded-xl bg-sky-50/50 hover:bg-sky-50 cursor-pointer transition">
                  <UploadCloud className="w-9 h-9 text-sky-500 mb-2" />
                  <span className="text-sm font-semibold text-sky-700">
                    Click to upload clear photos of your harvested produce
                  </span>
                  <span className="text-xs text-slate-500 mt-1">
                    Helps admin verify authentic stock before confirming storage (Up to 5 images)
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    required
                    onChange={(e) => setCropPhotos(e.target.files)}
                    className="hidden"
                  />
                </label>

                {cropPhotos.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {Array.from(cropPhotos).map((file, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-sky-100 text-sky-800 text-xs font-medium rounded-full"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
                        {file.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="px-6 py-3 bg-sky-500 text-white font-semibold rounded-lg hover:bg-sky-600 shadow-sm transition"
              >
                Submit Booking & Photos for Verification
              </button>
            </form>
          </div>
        )}

        {/* TAB: Dashboard (Case-Insensitive Search + Filter + Clickable Org Name vs Book Now Button) */}
        {tab === 'dashboard' && !selectedOrg && !viewingOrg && (
          <>
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-sky-100 mb-6 space-y-3">
              <div className="flex flex-col md:flex-row gap-3">
                {/* Left: Case-Insensitive Organization Name Search */}
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
                  <input
                    placeholder="Search by Organization Name..."
                    value={nameSearch}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNameSearch(val);
                      fetchOrgs(val, filterBy, selectedCropItem);
                    }}
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </div>

                {/* Right: Filter Dropdown */}
                <select
                  value={filterBy}
                  onChange={(e) => {
                    const selectedFilter = e.target.value;
                    setFilterBy(selectedFilter);
                    fetchOrgs(nameSearch, selectedFilter, selectedCropItem);
                  }}
                  className="px-4 py-2.5 bg-sky-50 border border-sky-200 rounded-xl font-semibold text-sky-800 outline-none focus:ring-2 focus:ring-sky-400"
                >
                  <option value="location">Filter: Location (Nearest First)</option>
                  <option value="crop">Filter: Crop / Flowers / Spices</option>
                </select>
              </div>

              {/* Produce Sub-Dropdowns when Filter is set to Crop / Flowers / Spices */}
              {filterBy === 'crop' && (
                <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-slate-100">
                  <select
                    value={selectedCategory}
                    onChange={(e) => {
                      const cat = e.target.value;
                      setSelectedCategory(cat);
                      const firstItem = PRODUCE_CATEGORIES[cat][0];
                      setSelectedCropItem(firstItem);
                      fetchOrgs(nameSearch, 'crop', firstItem);
                    }}
                    className="px-4 py-2 bg-white border border-slate-200 rounded-xl font-medium text-slate-700 outline-none focus:ring-2 focus:ring-sky-400"
                  >
                    {Object.keys(PRODUCE_CATEGORIES).map((category) => (
                      <option key={category} value={category}>
                        Category: {category}
                      </option>
                    ))}
                  </select>

                  <select
                    value={selectedCropItem}
                    onChange={(e) => {
                      const item = e.target.value;
                      setSelectedCropItem(item);
                      fetchOrgs(nameSearch, 'crop', item);
                    }}
                    className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-xl font-semibold text-sky-700 outline-none focus:ring-2 focus:ring-sky-400"
                  >
                    {PRODUCE_CATEGORIES[selectedCategory].map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {orgs.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl text-center text-slate-500 border border-sky-100">
                No approved cold storage organizations found matching your search/filter.
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {orgs.map((org) => (
                  <div
                    key={org._id}
                    className="bg-white rounded-2xl shadow-sm border border-sky-100 overflow-hidden flex flex-col justify-between hover:border-sky-300 transition"
                  >
                    <div>
                      {/* Organization Registration Photo Banner */}
                      {org.photos && org.photos.length > 0 ? (
                        <div
                          onClick={() => setViewingOrg(org)}
                          className="relative h-44 w-full bg-sky-50 cursor-pointer group"
                        >
                          <img
                            src={`http://localhost:5000${org.photos[0]}`}
                            alt={org.orgName}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                          />
                          {org.photos.length > 1 && (
                            <span className="absolute bottom-2 right-2 bg-slate-900/75 text-white text-xs px-2.5 py-1 rounded-full font-medium">
                              +{org.photos.length - 1} photos
                            </span>
                          )}
                        </div>
                      ) : (
                        <div
                          onClick={() => setViewingOrg(org)}
                          className="h-32 w-full bg-sky-50 flex items-center justify-center text-sky-400 text-sm font-medium cursor-pointer"
                        >
                          No Facility Photo
                        </div>
                      )}

                      <div className="p-5">
                        {/* Clicking Organization Name opens Organization Details */}
                        <button
                          type="button"
                          onClick={() => setViewingOrg(org)}
                          className="text-left text-xl font-bold text-slate-900 hover:text-sky-600 hover:underline transition"
                        >
                          {org.orgName}
                        </button>
                        <p className="flex items-center gap-1 text-sm text-sky-600 font-medium mt-0.5 mb-3">
                          <MapPin className="w-4 h-4" /> {org.location}
                        </p>

                        <div className="space-y-1.5 border-t border-slate-100 pt-3">
                          {org.crops.map((c, idx) => (
                            <div
                              key={idx}
                              className="flex justify-between text-sm bg-sky-50/70 px-3 py-1.5 rounded-lg"
                            >
                              <span className="font-medium text-slate-700">
                                {c.cropName} ({c.temperature}°C)
                              </span>
                              <span className="font-bold text-sky-700">
                                ₹{c.pricePerKgPerDay}/kg/day
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Clicking Button goes directly to Booking Form */}
                    <div className="px-5 pb-5">
                      <button
                        onClick={() => openOrgBooking(org)}
                        className="w-full py-2.5 bg-sky-500 text-white font-semibold rounded-lg hover:bg-sky-600 transition"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* TAB: Method 1 Book Storage Flow */}
        {tab === 'bookFlow' && !selectedOrg && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-100">
            <h3 className="text-xl font-bold text-slate-900 mb-4">
              Step 1: Enter Your Produce, Start Date & Duration
            </h3>
            <form onSubmit={handleFindSuitableOrgs} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Starting Date (From Tomorrow Onwards)
                  </label>
                  <input
                    type="date"
                    required
                    min={tomorrowDate}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Duration (Max 30 Days)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    required
                    value={durationDays}
                    onChange={(e) => setDurationDays(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
                  />
                </div>
              </div>

              {desiredCrops.map((c, i) => (
                <div key={i} className="flex gap-3">
                  <input
                    placeholder="Item Name (e.g. Tomato, Rose, Turmeric)"
                    required
                    value={c.cropName}
                    onChange={(e) => {
                      const copy = [...desiredCrops];
                      copy[i].cropName = e.target.value;
                      setDesiredCrops(copy);
                    }}
                    className="flex-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
                  />
                  <input
                    type="number"
                    placeholder="Quantity (KG)"
                    required
                    value={c.quantityKg}
                    onChange={(e) => {
                      const copy = [...desiredCrops];
                      copy[i].quantityKg = e.target.value;
                      setDesiredCrops(copy);
                    }}
                    className="w-48 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
                  />
                </div>
              ))}

              <button
                type="button"
                onClick={() => setDesiredCrops([...desiredCrops, { cropName: '', quantityKg: '' }])}
                className="flex items-center gap-1 text-sm font-semibold text-sky-600 hover:text-sky-700"
              >
                <Plus className="w-4 h-4" /> Add Another Item
              </button>

              <button
                type="submit"
                className="block px-6 py-2.5 bg-sky-500 text-white font-semibold rounded-lg hover:bg-sky-600 transition"
              >
                Find & Compare Organizations
              </button>
            </form>

            {matchedOrgs.length > 0 && (
              <div className="mt-8 grid md:grid-cols-2 gap-4">
                {matchedOrgs.map((org) => (
                  <div
                    key={org._id}
                    className="border border-sky-200 p-4 rounded-xl bg-sky-50/70 flex justify-between items-center"
                  >
                    <div>
                      <h4 className="font-bold text-lg text-slate-900">{org.orgName}</h4>
                      <p className="text-sm text-slate-600">{org.location}</p>
                      <p className="mt-2 font-bold text-sky-700">
                        Estimated Total: ₹{calculateTotal(org, desiredCrops)}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedOrg(org)}
                      className="px-4 py-2 bg-sky-500 text-white rounded-lg font-semibold hover:bg-sky-600"
                    >
                      Select & Upload Photos
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: Booking History */}
        {tab === 'history' && (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl text-center text-slate-500 border border-sky-100">
                You have not made any storage bookings yet.
              </div>
            ) : (
              bookings.map((b) => {
                const isConfirmed = b.orgBookingStatus === 'Accepted';
                return (
                  <div
                    key={b._id}
                    className={`bg-white p-5 rounded-xl shadow-sm border ${
                      isConfirmed ? 'border-emerald-300' : 'border-sky-100'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                      <div>
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h4 className="font-bold text-lg text-slate-900">
                            {b.organization?.orgName} ({b.organization?.location})
                          </h4>
                          {isConfirmed && (
                            <span className="inline-flex items-center gap-1 px-3 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold rounded-full">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              Booking Confirmed
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-600 mt-1">
                          Start: {new Date(b.startDate).toLocaleDateString()} | Duration:{' '}
                          {b.durationDays} days | Total: <b>₹{b.totalCost}</b>
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          Items: {b.items.map((i) => `${i.cropName} (${i.quantityKg}kg)`).join(', ')}
                        </p>
                      </div>

                      <div className="text-left sm:text-right space-y-1.5">
                        <span
                          className={`inline-block sm:block text-xs font-semibold px-3 py-1 rounded-full ${
                            b.adminVerificationStatus === 'Rejected'
                              ? 'bg-red-100 text-red-700'
                              : b.adminVerificationStatus === 'Approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          Admin Photo Check: {b.adminVerificationStatus}
                        </span>

                        <span
                          className={`inline-block sm:block text-xs font-bold px-3.5 py-1 rounded-full ${
                            isConfirmed
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : b.orgBookingStatus === 'Rejected'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-sky-100 text-sky-800'
                          }`}
                        >
                          {isConfirmed ? 'Booking Confirmed' : `Storage Status: ${b.orgBookingStatus}`}
                        </span>
                      </div>
                    </div>

                    {b.adminVerificationStatus === 'Rejected' && (
                      <div className="mt-4 pt-3 border-t border-slate-100">
                        <p className="text-sm text-red-600 font-medium mb-2">
                          Your crop photos were rejected by Admin. Please upload clearer photos again:
                        </p>
                        {reuploadId === b._id ? (
                          <form onSubmit={handleReupload} className="space-y-3">
                            <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-sky-300 rounded-xl bg-sky-50/50 cursor-pointer">
                              <UploadCloud className="w-5 h-5 text-sky-600" />
                              <span className="text-sm font-medium text-sky-700">
                                {reuploadFiles.length > 0
                                  ? `${reuploadFiles.length} file(s) selected`
                                  : 'Choose clear produce photos'}
                              </span>
                              <input
                                type="file"
                                multiple
                                accept="image/*"
                                required
                                onChange={(e) => setReuploadFiles(e.target.files)}
                                className="hidden"
                              />
                            </label>
                            <button
                              type="submit"
                              className="px-4 py-2 bg-sky-500 text-white rounded-lg text-sm font-semibold hover:bg-sky-600"
                            >
                              Submit New Photos
                            </button>
                          </form>
                        ) : (
                          <button
                            onClick={() => setReuploadId(b._id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700"
                          >
                            <UploadCloud className="w-4 h-4" /> Re-upload Photos
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB: My Profile (Refined UI) */}
        {tab === 'profile' && profile && (
          <div className="bg-white rounded-2xl shadow-sm border border-sky-100 max-w-2xl overflow-hidden">
            {/* Profile Header Banner */}
            <div className="bg-linear-to-r from-sky-500 to-sky-400 px-6 py-8 text-white flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-2xl font-extrabold border border-white/30">
                {profile.fullName?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="text-2xl font-bold">{profile.fullName}</h3>
                <span className="inline-block mt-1 px-3 py-0.5 bg-white/20 rounded-full text-xs font-semibold">
                  Verified PreservEase User
                </span>
              </div>
            </div>

            {/* Profile Info Cards */}
            <div className="p-6 space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 bg-sky-50/70 border border-sky-100 rounded-xl flex items-start gap-3">
                  <Mail className="w-5 h-5 text-sky-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Email Address</p>
                    <p className="font-bold text-slate-900 mt-0.5 break-all">{profile.email}</p>
                  </div>
                </div>

                <div className="p-4 bg-sky-50/70 border border-sky-100 rounded-xl flex items-start gap-3">
                  <Phone className="w-5 h-5 text-sky-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Phone Number</p>
                    <p className="font-bold text-slate-900 mt-0.5">{profile.phone}</p>
                  </div>
                </div>

                <div className="p-4 bg-sky-50/70 border border-sky-100 rounded-xl flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-sky-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Registered Location</p>
                    <p className="font-bold text-slate-900 mt-0.5">{profile.location}</p>
                  </div>
                </div>

                <div className="p-4 bg-sky-50/70 border border-sky-100 rounded-xl flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-sky-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Member Since</p>
                    <p className="font-bold text-slate-900 mt-0.5">
                      {profile.createdAt
                        ? new Date(profile.createdAt).toLocaleDateString()
                        : 'Active Member'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Booking Summary */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
                <span className="text-slate-600">Total Storage Bookings Made</span>
                <span className="px-3 py-1 bg-sky-100 text-sky-800 font-bold rounded-lg">
                  {bookings.length}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* TAB: Help & Support */}
        {tab === 'support' && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-100 max-w-xl">
            <h3 className="text-xl font-bold text-slate-900 mb-3">Help & Support</h3>
            <p className="text-slate-600 mb-4">
              Need assistance with verification, pricing, or cold storage bookings? Reach out to our team:
            </p>
            <ul className="space-y-2 text-sm text-slate-700">
              <li><b>Support Email:</b> support@preservease.com</li>
              <li><b>Farmer Helpline:</b> +91 98765 43210 (Mon–Sat, 9 AM – 6 PM)</li>
              <li><b>Verification Note:</b> Ensure uploaded photos clearly show your harvested produce to avoid rejection.</li>
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}