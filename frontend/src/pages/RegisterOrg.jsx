import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Trash2, Eye, EyeOff, UploadCloud, CheckCircle2 } from 'lucide-react';
import API from '../api';

export default function RegisterOrg() {
  const [form, setForm] = useState({
    ownerName: '',
    phone: '',
    location: '',
    orgName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [crops, setCrops] = useState([{ cropName: '', temperature: '', pricePerKgPerDay: '' }]);
  const [photos, setPhotos] = useState([]);
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  const addCrop = () => setCrops([...crops, { cropName: '', temperature: '', pricePerKgPerDay: '' }]);
  const removeCrop = (idx) => crops.length > 1 && setCrops(crops.filter((_, i) => i !== idx));
  const updateCrop = (idx, field, val) => {
    const updated = [...crops];
    updated[idx][field] = val;
    setCrops(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) return alert('Passwords do not match');
    if (!photos.length) return alert('Please upload at least one organization photo');

    const formData = new FormData();
    Object.entries(form).forEach(([k, v]) => formData.append(k, v));
    formData.append('crops', JSON.stringify(crops));
    Array.from(photos).forEach((file) => formData.append('photos', file));

    try {
      const { data } = await API.post('/auth/register/org', formData);
      setMsg(data.message);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      alert(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-sky-50 py-10 px-4">
      <div className="bg-white max-w-2xl mx-auto rounded-2xl shadow-md p-8 border border-sky-100">
        <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">
          Cold Storage Organization Registration
        </h2>

        {msg && (
          <div className="mb-4 p-4 bg-sky-50 border border-sky-200 text-sky-800 rounded-lg font-medium">
            {msg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid md:grid-cols-2 gap-4">
            <input
              placeholder="Owner / Contact Person Name"
              required
              className="px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
            />
            <input
              placeholder="Phone Number"
              required
              className="px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <input
              placeholder="Organization Name"
              required
              className="px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
              onChange={(e) => setForm({ ...form, orgName: e.target.value })}
            />
            <input
              placeholder="Location (City / Area)"
              required
              className="px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <input
              type="email"
              placeholder="Email Address"
              required
              className="md:col-span-2 px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                required
                className="w-full px-4 py-2.5 pr-11 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-sky-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm Password"
                required
                className="w-full px-4 py-2.5 pr-11 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-sky-600"
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Neat Organization Photo Upload Card */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Cold Storage Facility Photos
            </label>
            <label className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed border-sky-300 rounded-xl bg-sky-50/50 hover:bg-sky-50 cursor-pointer transition">
              <UploadCloud className="w-9 h-9 text-sky-500 mb-2" />
              <span className="text-sm font-semibold text-sky-700">
                Click to upload cold storage exterior & chamber photos
              </span>
              <span className="text-xs text-slate-500 mt-1">
                PNG, JPG, or WEBP (Up to 5 images)
              </span>
              <input
                type="file"
                multiple
                accept="image/*"
                required
                onChange={(e) => setPhotos(e.target.files)}
                className="hidden"
              />
            </label>

            {photos.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {Array.from(photos).map((file, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-sky-100 text-sky-800 text-xs font-medium rounded-full"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
                    {file.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Supported Produce & Daily Pricing */}
          <div className="pt-4 border-t border-slate-100">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-slate-800">Supported Produce & Daily Pricing</h3>
              <button
                type="button"
                onClick={addCrop}
                className="flex items-center gap-1 px-3 py-1.5 bg-sky-100 text-sky-700 rounded-lg text-sm font-semibold hover:bg-sky-200"
              >
                <Plus className="w-4 h-4" /> Add Item
              </button>
            </div>

            {crops.map((crop, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 mb-2 items-center">
                <input
                  placeholder="Crop / Flower / Spice (e.g. Tomato)"
                  required
                  value={crop.cropName}
                  onChange={(e) => updateCrop(idx, 'cropName', e.target.value)}
                  className="col-span-5 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
                />
                <input
                  type="number"
                  placeholder="Temp (°C)"
                  required
                  value={crop.temperature}
                  onChange={(e) => updateCrop(idx, 'temperature', e.target.value)}
                  className="col-span-3 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
                />
                <input
                  type="number"
                  placeholder="₹ / KG / Day"
                  required
                  value={crop.pricePerKgPerDay}
                  onChange={(e) => updateCrop(idx, 'pricePerKgPerDay', e.target.value)}
                  className="col-span-3 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeCrop(idx)}
                  className="col-span-1 text-red-500 flex justify-center hover:text-red-700"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-sky-500 text-white font-semibold rounded-lg hover:bg-sky-600 shadow-sm transition"
          >
            Submit Organization for Approval
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-600">
          Already approved?{' '}
          <Link to="/login" className="text-sky-600 font-semibold hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}