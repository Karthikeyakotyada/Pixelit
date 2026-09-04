import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Calendar } from 'lucide-react';
import { EVENT_DETAILS } from '../services/eventService';

export default function Footer() {
  return (
    <footer className="w-full border-t border-zinc-800/80 bg-transparent text-zinc-400 text-xs mt-auto print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
          {/* Brand Col */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full overflow-hidden border border-zinc-700 p-0.5 bg-zinc-900 shrink-0">
                <img src="/logo.jpeg" alt="Pixelit Logo" className="w-full h-full object-cover rounded-full" />
              </div>
              <span className="text-sm font-bold font-sans text-white tracking-tight">PIXELIT 2026</span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              National tech, design & innovation conclave uniting student innovators, hackathons, and masterclasses.
            </p>
            <div className="flex items-center gap-1.5 text-xs text-zinc-300 font-mono">
              <Calendar className="w-3.5 h-3.5 text-zinc-400" />
              <span>{EVENT_DETAILS.dates}</span>
            </div>
          </div>

          {/* Contact & Institution Details (Venue strictly permitted here) */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-200 mb-3">Institution & Venue</h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-zinc-400 mt-0.5 shrink-0" />
                <div className="space-y-0.5">
                  <strong className="text-zinc-200 block text-xs">{EVENT_DETAILS.venue}</strong>
                  <span className="text-[11px] text-zinc-400 block leading-tight">
                    {EVENT_DETAILS.institution}
                  </span>
                </div>
              </li>
              <li className="flex items-center gap-2 pt-0.5">
                <Mail className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <a href={`mailto:${EVENT_DETAILS.contactEmail}`} className="hover:text-white text-[11px] font-mono">
                  {EVENT_DETAILS.contactEmail}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <span className="font-mono text-[11px]">{EVENT_DETAILS.contactPhone}</span>
              </li>
            </ul>
          </div>

          {/* Notice */}
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-1.5">
            <span className="text-xs font-semibold text-zinc-200 block">
              Delegate Check-In
            </span>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Passes are verified on campus upon presentation of confirmation receipt or Register Number.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© 2026 Pixelit Conclave • {EVENT_DETAILS.institution}. All rights reserved.</p>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="hover:text-zinc-400 transition-colors cursor-pointer">Code of Conduct</span>
            <span>•</span>
            <span className="hover:text-zinc-400 transition-colors cursor-pointer">Privacy Policy</span>
            <span>•</span>
            <span className="hover:text-zinc-400 transition-colors cursor-pointer">Refund Guidelines</span>
            <span>•</span>
            <Link 
              to="/admin" 
              className="text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
            >
              Organizer Desk
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
