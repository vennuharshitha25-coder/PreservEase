import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api';

export default function RegisterUser() {
  const [form, setForm] = useState({ fullName: '', phone: '', location: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) return setError('Passwords do not match');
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
    <div className="min-h-screen bg-green-50 flex items-center justify-center p-4">
      <div className="bg-white max-w-lg w-full rounded-2xl shadow-md p-8 border border-green-100">
        <h2 className="text-2xl font-bold text-green-800 mb-6 text-center">User Registration</h2>
        {error && <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input placeholder="Full Name" required className="w-full px-4 py-2.5 border rounded-lg"
            onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          <input placeholder="Phone Number" required className="w-full px-4 py-2.5 border rounded-lg"
            onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input placeholder="Location (City / District)" required className="w-full px-4 py-2.5 border rounded-lg"
            onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <input type="email" placeholder="Email Address" required className="w-full px-4 py-2.5 border rounded-lg"
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input type="password" placeholder="Password" required className="w-full px-4 py-2.5 border rounded-lg"
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <input type="password" placeholder="Confirm Password" required className="w-full px-4 py-2.5 border rounded-lg"
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
          <button type="submit" className="w-full py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700">
            Register & Go to Dashboard
          </button>
        </form>
        <p className="mt-4 text-center text-sm">Already registered? <Link to="/login" className="text-green-700 font-semibold">Login</Link></p>
      </div>
    </div>
  );
}