import React from 'react';
import {
  GraduationCap,
  LayoutDashboard,
  School,
  Users,
  Briefcase,
  Sliders,
  FolderTree,
  CalendarDays,
  FileSpreadsheet,
  BadgeDollarSign,
  Mail,
  Volume2,
  Megaphone,
  UserCheck,
  Award,
  Settings,
  ShieldCheck,
  ChevronRight,
  Sparkles
} from 'lucide-react';

interface SidebarProps {
  currentModule: string;
  setCurrentModule: (mod: string) => void;
  userRole: 'Admin' | 'Teacher' | 'Parent' | 'Student';
  isBlocked?: boolean;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  roles: ('Admin' | 'Teacher' | 'Parent' | 'Student')[];
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

export default function Sidebar({ currentModule, setCurrentModule, userRole, isBlocked = false }: SidebarProps) {
  
  // Navigation structure grouping
  const navGroups: NavGroup[] = [
    {
      title: 'OVERVIEW',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Teacher', 'Parent', 'Student'] },
        { id: 'profile', label: 'School Profile', icon: School, roles: ['Admin', 'Teacher', 'Parent', 'Student'] }
      ]
    },
    {
      title: 'PEOPLE',
      items: [
        { id: 'students', label: 'Students', icon: Users, roles: ['Admin', 'Teacher'] },
        { id: 'teachers', label: 'Teachers', icon: Briefcase, roles: ['Admin'] },
        { id: 'administrators', label: 'Administrators', icon: ShieldCheck, roles: ['Admin'] }
      ]
    },
    {
      title: 'ACADEMICS',
      items: [
        { id: 'classes', label: 'Grades & Classes', icon: FolderTree, roles: ['Admin', 'Teacher', 'Parent', 'Student'] },
        { id: 'timetable', label: 'Timetable', icon: CalendarDays, roles: ['Admin', 'Teacher', 'Student', 'Parent'] },
        { id: 'attendance', label: 'Attendance', icon: UserCheck, roles: ['Admin', 'Teacher', 'Student', 'Parent'] },
        { id: 'exams', label: 'Exams & Results', icon: Award, roles: ['Admin', 'Teacher', 'Student', 'Parent'] }
      ]
    },
    {
      title: 'FINANCE',
      items: [
        { id: 'finance', label: 'Fee Management', icon: BadgeDollarSign, roles: ['Admin', 'Parent'] }
      ]
    },
    {
      title: 'COMMUNICATION',
      items: [
        { id: 'parent-portal', label: 'Parent Portal', icon: Users, roles: ['Parent'] },
        { id: 'messaging', label: 'Secure Email', icon: Mail, roles: ['Admin', 'Teacher', 'Parent'] },
        { id: 'announcements', label: 'Announcements', icon: Megaphone, roles: ['Admin', 'Teacher', 'Student', 'Parent'] },
        { id: 'transcription', label: 'Audio Transcription', icon: Volume2, roles: ['Admin', 'Teacher'] }
      ]
    },
    {
      title: 'SYSTEM',
      items: [
        { id: 'calendar', label: 'Calendar & Events', icon: CalendarDays, roles: ['Admin', 'Teacher', 'Student', 'Parent'] },
        { id: 'reports', label: 'Reports & Analytics', icon: FileSpreadsheet, roles: ['Admin'] },
        { id: 'subscription', label: 'Subscription & Billing', icon: Sparkles, roles: ['Admin', 'Teacher', 'Student', 'Parent'] },
        { id: 'settings', label: 'Maintenance / Settings', icon: Settings, roles: ['Admin'] }
      ]
    }
  ];

  return (
    <aside 
      className="w-60 bg-navy-900 border-r border-navy-600 flex flex-col h-screen fixed top-0 left-0 z-20 no-print"
      id="app-sidebar"
    >
      {/* Branding Header */}
      <div className="p-5 flex items-center gap-3 border-b border-navy-600/80">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-gold-400 to-gold-500 text-navy-950 shadow-md shadow-gold-400/10">
          <GraduationCap className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-serif text-lg font-bold text-white tracking-wide flex items-center gap-1">
            EduSphere
            <span className="text-gold-400"><Sparkles className="h-3 w-3" /></span>
          </h1>
          <p className="text-[10px] text-slate-400 font-mono tracking-tight uppercase">Academics Core</p>
        </div>
      </div>

      {/* User Information Summary in Sidebar */}
      <div className="p-4 mx-3 my-3 bg-navy-800/60 rounded-xl border border-navy-600/40 flex items-center gap-3">
        <div className="h-9 w-9 rounded-full bg-navy-700 border border-gold-400/40 overflow-hidden flex items-center justify-center font-bold text-xs text-gold-400 uppercase">
          {userRole[0] + userRole[1]}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-white truncate">Demonstration User</p>
          <span className="text-[10px] text-gold-400 font-medium px-1.5 py-0.5 bg-gold-400/10 rounded border border-gold-400/20 inline-block mt-0.5">
            {userRole} Mode
          </span>
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-5">
        {navGroups.map((group) => {
          // Filter out items that are not relevant for the user role
          const visibleItems = group.items.filter(item => item.roles.includes(userRole));
          
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.title} className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 font-mono tracking-wider block px-3 uppercase">
                {group.title}
              </span>
              <ul className="space-y-0.5">
                {visibleItems.map((item) => {
                  const IconComponent = item.icon;
                  const isActive = currentModule === item.id;
                  const isDisabled = isBlocked && item.id !== 'subscription';

                  return (
                    <li key={item.id}>
                      <button
                        onClick={() => !isDisabled && setCurrentModule(item.id)}
                        disabled={isDisabled}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all ${
                          isDisabled
                            ? 'text-slate-600 cursor-not-allowed opacity-50'
                            : isActive
                              ? 'bg-gradient-to-r from-navy-800 to-navy-700 border-l-4 border-gold-400 text-white shadow-sm cursor-pointer'
                              : 'text-slate-400 hover:bg-navy-800/40 hover:text-white cursor-pointer'
                        }`}
                        title={isDisabled ? 'License Required: Trial Expired' : undefined}
                      >
                        <div className="flex items-center gap-2.5">
                          <IconComponent 
                            className={`h-4.5 w-4.5 transition-colors ${
                              isDisabled
                                ? 'text-slate-600'
                                : isActive 
                                  ? 'text-gold-400' 
                                  : 'text-slate-400 group-hover:text-white'
                            }`} 
                          />
                          <span className={isDisabled ? 'line-through decoration-slate-700/80' : ''}>{item.label}</span>
                        </div>
                        {isDisabled ? (
                          <span className="text-[10px] text-rose-500 font-mono">🔒</span>
                        ) : isActive ? (
                          <ChevronRight className="h-3.5 w-3.5 text-gold-400" />
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Sidebar Footer details */}
      <div className="p-4 border-t border-navy-600/80 text-center">
        <p className="text-[10px] text-slate-400 font-mono">EduSphere Academic Portal</p>
        <p className="text-[9px] text-slate-400/60 font-mono mt-0.5">Build version 2026.7.9</p>
      </div>
    </aside>
  );
}
