import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, SearchCheck, HelpCircle } from 'lucide-react';
import PrimaryButton from './PrimaryButton';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => location.pathname === path && !location.hash;
  const isFaqActive = location.hash === '#faq';

  const handleFaqClick = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (location.pathname === '/') {
      const el = document.getElementById('faq');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        window.history.pushState(null, '', '/#faq');
        return;
      }
    }
    navigate('/#faq');
  };

  return (
    <header className="fixed top-0 w-full z-[100] bg-black/50 backdrop-blur-md border-b border-white/10 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-full overflow-hidden border border-zinc-700/80 p-0.5 bg-zinc-900 shrink-0">
              <img 
                src="/logo.jpeg" 
                alt="Pixelit Logo" 
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-white font-sans">PIXELIT</span>
              <span className="px-1.5 py-0.5 text-[10px] font-mono font-medium rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                2026
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6 mr-4">
            <Link
              to="/"
              className={`relative py-1 text-sm font-medium transition-colors duration-300 group ${
                isActive('/') 
                  ? 'text-white' 
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Overview
              <span className={`absolute left-0 bottom-0 w-full h-[2px] bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-300 ${isActive('/') ? 'opacity-100 shadow-[0_0_8px_rgba(99,102,241,0.6)]' : 'opacity-0 group-hover:opacity-100 group-hover:shadow-[0_0_8px_rgba(99,102,241,0.6)]'}`}></span>
            </Link>
            
            <Link
              to="/register"
              className={`relative py-1 text-sm font-medium transition-colors duration-300 group ${
                isActive('/register') 
                  ? 'text-white' 
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Registration
              <span className={`absolute left-0 bottom-0 w-full h-[2px] bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-300 ${isActive('/register') ? 'opacity-100 shadow-[0_0_8px_rgba(99,102,241,0.6)]' : 'opacity-0 group-hover:opacity-100 group-hover:shadow-[0_0_8px_rgba(99,102,241,0.6)]'}`}></span>
            </Link>
            
            <a
              href="/#faq"
              onClick={handleFaqClick}
              className={`relative flex items-center gap-1.5 py-1 text-sm font-medium transition-colors duration-300 group ${
                isFaqActive 
                  ? 'text-white' 
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>FAQ & Queries</span>
              <span className={`absolute left-0 bottom-0 w-full h-[2px] bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-300 ${isFaqActive ? 'opacity-100 shadow-[0_0_8px_rgba(99,102,241,0.6)]' : 'opacity-0 group-hover:opacity-100 group-hover:shadow-[0_0_8px_rgba(99,102,241,0.6)]'}`}></span>
            </a>
            
            <Link
              to="/verify-status"
              className={`relative flex items-center gap-1.5 py-1 text-sm font-medium transition-colors duration-300 group ${
                isActive('/verify-status')
                  ? 'text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <SearchCheck className="w-3.5 h-3.5" />
              <span>Verify Status</span>
              <span className={`absolute left-0 bottom-0 w-full h-[2px] bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-300 ${isActive('/verify-status') ? 'opacity-100 shadow-[0_0_8px_rgba(99,102,241,0.6)]' : 'opacity-0 group-hover:opacity-100 group-hover:shadow-[0_0_8px_rgba(99,102,241,0.6)]'}`}></span>
            </Link>
          </nav>

          {/* Right Action CTA */}
          <div className="hidden md:flex items-center gap-3">
            <PrimaryButton onClick={() => navigate('/register')}>
              <span>Register Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </PrimaryButton>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-3">
            <PrimaryButton onClick={() => navigate('/register')} className="!p-[1px]">
              <span className="relative flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-xl bg-zinc-950/90 group-hover:bg-zinc-900/90 transition-colors w-full h-full text-white font-semibold text-xs">
                Register
              </span>
            </PrimaryButton>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-white/10 bg-black/50 backdrop-blur-md px-4 pt-2 pb-5 space-y-1">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="min-h-[44px] flex items-center px-3 py-2 rounded-lg text-xs font-medium text-gray-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            Overview
          </Link>
          <Link
            to="/register"
            onClick={() => setMobileMenuOpen(false)}
            className="min-h-[44px] flex items-center px-3 py-2 rounded-lg text-xs font-medium text-gray-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            Registration
          </Link>
          <a
            href="/#faq"
            onClick={handleFaqClick}
            className="min-h-[44px] flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-gray-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            <HelpCircle className="w-4 h-4" />
            <span>FAQ & Queries</span>
          </a>
          <Link
            to="/verify-status"
            onClick={() => setMobileMenuOpen(false)}
            className="min-h-[44px] flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-gray-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            <SearchCheck className="w-4 h-4" />
            <span>Verify Status</span>
          </Link>
        </div>
      )}
    </header>
  );
}
