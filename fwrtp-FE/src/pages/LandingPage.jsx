import { useState } from "react";
import {
  TrendingUp,
  Users,
  ShoppingCart,
  Menu,
  X,
  ArrowRight,
  Leaf,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import FAQChatWidget from "../components/Chatbot";

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-green-50/30">

      <header className="bg-green-100/80 border-green-100 backdrop-blur-md border-b sticky top-0 z-50">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="bg-linear-to-br from-green-600 to-lime-600 p-2 rounded-lg">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-bold bg-linear-to-r from-green-700 to-lime-600 bg-clip-text text-transparent">
                Agroconnect
              </span>
            </div>

            <div className="hidden md:flex items-center space-x-8">
              <a
                href="#home"
                className="text-gray-600 hover:text-green-700 transition-colors font-medium"
              >
                Home
              </a>
              <a
                href="#features"
                className="text-gray-600 hover:text-green-700 transition-colors font-medium"
              >
                Features
              </a>
              <a
                href="#about"
                className="text-gray-600 hover:text-green-700 transition-colors font-medium"
              >
                About
              </a>
              <button
                onClick={() => navigate("/auth/login")}
                className="text-gray-700 cursor-pointer hover:text-green-700 transition-colors font-semibold"
              >
                Login
              </button>
              <button
                onClick={() => navigate("/auth/signup")}
                className="bg-linear-to-r from-green-600 to-lime-600 cursor-pointer text-white px-6 py-2.5 rounded-lg hover:shadow-lg hover:scale-105 transition-all font-semibold"
              >
                Get Started
              </button>
            </div>

            <button
              className="md:hidden text-gray-700 hover:text-green-700 transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden py-4 space-y-3 border-t border-gray-100">
              <a
                href="#home"
                className="block text-gray-700 hover:text-green-700 py-2"
              >
                Home
              </a>
              <a
                href="#features"
                className="block text-gray-700 hover:text-green-700 py-2"
              >
                Features
              </a>
              <a
                href="#about"
                className="block text-gray-700 hover:text-green-700 py-2"
              >
                About
              </a>
              <button
                onClick={() => navigate("/auth/login")}
                className="w-full border-2 border-green-600 cursor-pointer text-green-700 px-6 py-2.5 rounded-lg hover:bg-green-50 transition-all font-semibold"
              >
                Login
              </button>
              <button
                onClick={() => navigate("/auth/signup")}
                className="w-full bg-linear-to-r from-green-600 to-lime-600 cursor-pointer text-white px-6 py-2.5 rounded-lg hover:shadow-lg transition-all font-semibold"
              >
                Get Started
              </button>
            </div>
          )}
        </nav>
      </header>
          
      <section id="home" className="relative overflow-hidden pt-20 pb-32">
        <div className="absolute inset-0">
          <img
            src="https://i.ibb.co/1YLPC2Kp/dan-meyers-IQVFVH0ajag-unsplash.jpg"
            alt="Grass field background"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-br from-black/10 via-black/30 to-green-900/60"></div>
        </div>

        <div className="max-w-5xl  mx-auto px-4 sm:px-6 lg:px-8 relative z-10 ">
          <div className="flex flex-col justify-center items-center ">
            <h1 className="text-5xl md:text-7xl text-center font-bold text-white mb-6 leading-tight">
              Connect Farmers with
              <br />
              <span className="relative inline-block bg-linear-to-r from-green-600 via-lime-600 to-green-600 bg-clip-text text-transparent mt-2">
                {" "}
                Retailers
                <svg
                  className="absolute -bottom-2 left-0 w-full"
                  height="12"
                  viewBox="0 0 300 12"
                  fill="none"
                >
                  <path
                    d="M2 10C80 3 220 3 298 10"
                    stroke="#65a30d"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <div className="text-xl md:text-2xl text-white text-center mb-10 leading-relaxed lg:max-w-xl">
              A modern platform bridging the gap between fresh produce farmers
              and retailers.
              <span className="block text-center mt-3 font-semibold bg-linear-to-r from-green-600 via-lime-600 to-green-600 bg-clip-text text-transparent  ">
                Trade directly. Grow together. Earn more.
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <button
                onClick={() => navigate("/auth/signup")}
                className="group bg-linear-to-r from-green-600 to-lime-600 text-white cursor-pointer px-8 py-4 rounded-xl hover:shadow-xl transition-all transform hover:scale-102 font-semibold text-lg flex items-center gap-2 justify-center"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => navigate("/auth/login")}
                className="border border-white/20 cursor-pointer text-white
             backdrop-blur-sm bg-white/10
             px-8 py-4 rounded-xl 
             hover:bg-white/20 hover:text-green-50
             transition-all font-semibold text-lg"
              >
                Login to Account
              </button>
            </div>
          </div>
        </div>
      </section>

      <section
        id="features"
        className="py-24 bg-linear-to-b 
             from-green-50 
             via-green-100/60 
             to-green-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-block bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
              Features
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Why Choose Agroconnect?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Everything you need to trade agricultural products efficiently
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="group relative bg-linear-to-br from-white to-green-50/50 p-8 rounded-2xl border border-gray-200 hover:border-green-300 hover:shadow-2xl transition-all duration-300">
              <div className="absolute top-0 right-0 w-32 h-32 bg-linear-to-br from-green-200/20 to-lime-200/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative">
                <div className="bg-linear-to-br from-green-600 to-lime-600 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <TrendingUp className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  Direct Trading
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Connect directly with buyers and sellers, eliminating
                  middlemen and maximizing your profits with transparent
                  pricing.
                </p>
              </div>
            </div>

            <div className="group relative bg-linear-to-br from-white to-lime-50/50 p-8 rounded-2xl border border-gray-200 hover:border-lime-300 hover:shadow-2xl transition-all duration-300">
              <div className="absolute top-0 right-0 w-32 h-32 bg-linaer-to-br from-lime-200/20 to-green-200/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative">
                <div className="bg-linear-to-br from-lime-600 to-green-600 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Users className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  Trusted Community
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Join a verified network of farmers and retailers committed to
                  quality produce and fair trade practices.
                </p>
              </div>
            </div>

            <div className="group relative bg-linear-to-br from-white to-green-50/50 p-8 rounded-2xl border border-gray-200 hover:border-green-300 hover:shadow-2xl transition-all duration-300">
              <div className="absolute top-0 right-0 w-32 h-32 bg-linear-to-br from-green-200/20 to-lime-200/20 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
              <div className="relative">
                <div className="bg-linear-to-br from-green-600 to-lime-600 w-14 h-14 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <ShoppingCart className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">
                  Easy Management
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Simple, powerful tools to list produce, manage orders, and
                  track all transactions in one centralized platform.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="about"
        className="relative py-24 bg-linear-to-b 
             from-green-200 
             via-green-600 
             to-green-800 overflow-hidden"
      >
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-96 h-96 bg-lime-300 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-green-400 rounded-full blur-3xl"></div>
        </div>

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            About Agroconnect
          </h2>
          <p className="text-lg md:text-xl text-white/85 mb-6 leading-relaxed">
            Agroconnect is revolutionizing the agricultural supply chain by
            providing a transparent, efficient platform for farmers to sell
            their produce directly to retailers.
          </p>
          <p className="text-lg md:text-xl text-white/95 leading-relaxed">
            Our mission is to empower farmers with better prices and give
            retailers access to fresh, quality produce while building a
            sustainable agricultural ecosystem for future generations.
          </p>

          <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate("/auth/signup")}
              className="bg-white text-green-700 cursor-pointer px-8 py-4 rounded-xl hover:bg-green-50 transition-all transform hover:scale-105 font-semibold text-lg shadow-xl"
            >
              Join Agroconnect Today
            </button>
          </div>
        </div>
      </section>
      <FAQChatWidget role="admin"/>
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="bg-linear-to-br from-green-600 to-lime-600 p-2 rounded-lg">
                  <Leaf className="w-5 h-5 text-white" />
                </div>
                <span className="text-2xl font-bold">Agroconnect</span>
              </div>
              <p className="text-gray-400 leading-relaxed max-w-md">
                Connecting farmers and retailers for a better agricultural
                future. Building sustainable relationships one trade at a time.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-4">Quick Links</h3>
              <ul className="space-y-3">
                <li>
                  <a
                    href="#home"
                    className="text-gray-400 hover:text-green-500 transition-colors"
                  >
                    Home
                  </a>
                </li>
                <li>
                  <a
                    href="#features"
                    className="text-gray-400 hover:text-green-500 transition-colors"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#about"
                    className="text-gray-400 hover:text-green-500 transition-colors"
                  >
                    About
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-4">Contact Us</h3>
              <ul className="space-y-3 text-gray-400">
                <li className="hover:text-green-500 transition-colors cursor-pointer">
                  india@Agroconnect.com
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">
              © 2025 Agroconnect. All rights reserved.
            </p>
            
          </div>
        </div>
      </footer>
      
    </div>
  );
}
