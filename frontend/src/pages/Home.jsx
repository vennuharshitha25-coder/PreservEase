import { Link } from 'react-router-dom';
import { Snowflake, ShieldCheck, Sprout, ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-slate-800">
      <nav className="flex items-center justify-between px-8 py-4 border-b border-sky-100 bg-white/95 backdrop-blur sticky top-0 z-10">
        <div className="flex items-center gap-2 text-2xl font-bold text-sky-600">
          <Snowflake className="w-7 h-7 text-sky-500" />
          <span>PreservEase</span>
        </div>
        <div className="flex gap-8 font-medium text-slate-600">
          <a href="#home" className="hover:text-sky-600 transition">Home</a>
          <a href="#about" className="hover:text-sky-600 transition">About Us</a>
          <a href="#contact" className="hover:text-sky-600 transition">Contact Us</a>
        </div>
        <Link
          to="/login"
          className="px-5 py-2 bg-sky-500 text-white rounded-lg font-semibold hover:bg-sky-600 shadow-sm transition"
        >
          Login
        </Link>
      </nav>

      <section id="home" className="max-w-6xl mx-auto px-6 py-20 text-center">
        <span className="px-4 py-1.5 bg-sky-50 text-sky-600 border border-sky-200 rounded-full text-sm font-semibold">
          Smart Cold Storage Network
        </span>
        <h1 className="mt-6 text-5xl font-extrabold text-slate-900 leading-tight">
          Reduce Post-Harvest Losses with{' '}
          <span className="text-sky-500">Verified Cold Storage</span>
        </h1>
        <p className="mt-5 text-lg text-slate-600 max-w-2xl mx-auto">
          PreservEase connects farmers, middlemen, and businesses directly with verified cold storage facilities. Compare real-time crop rates per KG per day and book transparently.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-8 py-4 bg-sky-500 text-white text-lg font-semibold rounded-xl shadow-lg shadow-sky-200 hover:bg-sky-600 transition"
          >
            Get Started <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <section id="about" className="bg-sky-50/70 py-16 px-6 border-y border-sky-100">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-100">
            <Sprout className="w-10 h-10 text-sky-500 mb-4" />
            <h3 className="text-xl font-bold text-slate-900 mb-2">Crop-Specific Temperatures</h3>
            <p className="text-slate-600">
              Find storage facilities calibrated specifically for crops, flowers, spices, and pulses.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-100">
            <ShieldCheck className="w-10 h-10 text-sky-500 mb-4" />
            <h3 className="text-xl font-bold text-slate-900 mb-2">100% Admin Verified</h3>
            <p className="text-slate-600">
              Every cold storage organization and crop booking request undergoes admin verification to prevent fraud.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-sky-100">
            <Snowflake className="w-10 h-10 text-sky-500 mb-4" />
            <h3 className="text-xl font-bold text-slate-900 mb-2">Transparent Daily Pricing</h3>
            <p className="text-slate-600">
              Calculate exact storage rent instantly based on produce quantity, daily rate per KG, and storage duration.
            </p>
          </div>
        </div>
      </section>

      <footer id="contact" className="bg-sky-900 text-sky-100 py-8 text-center">
        <p className="font-semibold text-lg text-white">PreservEase Support</p>
        <p className="text-sm mt-1">Email: support@preservease.com | Helpline: +91 98765 43210</p>
      </footer>
    </div>
  );
}