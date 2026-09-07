import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone } from 'lucide-react';
import { EVENT_DETAILS } from '../services/eventService';

export default function Footer() {
  return (
    <footer className="w-full border-t border-zinc-800/80 bg-transparent text-zinc-400 text-xs mt-auto print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
          {/* Brand Col */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full overflow-hidden border border-white/10 p-0.5 bg-white/5 shrink-0 shadow-sm backdrop-blur-md">
                <img src="/logo.jpeg" alt="Pixelit Logo" className="w-full h-full object-cover rounded-full" />
              </div>
              <span className="text-sm font-bold font-sans text-white tracking-tight">PIXELIT</span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              A community where technology, creativity, and innovation come together.
            </p>
          </div>

          {/* Helpdesk & Support */}
          <div className="md:ml-auto">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-200 mb-3">HELPDESK</h4>
            <ul className="space-y-3 text-xs">
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <a href={`mailto:${EVENT_DETAILS.contactEmail}`} className="hover:text-white text-xs font-mono">
                  {EVENT_DETAILS.contactEmail}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <a href={`tel:${EVENT_DETAILS.contactPhone.replace(/\s+/g, '')}`} className="hover:text-white font-mono text-xs">
                  {EVENT_DETAILS.contactPhone}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© Pixelit Conclave • {EVENT_DETAILS.institution}. All rights reserved.</p>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="hover:text-zinc-400 transition-colors cursor-pointer">Code of Conduct</span>
            <span>•</span>
            <span className="hover:text-zinc-400 transition-colors cursor-pointer">Privacy Policy</span>
            <span>•</span>
            <span className="hover:text-zinc-400 transition-colors cursor-pointer">Refund Guidelines</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
