import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PrimaryButton from './PrimaryButton';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleRegisterClick = () => {
    if (location.pathname === '/') {
      const el = document.getElementById('active-events');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate('/');
    setTimeout(() => {
      const el = document.getElementById('active-events');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const headerClass = "relative w-full z-[100] bg-black/50 backdrop-blur-md border-b border-white/10 transition-all select-none";

  return (
    <header className={headerClass}>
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
            </div>
          </Link>

          {/* Right Action CTA */}
          <div className="flex items-center gap-3">
            <PrimaryButton onClick={handleRegisterClick}>
              <span>Register Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </PrimaryButton>
          </div>
        </div>
      </div>
    </header>
  );
}
