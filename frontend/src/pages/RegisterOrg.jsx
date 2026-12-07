import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import API from '../api';

export default function RegisterOrg() {
  const [form, setForm] = useState({ ownerName: '', phone: '', location: '', orgName: '', email: '', password: '', confirmPassword: '' });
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
    <div className="min-h-screen bg-green-50 py-10 px-4">
      <div className="bg-white max-w-2xl mx-auto rounded-2xl shadow-md p-8 border border-green-100">
        <h2 className="text-2xl font-bold text-green-800 mb-6 text-center">Cold Storage Organization Registration</h2>
        {msg && <div className="mb-4 p-4 bg-green-100 text-green-800 rounded-lg font-medium">{msg}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <input placeholder="Owner / Contact Person Name" required className="px-4 py-2.5 border rounded-lg"
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })} />
            <input placeholder="Phone Number" required className="px-4 py-2.5 border rounded-lg"
              onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <input placeholder="Organization Name" required className="px-4 py-2.5 border rounded-lg"
              onChange={(e) => setForm({ ...form, orgName: e.target.value })} />
            <input placeholder="Location" required className="px-4 py-2.5 border rounded-lg"
              onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <input type="email" placeholder="Email Address" required className="px-4 py-2.5 border rounded-lg"
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input type="file" multiple accept="image/*" required onChange={(e) => setPhotos(e.target.files)}
              className="px-3 py-2 border rounded-lg text-sm" />
            <input type="password" placeholder="Password" required className="px-4 py-2.5 border rounded-lg"
              onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <input type="password" placeholder="Confirm Password" required className="px-4 py-2.5 border rounded-lg"
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
          </div>

          <div className="pt-4 border-t">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-gray-800">Supported Crops & Daily Pricing</h3>
              <button type="button" onClick={addCrop} className="flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-800 rounded-lg text-sm font-semibold hover:bg-green-200">
                <Plus className="w-4 h-4" /> Add Crop
              </button>
            </div>

            {crops.map((crop, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 mb-2 items-center">
                <input placeholder="Crop Name (e.g. Tomato)" required value={crop.cropName}
                  onChange={(e) => updateCrop(idx, 'cropName', e.target.value)} className="col-span-5 px-3 py-2 border rounded-lg" />
                <input type="number" placeholder="Temp (°C)" required value={crop.temperature}
                  onChange={(e) => updateCrop(idx, 'temperature', e.target.value)} className="col-span-3 px-3 py-2 border rounded-lg" />
                <input type="number" placeholder="₹ / KG / Day" required value={crop.pricePerKgPerDay}
                  onChange={(e) => updateCrop(idx, 'pricePerKgPerDay', e.target.value)} className="col-span-3 px-3 py-2 border rounded-lg" />
                <button type="button" onClick={() => removeCrop(idx)} className="col-span-1 text-red-500 flex justify-center">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>

          <button type="submit" className="w-full py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700">
            Submit Organization for Approval
          </button>
        </form>
        <p className="mt-4 text-center text-sm">Already approved? <Link to="/login" className="text-green-700 font-semibold">Login</Link></p>
      </div>
    </div>
  );
}