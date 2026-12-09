import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Snowflake, X, ShieldCheck } from 'lucide-react';
import API from '../api';

const USER_TERMS_LIST = [
  {
    title: '1. Authentic & Original Produce Photos',
    desc: 'All uploaded photos of harvested crops, flowers, or spices must be real, recent, and unedited. Downloaded or misleading photos will be rejected by the admin.'
  },
  {
    title: '2. Accurate Personal & Contact Details',
    desc: 'Users must provide their genuine full name, active mobile number, valid email address, and true location during registration.'
  },
  {
    title: '3. Exact Booking Quantities & Dates',
    desc: 'When booking storage, you must declare the exact produce weight (in KG), a valid start date from tomorrow onwards, and an accurate duration (up to 30 days).'
  },
  {
    title: '4. Mandatory Admin Verification',
    desc: 'Every storage booking undergoes admin photo verification before being sent to the cold storage organization for final confirmation.'
  },
  {
    title: '5. Transparent Daily Pricing & Compliance',
    desc: 'Storage fees are calculated strictly per KG per day at the facility’s listed price. Misuse of the platform or fake bookings may result in account suspension.'
  }
];

export default function RegisterUser() {
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    location: '',
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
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

    try {
      const { data } = await API.post('/auth/register/user', form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role);
      localStorage.setItem('name', data.name);
      navigate('/user/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-sky-50 flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-2xl shadow-md p-8 border border-sky-100">
        <div className="flex justify-center items-center gap-2 text-sky-600 font-bold text-xl mb-2">
          <Snowflake className="w-6 h-6 text-sky-500" />
          <span>PreservEase</span>
        </div>
        <h2 className="text-2xl font-bold text-center text-slate-900 mb-6">
          Create User Account
        </h2>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="Enter your full name"
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Enter your mobile number"
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              City / Location
            </label>
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. Hyderabad, Guntur, Warangal"
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Enter your email"
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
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

          {/* Terms and Conditions Checkbox + Clickable Link */}
          <div className="flex items-start gap-2.5 pt-1">
            <input
              id="userTermsCheckbox"
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-500 focus:ring-sky-400 cursor-pointer"
            />
            <label htmlFor="userTermsCheckbox" className="text-sm text-slate-600 leading-snug">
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
            Register as User
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 text-center text-sm text-slate-600">
          Already have an account?{' '}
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
                <span>PreservEase User Terms & Conditions</span>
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
              {USER_TERMS_LIST.map((term, index) => (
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