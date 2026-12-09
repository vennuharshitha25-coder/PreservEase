import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Snowflake,
  Plus,
  Trash2,
  UploadCloud,
  CheckCircle2,
  X,
  ShieldCheck
} from 'lucide-react';
import API from '../api';

const ORG_TERMS_LIST = [
  {
    title: '1. Genuine Cold Storage Facility Photos',
    desc: 'All uploaded photos of your cold storage chambers, exterior, and cooling equipment must be original and recent. Stock or fake photos will result in immediate rejection.'
  },
  {
    title: '2. Accurate Owner & Organization Details',
    desc: 'Organization name, owner/manager name, phone number, email address, and physical facility location must be completely accurate and verifiable.'
  },
  {
    title: '3. Exact Temperature & Daily Pricing',
    desc: 'You must maintain the exact storage temperatures (°C) listed for each crop, flower, or spice and honor the daily per-KG rates shown to farmers at the time of booking.'
  },
  {
    title: '4. Admin Approval Before Listing',
    desc: 'Your organization profile will become visible to users and eligible for login only after the system admin verifies your submitted details and facility photos.'
  },
  {
    title: '5. Timely Booking Response & Produce Safety',
    desc: 'Organizations must review incoming admin-verified booking requests promptly and ensure safe, hygienic preservation of accepted produce.'
  }
];

export default function RegisterOrg() {
  const [ownerName, setOwnerName] = useState('');
  const [orgName, setOrgName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [photos, setPhotos] = useState([]);
  const [crops, setCrops] = useState([
    { cropName: '', temperature: '', pricePerKgPerDay: '' }
  ]);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!agreedToTerms) {
      setError('Please agree to the Terms and Conditions before registering.');
      return;
    }

    if (!photos.length) {
      setError('Please upload at least 1 photo of your cold storage facility.');
      return;
    }

    for (const c of crops) {
      if (!c.cropName.trim() || c.temperature === '' || c.pricePerKgPerDay === '') {
        setError('Please fill in all fields for every crop/item.');
        return;
      }
    }

    const formData = new FormData();
    formData.append('ownerName', ownerName);
    formData.append('orgName', orgName);
    formData.append('phone', phone);
    formData.append('location', location);
    formData.append('email', email);
    formData.append('password', password);
    formData.append('crops', JSON.stringify(crops));
    Array.from(photos).forEach((file) => formData.append('photos', file));

    try {
      const { data } = await API.post('/auth/register/org', formData);
      alert(data.message || 'Registration submitted! Please wait for Admin approval.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Organization registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-sky-50 flex items-center justify-center p-4 py-10">
      <div className="bg-white max-w-2xl w-full rounded-2xl shadow-md p-8 border border-sky-100">
        <div className="flex justify-center items-center gap-2 text-sky-600 font-bold text-xl mb-2">
          <Snowflake className="w-6 h-6 text-sky-500" />
          <span>PreservEase</span>
        </div>
        <h2 className="text-2xl font-bold text-center text-slate-900 mb-6">
          Register Cold Storage Organization
        </h2>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Organization Name
              </label>
              <input
                type="text"
                required
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="e.g. FreshChill Cold Storage"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Owner / Manager Name
              </label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Enter owner full name"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter contact number"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Facility Location
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Kompally, Hyderabad"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter official email"
                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full px-4 py-2.5 pr-11 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-sky-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Facility Photos Upload */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Cold Storage Facility Photos (Up to 5 images)
            </label>
            <label className="flex flex-col items-center justify-center w-full p-5 border-2 border-dashed border-sky-300 rounded-xl bg-sky-50/50 hover:bg-sky-50 cursor-pointer transition">
              <UploadCloud className="w-8 h-8 text-sky-500 mb-1.5" />
              <span className="text-sm font-semibold text-sky-700">
                Click to upload real photos of your cold storage facility
              </span>
              <span className="text-xs text-slate-500 mt-0.5">
                Required for Admin approval before listing
              </span>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => setPhotos(e.target.files)}
                className="hidden"
              />
            </label>

            {photos.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {Array.from(photos).map((file, idx) => (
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

          {/* Supported Crops, Temperatures & Daily Rates */}
          <div className="pt-2">
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-slate-700">
                Supported Crops / Produce & Daily Pricing
              </label>
              <button
                type="button"
                onClick={() =>
                  setCrops([...crops, { cropName: '', temperature: '', pricePerKgPerDay: '' }])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 bg-sky-100 text-sky-700 rounded-lg hover:bg-sky-200 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add Crop / Item
              </button>
            </div>

            <div className="space-y-2.5">
              {crops.map((c, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    placeholder="Crop (e.g. Tomato)"
                    required
                    value={c.cropName}
                    onChange={(e) => {
                      const updated = [...crops];
                      updated[idx].cropName = e.target.value;
                      setCrops(updated);
                    }}
                    className="col-span-5 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-sky-400 outline-none"
                  />
                  <input
                    type="number"
                    placeholder="Temp (°C)"
                    required
                    value={c.temperature}
                    onChange={(e) => {
                      const updated = [...crops];
                      updated[idx].temperature = e.target.value;
                      setCrops(updated);
                    }}
                    className="col-span-3 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-sky-400 outline-none"
                  />
                  <input
                    type="number"
                    placeholder="₹ / KG / Day"
                    required
                    value={c.pricePerKgPerDay}
                    onChange={(e) => {
                      const updated = [...crops];
                      updated[idx].pricePerKgPerDay = e.target.value;
                      setCrops(updated);
                    }}
                    className="col-span-3 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-sky-400 outline-none"
                  />
                  <button
                    type="button"
                    disabled={crops.length === 1}
                    onClick={() => setCrops(crops.filter((_, i) => i !== idx))}
                    className="col-span-1 p-2 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-30"
                  >
                    <Trash2 className="w-4 h-4 mx-auto" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Terms and Conditions Checkbox + Clickable Link */}
          <div className="flex items-start gap-2.5 pt-2">
            <input
              id="orgTermsCheckbox"
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-500 focus:ring-sky-400 cursor-pointer"
            />
            <label htmlFor="orgTermsCheckbox" className="text-sm text-slate-600 leading-snug">
              I agree to the{' '}
              <button
                type="button"
                onClick={() => setShowTermsModal(true)}
                className="text-sky-600 font-semibold underline hover:text-sky-700"
              >
                Terms and Conditions
              </button>
            </label>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-sky-500 text-white font-semibold rounded-lg hover:bg-sky-600 shadow-sm transition"
          >
            Submit Organization Registration
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 text-center text-sm text-slate-600">
          Already registered and approved?{' '}
          <Link to="/login" className="text-sky-600 font-semibold hover:underline">
            Login here
          </Link>
        </div>
      </div>

      {/* Terms and Conditions Pop-up Modal */}
      {showTermsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-lg w-full rounded-2xl shadow-xl border border-sky-100 overflow-hidden">
            <div className="bg-gradient-to-r from-sky-600 to-sky-500 px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-lg">
                <ShieldCheck className="w-5 h-5" />
                <span>PreservEase Organization Terms & Conditions</span>
              </div>
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="text-white/80 hover:text-white rounded-lg p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 max-h-80 overflow-y-auto space-y-4">
              {ORG_TERMS_LIST.map((term, index) => (
                <div
                  key={index}
                  className="p-3.5 bg-sky-50/70 border border-sky-100 rounded-xl"
                >
                  <h4 className="font-bold text-sm text-slate-900">{term.title}</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{term.desc}</p>
                </div>
              ))}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/70 rounded-lg transition"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setAgreedToTerms(true);
                  setError('');
                  setShowTermsModal(false);
                }}
                className="px-5 py-2 bg-sky-500 text-white text-sm font-semibold rounded-lg hover:bg-sky-600 transition"
              >
                I Agree & Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}