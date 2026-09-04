import React from 'react';
import { EVENT_TRACKS } from '../services/eventService';

export default function AnalyticsView({ stats }) {
  if (!stats) return null;

  return (
    <div className="space-y-8">
      {/* Top Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Track Capacities & Breakdown */}
        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Track Registrations
            </h4>
            <span className="text-xs text-slate-400 font-mono">Count</span>
          </div>

          <div className="space-y-3 text-xs">
            {EVENT_TRACKS.map((t) => {
              const count = stats.trackCounts[t.title] || 0;
              const percent = Math.min(100, Math.round((count / (t.totalSeats || 100)) * 100));

              return (
                <div key={t.id} className="space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span className="truncate max-w-[180px]">{t.title}</span>
                    <span className="font-mono font-bold text-white">{count}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(8, percent)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Department Representation */}
        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Department Diversity
            </h4>
            <span className="text-xs text-slate-400 font-mono">Registrations</span>
          </div>

          <div className="space-y-3 text-xs">
            {Object.entries(stats.deptCounts).slice(0, 5).map(([dept, count], idx) => {
              const pct = Math.round((count / (stats.total || 1)) * 100);
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span className="truncate max-w-[180px]">{dept.split('(')[0]}</span>
                    <span className="font-mono font-bold text-cyan-400">{count} ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                      style={{ width: `${Math.max(10, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Year of Study Distribution */}
        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Academic Cohort
            </h4>
            <span className="text-xs text-slate-400 font-mono">Enrolled</span>
          </div>

          <div className="space-y-3 text-xs">
            {Object.entries(stats.yearCounts).map(([year, count], idx) => {
              const pct = Math.round((count / (stats.total || 1)) * 100);
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>{year.split('(')[0]}</span>
                    <span className="font-mono font-bold text-emerald-400">{count}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                      style={{ width: `${Math.max(10, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
