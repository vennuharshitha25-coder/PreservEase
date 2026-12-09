import { Link, useNavigate } from 'react-router-dom';
import { Snowflake, LogOut } from 'lucide-react';

const BACKGROUND_PHOTOS = [
'/images/pr1.webp',
'/images/pr2.jpg',
'/images/pr3.jpeg',
'/images/pr4.jpeg',
'/images/pr5.jpg',
'/images/pr6.jpg',
'/images/pr7.jpg',
'/images/pr8.jpg'
];

export default function Home() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  const name = localStorage.getItem('name');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Top Minimal Navbar */}
      <header className="w-full bg-white border-b border-sky-100 px-6 md:px-12 py-4 flex items-center justify-between z-20">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <Snowflake className="w-6 h-6 text-sky-500" />
          <span>
            Preserv<span className="text-sky-500">Ease</span>
          </span>
        </Link>

        {token && role ? (
          <div className="flex items-center gap-3">
            <Link
              to={`/${role}/dashboard`}
              className="px-4 py-1.5 bg-sky-50 text-sky-700 border border-sky-200 rounded-full text-sm font-semibold hover:bg-sky-100 transition"
            >
              Hi, {name || 'User'}
            </Link>
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-2 text-slate-500 hover:text-red-600 rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="px-5 py-2 bg-sky-500 text-white text-sm font-semibold rounded-full hover:bg-sky-600 shadow-xs transition"
          >
            Sign In
          </Link>
        )}
      </header>

      {/* Full-Screen Hero with Blurred Photo-Collage Background */}
      <main className="relative flex-1 flex items-center justify-center overflow-hidden">
        {/* Background Photo Grid */}
        <div
          aria-hidden="true"
          className="absolute inset-0 grid grid-cols-2 md:grid-cols-4 grid-rows-2 gap-1.5 scale-105   pointer-events-none select-none"
        >
          {BACKGROUND_PHOTOS.map((src, idx) => (
            <div key={idx} className="w-full h-full overflow-hidden bg-sky-100">
              <img
                src={src}
                alt=""
                className="w-full h-full object-cover grayscale-[20%]"
              />
            </div>
          ))}
        </div>

        {/* Soft White & Electric-Blue Tint Overlay for Crisp Readability */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-white/75 via-white/70 to-sky-50/80"
        />

        {/* Centered Hero Copy & Single CTA Button */}
        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Preserve Harvests. <span className="text-sky-500">Prevent Waste.</span>
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-xl mx-auto leading-relaxed">
            Connect with verified cold storage facilities to safely store your crops, flowers, and
            spices with transparent daily pricing.
          </p>

          <div className="mt-8">
            <Link
              to={token && role ? `/${role}/dashboard` : '/login'}
              className="inline-block px-8 py-3.5 bg-sky-500 text-white font-semibold text-base rounded-full shadow-md hover:bg-sky-600 transition"
            >
              Get Started Safely
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}