import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api';

export default function Login() {
  const [role, setRole] = useState('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await API.post('/auth/login', { email, password, role });
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role);
      localStorage.setItem('name', data.name);
      navigate(`/${data.role}/dashboard`);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-2xl shadow-md p-8 border border-green-100">
        <h2 className="text-2xl font-bold text-center text-green-800 mb-6">Login to PreservEase</h2>

        <div className="grid grid-cols-3 gap-2 bg-green-50 p-1 rounded-xl mb-6">
          {[
            { id: 'user', label: 'User' },
            { id: 'org', label: 'Organization' },
            { id: 'admin', label: 'Admin' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => { setRole(tab.id); setError(''); }}
              className={`py-2 text-sm font-semibold rounded-lg transition ${
                role === tab.id ? 'bg-green-600 text-white shadow' : 'text-green-800 hover:bg-green-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none" />
          </div>
          <button type="submit" className="w-full py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700">
            Login as {role === 'user' ? 'User' : role === 'org' ? 'Organization' : 'Admin'}
          </button>
        </form>

        {role === 'user' && (
          <p className="mt-5 text-center text-sm text-gray-600">
            New user? <Link to="/register/user" className="text-green-700 font-semibold hover:underline">Create an account</Link>
          </p>
        )}
        {role === 'org' && (
          <p className="mt-5 text-center text-sm text-gray-600">
            New cold storage facility? <Link to="/register/org" className="text-green-700 font-semibold hover:underline">Register Organization</Link>
          </p>
        )}
      </div>
    </div>
  );
}