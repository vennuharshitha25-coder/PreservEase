import { Link } from 'react-router-dom';
import { Snowflake, ShieldCheck, Sprout, ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-gray-800">
      <nav className="flex items-center justify-between px-8 py-4 border-b border-green-100 bg-white sticky top-0 z-10">
        <div className="flex items-center gap-2 text-2xl font-bold text-green-700">
          <Snowflake className="w-7 h-7 text-green-600" />
          <span>PreservEase</span>
        </div>
        <div className="flex gap-8 font-medium text-gray-600">
          <a href="#home" className="hover:text-green-700">Home</a>
          <a href="#about" className="hover:text-green-700">About Us</a>
          <a href="#contact" className="hover:text-green-700">Contact Us</a>
        </div>
        <Link to="/login" className="px-5 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700">
          Login
        </Link>
      </nav>

      <section id="home" className="max-w-6xl mx-auto px-6 py-20 text-center">
        <span className="px-4 py-1.5 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
          Smart Cold Storage Network
        </span>
        <h1 className="mt-6 text-5xl font-extrabold text-gray-900 leading-tight">
          Reduce Post-Harvest Losses with <span className="text-green-600">Verified Cold Storage</span>
        </h1>
        <p className="mt-5 text-lg text-gray-600 max-w-2xl mx-auto">
          PreservEase connects farmers, middlemen, and businesses directly with verified cold storage facilities. Compare real-time crop rates per KG per day and book transparently.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link to="/login" className="inline-flex items-center gap-2 px-8 py-4 bg-green-600 text-white text-lg font-semibold rounded-xl shadow-lg hover:bg-green-700 transition">
            Get Started <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <section id="about" className="bg-green-50 py-16 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-green-100">
            <Sprout className="w-10 h-10 text-green-600 mb-4" />
            <h3 className="text-xl font-bold mb-2">Crop-Specific Temperatures</h3>
            <p className="text-gray-600">Find storage facilities calibrated specifically for Tomato, Mango, Potato, Onion, and more.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-green-100">
            <ShieldCheck className="w-10 h-10 text-green-600 mb-4" />
            <h3 className="text-xl font-bold mb-2">100% Admin Verified</h3>
            <p className="text-gray-600">Every cold storage organization and crop booking request undergoes admin verification to prevent fraud.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-green-100">
            <Snowflake className="w-10 h-10 text-green-600 mb-4" />
            <h3 className="text-xl font-bold mb-2">Transparent Daily Pricing</h3>
            <p className="text-gray-600">Calculate exact storage rent instantly based on crop quantity, daily rate per KG, and storage duration.</p>
          </div>
        </div>
      </section>

      <footer id="contact" className="bg-green-900 text-green-100 py-8 text-center">
        <p className="font-semibold text-lg">PreservEase Support</p>
        <p className="text-sm mt-1">Email: support@preservease.com | Helpline: +91 98765 43210</p>
      </footer>
    </div>
  );
}