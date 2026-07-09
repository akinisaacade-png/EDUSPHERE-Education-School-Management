import React from 'react';
import { Sparkles, ArrowRight, UserPlus, Receipt, UserCheck, Award, CalendarDays, Activity } from 'lucide-react';
import { Event, AuditLog } from '../types';

interface DashboardOverviewProps {
  schoolName: string;
  academicYear: string;
  recentActivity: AuditLog[];
  upcomingEvents: Event[];
  setCurrentModule: (mod: string) => void;
  openAddStudentDrawer: () => void;
  openRecordPaymentDrawer: () => void;
  openMarkAttendanceDrawer: () => void;
  openGradebookDrawer: () => void;
}

export default function DashboardOverview({
  schoolName,
  academicYear,
  recentActivity,
  upcomingEvents,
  setCurrentModule,
  openAddStudentDrawer,
  openRecordPaymentDrawer,
  openMarkAttendanceDrawer,
  openGradebookDrawer
}: DashboardOverviewProps) {
  
  return (
    <div className="space-y-6" id="dashboard-overview-container">
      {/* 1. Hero banner with subtle gradient background and gold numerals */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-navy-800 to-navy-700 border border-navy-600 p-6 md:p-8">
        <div className="absolute top-0 right-0 h-full w-1/3 opacity-10 bg-[radial-gradient(#F4C24C_1.5px,transparent_1.5px)] [background-size:16px_16px]"></div>
        
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-400/10 border border-gold-400/30 text-gold-400 text-xs font-semibold">
            <Sparkles className="h-3 w-3 animate-pulse" />
            Academic Year {academicYear}
          </span>

          <h1 className="font-serif text-3xl md:text-4xl font-bold text-white leading-tight">
            Welcome to <span className="text-gold-400">{schoolName}</span> Academic Management Portal
          </h1>

          <p className="text-slate-300 text-sm leading-relaxed">
            Manage your school community's administration with powerful, lightning-fast tools. Easily organize grades, check rosters, schedule classes, issue invoices, and communicate with parents - all in one unified cockpit.
          </p>

          {/* Quick Actions Buttons Row */}
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              onClick={openAddStudentDrawer}
              className="px-4 py-2 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-400/10"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Enroll Student
            </button>
            <button
              onClick={openRecordPaymentDrawer}
              className="px-4 py-2 bg-navy-900 text-white hover:bg-navy-950 rounded-xl font-semibold text-xs transition border border-navy-600 flex items-center gap-1.5 cursor-pointer"
            >
              <Receipt className="h-3.5 w-3.5 text-gold-400" />
              Record Payment
            </button>
            <button
              onClick={openMarkAttendanceDrawer}
              className="px-4 py-2 bg-navy-900 text-white hover:bg-navy-950 rounded-xl font-semibold text-xs transition border border-navy-600 flex items-center gap-1.5 cursor-pointer"
            >
              <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
              Register Attendance
            </button>
            <button
              onClick={openGradebookDrawer}
              className="px-4 py-2 bg-navy-900 text-white hover:bg-navy-950 rounded-xl font-semibold text-xs transition border border-navy-600 flex items-center gap-1.5 cursor-pointer"
            >
              <Award className="h-3.5 w-3.5 text-info" />
              Record Results
            </button>
          </div>
        </div>
      </div>

      {/* Grid of details: Activity & Events rail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 2. Recent Activity Logs Panel */}
        <div className="lg:col-span-2 bg-navy-800 border border-navy-600 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-7 w-7 items-center justify-center rounded bg-navy-700 text-gold-400">
                <Activity className="h-4 w-4" />
              </div>
              <h3 className="text-base font-serif font-bold text-white">Recent Admin Activity Logs</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm" id="activity-table">
                <thead>
                  <tr className="border-b border-navy-600 text-slate-400 text-xs font-mono uppercase tracking-wider">
                    <th className="pb-3 font-semibold">User</th>
                    <th className="pb-3 font-semibold">Action</th>
                    <th className="pb-3 font-semibold">Entity / ID</th>
                    <th className="pb-3 font-semibold text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-600/40">
                  {recentActivity.map((log) => (
                    <tr key={log.id} className="hover:bg-navy-850/20 transition-colors">
                      <td className="py-3 font-medium text-slate-200">{log.userName}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          log.action === 'CREATE' ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20' :
                          log.action === 'UPDATE' ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20' :
                          'bg-blue-400/10 text-blue-400 border border-blue-400/20'
                        }`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3 font-mono text-xs text-slate-400">
                        {log.entity} <span className="text-gold-400/80">({log.entityId})</span>
                      </td>
                      <td className="py-3 text-right font-mono text-xs text-slate-400">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-navy-600/40 text-right">
            <button
              onClick={() => setCurrentModule('settings')}
              className="text-xs text-gold-400 hover:text-gold-500 hover:underline inline-flex items-center gap-1.5 cursor-pointer font-semibold"
            >
              View System Audit Logs
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* 3. Upcoming Events Rail Panel */}
        <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 flex flex-col justify-between" id="events-rail">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded bg-navy-700 text-gold-400">
                  <CalendarDays className="h-4 w-4" />
                </div>
                <h3 className="text-base font-serif font-bold text-white">Upcoming Events</h3>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">Live Sync</span>
            </div>

            <div className="space-y-3.5">
              {upcomingEvents.slice(0, 4).map((event) => (
                <div 
                  key={event.id} 
                  className="p-3 bg-navy-900 rounded-xl border border-navy-600/60 hover:border-gold-400/20 transition-all flex items-start gap-3"
                >
                  {/* Calendar style date chip */}
                  <div className="flex flex-col items-center justify-center bg-navy-800 border border-navy-600 rounded-lg p-1.5 w-12 text-center">
                    <span className="text-[9px] text-slate-400 font-mono uppercase tracking-wider font-semibold">
                      {new Date(event.date).toLocaleDateString([], { month: 'short' })}
                    </span>
                    <span className="text-base font-bold font-mono text-gold-400 leading-none mt-0.5">
                      {new Date(event.date).getDate()}
                    </span>
                  </div>

                  <div className="space-y-1 min-w-0 flex-1">
                    <h4 className="text-xs font-semibold text-white truncate">{event.title}</h4>
                    <p className="text-[10px] text-slate-400 truncate">{event.location}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[9px] text-slate-400 font-mono">
                        {event.startTime} - {event.endTime}
                      </span>
                      <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded uppercase ${
                        event.category === 'PTA' ? 'bg-purple-400/10 text-purple-400 border border-purple-400/20' :
                        event.category === 'Exam' ? 'bg-blue-400/10 text-blue-400 border border-blue-400/20' :
                        event.category === 'Sports' ? 'bg-gold-100 text-gold-500 border border-gold-400/20' :
                        'bg-slate-400/10 text-slate-400 border border-slate-400/20'
                      }`}>
                        {event.category}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-navy-600/40 text-right">
            <button
              onClick={() => setCurrentModule('calendar')}
              className="text-xs text-gold-400 hover:text-gold-500 hover:underline inline-flex items-center gap-1.5 cursor-pointer font-semibold"
            >
              Open Interactive Calendar
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
