import React, { useState } from 'react';
import { 
  Sparkles, ArrowRight, UserPlus, Receipt, UserCheck, Award, 
  CalendarDays, Activity, Plus, Trash2, Edit2, Lock, Check, X, 
  BookOpen, Users, Clipboard, AlertCircle, RefreshCw, Calendar, FileSpreadsheet
} from 'lucide-react';
import { Event, AuditLog, CustomSection } from '../types';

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
  userRole: 'Admin' | 'Teacher' | 'Parent' | 'Student';
  isSubscribed: boolean;
  customSections: CustomSection[];
  onAddCustomSection: (section: Omit<CustomSection, 'id' | 'createdAt'>) => void;
  onEditCustomSection: (section: CustomSection) => void;
  onDeleteCustomSection: (id: string) => void;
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
  openGradebookDrawer,
  userRole,
  isSubscribed,
  customSections,
  onAddCustomSection,
  onEditCustomSection,
  onDeleteCustomSection
}: DashboardOverviewProps) {
  
  // Custom section editor states
  const [isEditing, setIsEditing] = useState(false);
  const [editingSection, setEditingSection] = useState<CustomSection | null>(null);
  
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState('General');

  // Subscription upgrade alert modal
  const [showPremiumModal, setShowPremiumModal] = useState(false);

  // Map userRole to viewId for custom sections
  const roleToViewIdMap: Record<typeof userRole, CustomSection['viewId']> = {
    Admin: 'admin-view',
    Teacher: 'teacher-view',
    Parent: 'parent-view',
    Student: 'student-view'
  };

  const currentViewId = roleToViewIdMap[userRole];
  const activeCustomSections = customSections.filter(cs => cs.viewId === currentViewId);

  const handleActionClick = (allowedAction: () => void) => {
    if (isSubscribed) {
      allowedAction();
    } else {
      setShowPremiumModal(true);
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    onAddCustomSection({
      viewId: currentViewId,
      title: newTitle.trim(),
      content: newContent.trim(),
      category: newCategory
    });
    setNewTitle('');
    setNewContent('');
    setIsAdding(false);
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSection || !editingSection.title.trim() || !editingSection.content.trim()) return;
    onEditCustomSection(editingSection);
    setEditingSection(null);
    setIsEditing(false);
  };

  return (
    <div className="space-y-6" id="dashboard-overview-container">
      
      {/* 1. HERO BANNER */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-navy-800 to-navy-700 border border-navy-600 p-6 md:p-8">
        <div className="absolute top-0 right-0 h-full w-1/3 opacity-10 bg-[radial-gradient(#F4C24C_1.5px,transparent_1.5px)] [background-size:16px_16px]"></div>
        
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold-400/10 border border-gold-400/30 text-gold-400 text-xs font-semibold">
            <Sparkles className="h-3 w-3 animate-pulse" />
            {userRole.toUpperCase()} PORTAL • Academic Year {academicYear}
          </span>

          <h1 className="font-serif text-3xl md:text-4xl font-bold text-white leading-tight">
            Welcome to <span className="text-gold-400">{schoolName}</span>
          </h1>

          <p className="text-slate-300 text-sm leading-relaxed">
            {userRole === 'Admin' && "Manage your school community's administration with powerful, lightning-fast tools. Easily organize grades, check rosters, schedule classes, issue invoices, and communicate with parents - all in one unified cockpit."}
            {userRole === 'Teacher' && "Access your class directories, mark attendance registers, submit examination scores, and manage standard curriculum guidelines for your students."}
            {userRole === 'Parent' && "Track your child's learning journey, review dynamic gradebooks, monitor class timetable slots, pay overdue fee invoices, and exchange secure messaging letters with administrators."}
            {userRole === 'Student' && "Stay on top of your daily timetable assignments, monitor attendance levels, view grades, and check newly awarded honor badges."}
          </p>

          {/* Quick Actions Buttons Row (Customized by Role) */}
          <div className="pt-2 flex flex-wrap gap-3">
            {userRole === 'Admin' && (
              <>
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
                  onClick={() => setCurrentModule('reports')}
                  className="px-4 py-2 bg-navy-900 text-white hover:bg-navy-950 rounded-xl font-semibold text-xs transition border border-navy-600 flex items-center gap-1.5 cursor-pointer"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-rose-400" />
                  View Reports
                </button>
              </>
            )}

            {userRole === 'Teacher' && (
              <>
                <button
                  onClick={() => setCurrentModule('attendance')}
                  className="px-4 py-2 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-400/10"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  Mark Attendance
                </button>
                <button
                  onClick={() => setCurrentModule('exams')}
                  className="px-4 py-2 bg-navy-900 text-white hover:bg-navy-950 rounded-xl font-semibold text-xs transition border border-navy-600 flex items-center gap-1.5 cursor-pointer"
                >
                  <Award className="h-3.5 w-3.5 text-gold-400" />
                  Post Grades
                </button>
                <button
                  onClick={() => setCurrentModule('transcription')}
                  className="px-4 py-2 bg-navy-900 text-white hover:bg-navy-950 rounded-xl font-semibold text-xs transition border border-navy-600 flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  AI Voice Notes
                </button>
              </>
            )}

            {userRole === 'Parent' && (
              <>
                <button
                  onClick={() => setCurrentModule('finance')}
                  className="px-4 py-2 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-400/10"
                >
                  <Receipt className="h-3.5 w-3.5" />
                  Pay Tuition Fees
                </button>
                <button
                  onClick={() => setCurrentModule('messaging')}
                  className="px-4 py-2 bg-navy-900 text-white hover:bg-navy-950 rounded-xl font-semibold text-xs transition border border-navy-600 flex items-center gap-1.5 cursor-pointer"
                >
                  <Users className="h-3.5 w-3.5 text-gold-400" />
                  Message Administration
                </button>
                <button
                  onClick={() => setCurrentModule('parent-portal')}
                  className="px-4 py-2 bg-navy-900 text-white hover:bg-navy-950 rounded-xl font-semibold text-xs transition border border-navy-600 flex items-center gap-1.5 cursor-pointer"
                >
                  <Award className="h-3.5 w-3.5 text-emerald-400" />
                  View Progress Report
                </button>
              </>
            )}

            {userRole === 'Student' && (
              <>
                <button
                  onClick={() => setCurrentModule('timetable')}
                  className="px-4 py-2 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl font-semibold text-xs transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-400/10"
                >
                  <CalendarDays className="h-3.5 w-3.5" />
                  View My Timetable
                </button>
                <button
                  onClick={() => setCurrentModule('exams')}
                  className="px-4 py-2 bg-navy-900 text-white hover:bg-navy-950 rounded-xl font-semibold text-xs transition border border-navy-600 flex items-center gap-1.5 cursor-pointer"
                >
                  <Award className="h-3.5 w-3.5 text-gold-400" />
                  View My Report Card
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 2. DYNAMIC WORKSPACE SECTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: Role-specific stats/tables & custom sections */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Default Content Section by Role */}
          {userRole === 'Admin' ? (
            <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 flex flex-col justify-between">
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
          ) : userRole === 'Teacher' ? (
            <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 border-b border-navy-600 pb-3">
                <div className="flex h-7 w-7 items-center justify-center rounded bg-navy-700 text-gold-400">
                  <BookOpen className="h-4 w-4" />
                </div>
                <h3 className="text-base font-serif font-bold text-white">Active Curriculum Slots & Roster Overview</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-navy-950 border border-navy-600/60 rounded-xl">
                  <h4 className="text-xs text-slate-400 uppercase font-bold font-mono tracking-wider">Class Assigned</h4>
                  <p className="text-xl font-bold text-white mt-1">Grade 10 - Science Division</p>
                  <p className="text-xs text-slate-400 mt-2">Subjects: Chemistry AP, Physics AP</p>
                </div>
                <div className="p-4 bg-navy-950 border border-navy-600/60 rounded-xl">
                  <h4 className="text-xs text-slate-400 uppercase font-bold font-mono tracking-wider">Daily Lesson Alignment</h4>
                  <p className="text-xl font-bold text-gold-400 mt-1">In Progress (92%)</p>
                  <p className="text-xs text-slate-400 mt-2">Syllabus compliance verified by principal</p>
                </div>
              </div>
            </div>
          ) : userRole === 'Parent' ? (
            <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 border-b border-navy-600 pb-3">
                <div className="flex h-7 w-7 items-center justify-center rounded bg-navy-700 text-gold-400">
                  <Users className="h-4 w-4" />
                </div>
                <h3 className="text-base font-serif font-bold text-white">Registered Ward Directory</h3>
              </div>

              <div className="p-4 bg-navy-950 border border-navy-600/60 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-navy-800 border border-gold-400 flex items-center justify-center font-bold text-sm text-gold-400">
                    TM
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Tommy Miller</h4>
                    <p className="text-xs text-slate-400">Grade Level: Grade 12 (North Campus)</p>
                  </div>
                </div>
                <span className="text-xs bg-emerald-400/10 text-emerald-400 border border-emerald-400/20 rounded px-2.5 py-1 font-mono">
                  Active Attendance: 98.2%
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 border-b border-navy-600 pb-3">
                <div className="flex h-7 w-7 items-center justify-center rounded bg-navy-700 text-gold-400">
                  <Award className="h-4 w-4" />
                </div>
                <h3 className="text-base font-serif font-bold text-white">My Academic Badges Cabinet</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-navy-950 border border-navy-600/60 rounded-xl flex items-start gap-3">
                  <span className="text-2xl">📅</span>
                  <div>
                    <h4 className="text-xs font-bold text-white">Perfect Attendance</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Maintained attendance rate above 98%.</p>
                  </div>
                </div>
                <div className="p-3 bg-navy-950 border border-navy-600/60 rounded-xl flex items-start gap-3">
                  <span className="text-2xl">🔬</span>
                  <div>
                    <h4 className="text-xs font-bold text-white">Science Champ</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Awarded for Chemistry AP project honor.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CUSTOMIZABLE SECTIONS RAIL (Subscribed users can Add, Edit/Update, Delete) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-navy-600 pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-gold-400 animate-pulse" />
                <h3 className="text-base font-serif font-bold text-white">
                  Custom Workspace Sections ({userRole} View)
                </h3>
              </div>

              <button
                onClick={() => handleActionClick(() => setIsAdding(true))}
                className="px-3 py-1.5 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded-lg text-xs font-bold flex items-center gap-1 transition shadow-md shadow-gold-400/10 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add Section
              </button>
            </div>

            {/* Custom section list container */}
            {activeCustomSections.length === 0 ? (
              <div className="bg-navy-900/40 border border-dashed border-navy-600 rounded-2xl p-8 text-center">
                <p className="text-xs text-slate-400">No custom sections added yet for this role view.</p>
                {isSubscribed && (
                  <button
                    onClick={() => setIsAdding(true)}
                    className="text-xs text-gold-400 hover:underline mt-2 font-semibold cursor-pointer"
                  >
                    Click here to create the first section
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeCustomSections.map((section) => (
                  <div 
                    key={section.id} 
                    className="bg-navy-800 border border-navy-600 hover:border-gold-400/30 rounded-2xl p-5 space-y-3 transition flex flex-col justify-between group relative"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[9px] bg-gold-400/10 text-gold-400 border border-gold-400/20 px-2 py-0.5 rounded font-mono font-bold uppercase">
                          {section.category || 'General'}
                        </span>
                        
                        {/* Custom Section Management buttons */}
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleActionClick(() => {
                              setEditingSection(section);
                              setIsEditing(true);
                            })}
                            className="p-1 text-slate-400 hover:text-gold-400 rounded transition cursor-pointer"
                            title="Edit section"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleActionClick(() => {
                              if (confirm('Are you sure you want to permanently delete this custom section?')) {
                                onDeleteCustomSection(section.id);
                              }
                            })}
                            className="p-1 text-slate-400 hover:text-red-400 rounded transition cursor-pointer"
                            title="Delete section"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <h4 className="font-serif font-bold text-white text-sm mt-2.5">{section.title}</h4>
                      <p className="text-xs text-slate-300 mt-2 whitespace-pre-wrap leading-relaxed">{section.content}</p>
                    </div>
                    
                    <span className="text-[9px] text-slate-500 font-mono mt-4 block">
                      Added on {section.createdAt}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Upcoming Events Rail */}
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
                        event.category === 'Sports' ? 'bg-amber-400 text-gold-950 border border-gold-400/20' :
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

      {/* 3. ADD CUSTOM SECTION DIALOG MODAL */}
      {isAdding && (
        <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleCreateSubmit} className="bg-navy-900 border border-navy-600 rounded-2xl max-w-md w-full p-6 space-y-4 text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b border-navy-600 pb-3">
              <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
                <Plus className="h-5 w-5 text-gold-400" />
                Add Custom Section ({userRole})
              </h3>
              <button 
                type="button" 
                onClick={() => setIsAdding(false)} 
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">Category / Tag</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full bg-navy-950 border border-navy-600 rounded-xl p-3 text-white focus:outline-none focus:border-gold-400 cursor-pointer"
              >
                <option value="General">General</option>
                <option value="Announcements">Announcements</option>
                <option value="Compliance">Compliance</option>
                <option value="Oversight">Oversight</option>
                <option value="Elections">Elections</option>
                <option value="Safety">Safety</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">Section Title *</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Weekly Homework Outline"
                className="w-full bg-navy-950 border border-navy-600 rounded-xl p-3 text-white focus:outline-none focus:border-gold-400"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">Section Content / Details *</label>
              <textarea
                required
                rows={5}
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Type the custom text block layout or agenda notes here..."
                className="w-full bg-navy-950 border border-navy-600 rounded-xl p-3 text-white resize-none focus:outline-none focus:border-gold-400"
              />
            </div>

            <div className="flex gap-2.5 justify-end pt-3 border-t border-navy-600">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 bg-navy-850 hover:bg-navy-800 rounded-xl text-white transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded-xl font-bold transition cursor-pointer"
              >
                Create Section
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. EDIT CUSTOM SECTION DIALOG MODAL */}
      {isEditing && editingSection && (
        <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleUpdateSubmit} className="bg-navy-900 border border-navy-600 rounded-2xl max-w-md w-full p-6 space-y-4 text-xs shadow-2xl">
            <div className="flex items-center justify-between border-b border-navy-600 pb-3">
              <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
                <Edit2 className="h-5 w-5 text-gold-400" />
                Update Custom Section ({userRole})
              </h3>
              <button 
                type="button" 
                onClick={() => setIsEditing(false)} 
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">Category / Tag</label>
              <select
                value={editingSection.category || 'General'}
                onChange={(e) => setEditingSection({ ...editingSection, category: e.target.value })}
                className="w-full bg-navy-950 border border-navy-600 rounded-xl p-3 text-white focus:outline-none focus:border-gold-400 cursor-pointer"
              >
                <option value="General">General</option>
                <option value="Announcements">Announcements</option>
                <option value="Compliance">Compliance</option>
                <option value="Oversight">Oversight</option>
                <option value="Elections">Elections</option>
                <option value="Safety">Safety</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">Section Title *</label>
              <input
                type="text"
                required
                value={editingSection.title}
                onChange={(e) => setEditingSection({ ...editingSection, title: e.target.value })}
                className="w-full bg-navy-950 border border-navy-600 rounded-xl p-3 text-white focus:outline-none focus:border-gold-400"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1.5 font-medium">Section Content / Details *</label>
              <textarea
                required
                rows={5}
                value={editingSection.content}
                onChange={(e) => setEditingSection({ ...editingSection, content: e.target.value })}
                className="w-full bg-navy-950 border border-navy-600 rounded-xl p-3 text-white resize-none focus:outline-none focus:border-gold-400"
              />
            </div>

            <div className="flex gap-2.5 justify-end pt-3 border-t border-navy-600">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 bg-navy-850 hover:bg-navy-800 rounded-xl text-white transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded-xl font-bold transition cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 5. PREMIUM MODAL NOTIFICATION (If user is unsubscribed) */}
      {showPremiumModal && (
        <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-navy-900 border border-navy-600 rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
            <div className="mx-auto h-12 w-12 rounded-full bg-gold-400/10 text-gold-400 flex items-center justify-center border border-gold-400/30">
              <Lock className="h-6 w-6" />
            </div>
            
            <h3 className="font-serif text-lg font-bold text-white">Upgrade to Subscribed Member!</h3>
            
            <p className="text-xs text-slate-300 leading-relaxed">
              Custom workspace editing is a premium feature reserved for subscribed users. Click <strong>SUBSCRIBED (YES)</strong> in the header bar above to instantly enable add, update, and delete access.
            </p>

            <button
              onClick={() => setShowPremiumModal(false)}
              className="w-full py-2.5 bg-gold-400 hover:bg-gold-500 text-navy-950 font-bold text-xs rounded-xl transition cursor-pointer shadow-md shadow-gold-400/10"
            >
              Acknowledge & Back
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
