import React, { useState, useEffect } from 'react';
import { Search, Bell, Shield, ChevronDown, Check, VolumeX, Eye, Sparkles, Calendar, Edit2, X } from 'lucide-react';

interface HeaderProps {
  userRole: 'Admin' | 'Teacher' | 'Parent' | 'Student';
  setUserRole: (role: 'Admin' | 'Teacher' | 'Parent' | 'Student') => void;
  onSearch: (query: string) => void;
  isSubscribed?: boolean;
  setIsSubscribed?: (sub: boolean) => void;
  systemDate?: string;
  onUpdateSystemDate?: (date: string) => void;
  trialDaysRemaining?: number;
  isTrialExpired?: boolean;
}

export default function Header({ 
  userRole, 
  setUserRole, 
  onSearch,
  isSubscribed = true,
  setIsSubscribed,
  systemDate,
  onUpdateSystemDate,
  trialDaysRemaining,
  isTrialExpired = false
}: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchVal, setSearchVal] = useState('');
  const [timeStr, setTimeStr] = useState('');

  // System Date Local Fallback & Editing state
  const getTodayDateString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayDate = getTodayDateString();
  const [localSystemDate, setLocalSystemDate] = useState(todayDate);
  const activeSystemDate = systemDate !== undefined ? systemDate : localSystemDate;

  const [isEditingDate, setIsEditingDate] = useState(false);
  const [tempDate, setTempDate] = useState(activeSystemDate);

  // Sync tempDate when activeSystemDate changes
  useEffect(() => {
    setTempDate(activeSystemDate);
  }, [activeSystemDate]);

  const handleSaveDate = () => {
    if (onUpdateSystemDate) {
      onUpdateSystemDate(tempDate);
    } else {
      setLocalSystemDate(tempDate);
    }
    setIsEditingDate(false);
  };

  const handleResetToToday = () => {
    const todayStr = getTodayDateString();
    if (onUpdateSystemDate) {
      onUpdateSystemDate(todayStr);
    } else {
      setLocalSystemDate(todayStr);
    }
    setIsEditingDate(false);
  };

  // Notifications sample alerts
  const [notifications, setNotifications] = useState([
    { id: 1, text: "⚠️ 12 invoices are overdue for Grade 12 students.", type: 'alert', time: "10m ago", unread: true },
    { id: 2, text: "🎓 Dr. Sarah Connor published new Exam Results for Algebra I.", type: 'info', time: "1h ago", unread: true },
    { id: 3, text: "📅 Parent-Teacher Association (PTA) Meeting scheduled for Friday.", type: 'meeting', time: "3h ago", unread: false },
    { id: 4, text: "📝 Attendance Register completed for Grade 6-A by Teacher.", type: 'success', time: "Yesterday", unread: false }
  ]);

  const unreadCount = notifications.filter(n => n.unread).length;

  useEffect(() => {
    // Elegant UTC clock / Local clock updater
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Dynamically inject advance trial expiration warnings
  useEffect(() => {
    if (!isSubscribed && trialDaysRemaining !== undefined) {
      setNotifications(prev => {
        const idToCheck = 999;
        const exists = prev.some(n => n.id === idToCheck);
        
        const text = isTrialExpired 
          ? "🔒 Your 7-Day Free Trial has expired! Access is restricted until a plan is purchased."
          : trialDaysRemaining <= 3 
            ? `🚨 URGENT: Your 7-Day Free Trial expires in ${trialDaysRemaining} days! Subscribe now to avoid locking.`
            : `⏳ Note: You have ${trialDaysRemaining} days remaining in your free trial period.`;
            
        if (exists) {
          // Update existing trial notification text if it has changed
          return prev.map(n => n.id === idToCheck ? { ...n, text } : n);
        }
        
        return [
          { id: idToCheck, text, type: 'alert', time: "Just now", unread: true },
          ...prev
        ];
      });
    } else if (isSubscribed) {
      // Remove trial notification if subscribed
      setNotifications(prev => prev.filter(n => n.id !== 999));
    }
  }, [isSubscribed, trialDaysRemaining, isTrialExpired]);

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchVal);
  };

  return (
    <header 
      className="h-16 bg-navy-900 border-b border-navy-600 px-6 flex items-center justify-between sticky top-0 right-0 z-10 no-print"
      id="app-header"
    >
      {/* Search Input Bar */}
      <form onSubmit={handleSearchSubmit} className="w-96 relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Global search (students, teachers, events...)  (⌘K)"
          value={searchVal}
          onChange={(e) => {
            setSearchVal(e.target.value);
            onSearch(e.target.value);
          }}
          className="w-full bg-navy-950 border border-navy-600 rounded-xl py-2 pl-10 pr-4 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-gold-400 transition"
        />
        <div className="absolute right-3 top-2 px-1.5 py-0.5 bg-navy-800 border border-navy-600 text-[10px] rounded text-slate-400 font-mono pointer-events-none">
          ⌘K
        </div>
      </form>

      {/* Right side items */}
      <div className="flex items-center gap-5">
        {/* Real-time System Date & Time */}
        <div className="hidden md:flex items-center gap-3.5 bg-navy-950/40 px-3 py-1.5 rounded-xl border border-navy-700/50">
          <div className="flex flex-col text-right">
            <span className="text-[9px] text-slate-400 font-mono tracking-wider uppercase">System Time</span>
            <span className="text-xs font-semibold font-mono text-gold-400 tracking-wider">
              {timeStr || "10:05:03"}
            </span>
          </div>
          
          <div className="h-6 w-px bg-navy-600/60"></div>
          
          <div className="flex flex-col text-left">
            <span className="text-[9px] text-slate-400 font-mono tracking-wider uppercase">System Date</span>
            {isEditingDate ? (
              <div className="flex items-center gap-1.5 mt-0.5">
                <input
                  type="date"
                  value={tempDate}
                  onChange={(e) => setTempDate(e.target.value)}
                  className="bg-navy-900 border border-gold-400/60 rounded px-1.5 py-0.5 text-[11px] text-white font-mono focus:outline-none focus:border-gold-400"
                  id="header-date-input"
                />
                <button
                  type="button"
                  onClick={handleSaveDate}
                  className="p-1 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded cursor-pointer transition"
                  title="Save Date"
                >
                  <Check className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingDate(false)}
                  className="p-1 bg-navy-800 hover:bg-navy-700 text-slate-300 rounded cursor-pointer transition"
                  title="Cancel"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 mt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setTempDate(activeSystemDate);
                    setIsEditingDate(true);
                  }}
                  className="text-xs font-semibold font-mono text-white tracking-wider hover:text-gold-400 transition flex items-center gap-1.5 cursor-pointer"
                  title="Click to edit date"
                  id="header-date-btn"
                >
                  {activeSystemDate}
                  <Edit2 className="h-3 w-3 text-slate-400 hover:text-gold-400" />
                </button>
                {activeSystemDate !== todayDate && (
                  <button
                    type="button"
                    onClick={handleResetToToday}
                    className="px-1.5 py-0.5 bg-gold-400/10 hover:bg-gold-400/20 text-gold-400 hover:text-white rounded border border-gold-400/20 text-[9px] font-bold font-mono transition cursor-pointer"
                    title="Reset to current local date"
                    id="header-reset-date-btn"
                  >
                    Today
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Separator */}
        <div className="hidden md:block h-6 w-px bg-navy-600"></div>

        {/* School Selector */}
        <div className="hidden lg:flex items-center gap-1.5">
          <span className="text-xs text-slate-400 font-mono">CAMPUS:</span>
          <div className="relative group">
            <select
              className="bg-navy-950 border border-navy-600 rounded-lg px-3 py-1.5 text-xs text-white font-medium focus:outline-none focus:border-gold-400 cursor-pointer pr-8 appearance-none"
              id="school_selector"
              defaultValue="main"
            >
              <option value="main">🏫 EduSphere Academy (Main)</option>
              <option value="north">🏫 EduSphere North Campus</option>
              <option value="elementary">🏫 EduSphere Elementary</option>
            </select>
            <ChevronDown className="absolute right-2 top-2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Separator */}
        <div className="hidden lg:block h-6 w-px bg-navy-600"></div>

        {/* Role switcher for presentation purposes */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-400 font-mono">ROLE:</span>
          <div className="relative group">
            <select
              value={userRole}
              onChange={(e) => setUserRole(e.target.value as any)}
              className="bg-navy-950 border border-navy-600 rounded-lg px-3 py-1.5 text-xs text-white font-medium focus:outline-none focus:border-gold-400 cursor-pointer pr-8 appearance-none"
              id="role-switcher-select"
            >
              <option value="Admin">🔑 Admin View</option>
              <option value="Teacher">👨‍🏫 Teacher View</option>
              <option value="Parent">👪 Parent View</option>
              <option value="Student">🎓 Student View</option>
            </select>
            <ChevronDown className="absolute right-2 top-2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          </div>
        </div>

        {/* Separator */}
        <div className="hidden sm:block h-6 w-px bg-navy-600"></div>

        {/* Subscription Status Toggle */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-400 font-mono hidden md:inline">SUBSCRIBED:</span>
          <button
            onClick={() => setIsSubscribed && setIsSubscribed(!isSubscribed)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono border transition flex items-center gap-1 cursor-pointer ${
              isSubscribed
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/25'
                : isTrialExpired
                  ? 'bg-rose-500/15 text-rose-400 border-rose-500/40 hover:bg-rose-500/25 animate-pulse'
                  : 'bg-amber-500/15 text-amber-400 border-amber-500/40 hover:bg-amber-500/25 animate-pulse'
            }`}
            title="Click to toggle subscription status (VIP vs FREE TRIAL)"
            id="subscription-toggle-btn"
          >
            <Sparkles className={`h-3.5 w-3.5 ${isSubscribed ? 'animate-pulse text-gold-400' : 'text-slate-400'}`} />
            {isSubscribed 
              ? 'YES (VIP)' 
              : isTrialExpired 
                ? 'TRIAL EXPIRED' 
                : `TRIAL: ${trialDaysRemaining}D LEFT`}
          </button>
        </div>

        {/* Notification Bell with Badge */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 bg-navy-850 hover:bg-navy-800 text-slate-300 hover:text-white rounded-xl border border-navy-600/60 transition cursor-pointer relative"
            id="notifications-bell-btn"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Drawer */}
          {showNotifications && (
            <div 
              className="absolute right-0 mt-3 w-80 bg-navy-900 border border-navy-600 rounded-2xl shadow-xl py-2 z-30"
              id="notifications-dropdown"
            >
              <div className="flex items-center justify-between px-4 py-2 border-b border-navy-600/80">
                <span className="text-xs font-semibold text-white">Notifications</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllRead}
                    className="text-[10px] text-gold-400 hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.map((notification) => (
                  <div 
                    key={notification.id} 
                    className={`px-4 py-3 border-b border-navy-600/40 last:border-0 hover:bg-navy-850/50 transition cursor-pointer ${
                      notification.unread ? 'bg-navy-850/30' : ''
                    }`}
                  >
                    <p className="text-xs text-slate-200 leading-normal">{notification.text}</p>
                    <span className="text-[9px] text-slate-400 font-mono mt-1 block text-right">{notification.time}</span>
                  </div>
                ))}
              </div>
              <div className="text-center pt-2 border-t border-navy-600/60">
                <span className="text-[10px] text-slate-400 font-mono">Urgent alarms auto-synchronized</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
