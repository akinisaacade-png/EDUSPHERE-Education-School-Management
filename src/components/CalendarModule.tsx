import React, { useState, useMemo } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Edit, 
  Printer, 
  FileText, 
  X, 
  Search, 
  MapPin, 
  GraduationCap, 
  Layers, 
  Clock, 
  AlertCircle 
} from 'lucide-react';
import { CalendarItem, ClassSection } from '../types';

interface CalendarModuleProps {
  calendarItems: CalendarItem[];
  classes: ClassSection[];
  gradeLevels: string[];
  onAddCalendarItem: (item: Omit<CalendarItem, 'id'>) => Promise<void>;
  onUpdateCalendarItem: (item: CalendarItem) => Promise<void>;
  onDeleteCalendarItem: (id: string) => Promise<void>;
  userRole: 'Admin' | 'Teacher' | 'Parent' | 'Student';
  isSubscribed: boolean;
}

export default function CalendarModule({
  calendarItems,
  classes,
  gradeLevels,
  onAddCalendarItem,
  onUpdateCalendarItem,
  onDeleteCalendarItem,
  userRole,
  isSubscribed
}: CalendarModuleProps) {
  // Calendar View State
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [calendarMode, setCalendarMode] = useState<'month' | 'week' | 'day'>('month');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('All');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CalendarItem | null>(null);

  // Form State
  const [formType, setFormType] = useState<'Exam' | 'Sports Event' | 'Public Holiday' | 'PTA Assembly'>('Exam');
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formStart, setFormStart] = useState('');
  const [formEnd, setFormEnd] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formGradeId, setFormGradeId] = useState('');
  const [formClassId, setFormClassId] = useState('');

  // Table pagination state
  const [tablePage, setTablePage] = useState(1);
  const itemsPerPage = 5;

  // Open modal for adding
  const handleOpenAddModal = (dateStr?: string) => {
    setEditingItem(null);
    setFormType('Exam');
    setFormTitle('');
    setFormDescription('');
    
    // Set default start/end times based on selected day or current time
    const baseDateStr = dateStr || new Date().toISOString().split('T')[0];
    setFormStart(`${baseDateStr}T09:00`);
    setFormEnd(`${baseDateStr}T10:00`);
    
    setFormLocation('');
    setFormGradeId(gradeLevels[0] || 'Grade 10');
    setFormClassId(classes[0]?.id || '');
    setIsModalOpen(true);
  };

  // Open modal for editing
  const handleOpenEditModal = (item: CalendarItem) => {
    setEditingItem(item);
    setFormType(item.type);
    setFormTitle(item.title);
    setFormDescription(item.description || '');
    setFormStart(item.start);
    setFormEnd(item.end);
    setFormLocation(item.location || '');
    setFormGradeId(item.gradeId || '');
    setFormClassId(item.classId || '');
    setIsModalOpen(true);
  };

  // Handle Form Submit
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formStart || !formEnd) {
      alert('Please fill out all required fields.');
      return;
    }

    const startDateTime = new Date(formStart);
    const endDateTime = new Date(formEnd);
    if (endDateTime < startDateTime) {
      alert('End date/time cannot be earlier than start date/time.');
      return;
    }

    const payload: Omit<CalendarItem, 'id'> = {
      type: formType,
      title: formTitle,
      description: formDescription,
      start: formStart,
      end: formEnd,
      location: ['Sports Event', 'PTA Assembly', 'Exam'].includes(formType) ? formLocation : undefined,
      gradeId: ['Exam', 'PTA Assembly'].includes(formType) ? formGradeId : undefined,
      classId: formType === 'Exam' ? formClassId : undefined
    };

    try {
      if (editingItem) {
        await onUpdateCalendarItem({ ...payload, id: editingItem.id });
      } else {
        await onAddCalendarItem(payload);
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving calendar item:', err);
      alert('Failed to save event.');
    }
  };

  // Handle Delete
  const handleDeleteItem = async (id: string) => {
    if (confirm('Are you sure you want to permanently delete this calendar item?')) {
      try {
        await onDeleteCalendarItem(id);
        setIsModalOpen(false);
      } catch (err) {
        console.error('Error deleting calendar item:', err);
        alert('Failed to delete event.');
      }
    }
  };

  // Helper colors mapping
  const getColorClasses = (type: string) => {
    switch (type) {
      case 'Exam':
        return { bg: 'bg-amber-400/10 border-amber-400/20 text-amber-400 hover:bg-amber-400/20', dot: 'bg-amber-400' };
      case 'Sports Event':
      case 'Sports':
        return { bg: 'bg-sky-400/10 border-sky-400/20 text-sky-400 hover:bg-sky-400/20', dot: 'bg-sky-400' };
      case 'Public Holiday':
      case 'Holiday':
        return { bg: 'bg-emerald-400/10 border-emerald-400/20 text-emerald-400 hover:bg-emerald-400/20', dot: 'bg-emerald-400' };
      case 'PTA Assembly':
      case 'PTA':
        return { bg: 'bg-purple-400/10 border-purple-400/20 text-purple-400 hover:bg-purple-400/20', dot: 'bg-purple-400' };
      default:
        return { bg: 'bg-slate-400/10 border-slate-400/20 text-slate-400 hover:bg-slate-400/20', dot: 'bg-slate-400' };
    }
  };

  // Filtered list of calendar items based on search and type filters
  const filteredItems = useMemo(() => {
    return calendarItems.filter(item => {
      const matchSearch = 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.location && item.location.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const normalizedItemType = item.type === 'Sports Event' ? 'Sports' : item.type === 'Public Holiday' ? 'Holiday' : item.type === 'PTA Assembly' ? 'PTA' : item.type;
      const normalizedFilter = typeFilter;
      const matchType = normalizedFilter === 'All' || normalizedItemType === normalizedFilter || item.type === normalizedFilter;

      return matchSearch && matchType;
    }).sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
  }, [calendarItems, searchQuery, typeFilter]);

  // Handle PDF Export / Print
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const itemsRows = filteredItems.map(item => `
      <tr>
        <td style="border: 1px solid #cbd5e1; padding: 10px; font-weight: bold;">${item.type}</td>
        <td style="border: 1px solid #cbd5e1; padding: 10px;">${item.title}</td>
        <td style="border: 1px solid #cbd5e1; padding: 10px; font-family: monospace;">${new Date(item.start).toLocaleString()}</td>
        <td style="border: 1px solid #cbd5e1; padding: 10px; font-family: monospace;">${new Date(item.end).toLocaleString()}</td>
        <td style="border: 1px solid #cbd5e1; padding: 10px;">${item.location || 'N/A'}</td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <html>
        <head>
          <title>Academic Calendar Scheduled Items</title>
          <style>
            body { font-family: system-ui, sans-serif; color: #1e293b; padding: 40px; }
            h1 { color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 12px; margin-bottom: 24px; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; }
            th { background-color: #f1f5f9; font-weight: 600; text-align: left; border: 1px solid #cbd5e1; padding: 12px; }
            td { border: 1px solid #cbd5e1; padding: 10px; }
          </style>
        </head>
        <body>
          <h1>Academic Calendar Scheduled Items Registry</h1>
          <p>Generated on ${new Date().toLocaleDateString()} - Active Calendar Registry Agenda List</p>
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Title</th>
                <th>Start Date & Time</th>
                <th>End Date & Time</th>
                <th>Location</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows || '<tr><td colspan="5" style="text-align: center; color: #94a3b8; padding: 20px;">No scheduled events found.</td></tr>'}
            </tbody>
          </table>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Month navigation helpers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Calendar calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleString('default', { month: 'long' });

  const monthDays = useMemo(() => {
    const firstDayIndex = new Date(year, month, 1).getDay(); // Day of week first day falls on (0-6)
    const totalDays = new Date(year, month + 1, 0).getDate(); // Number of days in current month
    const prevMonthTotalDays = new Date(year, month, 0).getDate(); // Days in prev month
    
    const days = [];
    
    // Add padded days from previous month
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const prevDate = new Date(year, month - 1, prevMonthTotalDays - i);
      days.push({
        date: prevDate,
        isCurrentMonth: false,
        dayNum: prevMonthTotalDays - i
      });
    }

    // Add days of current month
    for (let i = 1; i <= totalDays; i++) {
      const currDate = new Date(year, month, i);
      days.push({
        date: currDate,
        isCurrentMonth: true,
        dayNum: i
      });
    }

    // Add padded days from next month to make clean 6 weeks grid (42 days)
    const totalCells = 42;
    const remainingCells = totalCells - days.length;
    for (let i = 1; i <= remainingCells; i++) {
      const nextDate = new Date(year, month + 1, i);
      days.push({
        date: nextDate,
        isCurrentMonth: false,
        dayNum: i
      });
    }

    return days;
  }, [year, month]);

  // Week calculation helper
  const weekDays = useMemo(() => {
    const startOfWeek = new Date(currentDate);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    startOfWeek.setDate(diff);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(startOfWeek);
      dayDate.setDate(startOfWeek.getDate() + i);
      days.push(dayDate);
    }
    return days;
  }, [currentDate]);

  // Find events on a specific day
  const getEventsForDay = (date: Date) => {
    const dateString = date.toISOString().split('T')[0];
    return calendarItems.filter(item => {
      const itemDateStr = item.start.split('T')[0];
      return itemDateStr === dateString;
    });
  };

  return (
    <div className="bg-navy-800 border border-navy-600 rounded-2xl p-6 space-y-6">
      
      {/* 1. Header and Premium Notice */}
      <div className="bg-[#0B1F3B] p-6 rounded-2xl border border-navy-600 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-gold-400 font-mono text-xs font-bold uppercase tracking-widest">
            <CalendarIcon className="h-4 w-4" />
            Registry Hub
          </div>
          <h2 className="text-xl md:text-2xl font-serif font-bold text-white mt-1">Academic Calendar & Scheduling Registry</h2>
          <p className="text-xs text-slate-300 mt-1">Manage examinations, sports festivals, state holidays, and PTA general assemblies.</p>
        </div>
        
        {/* Main Action buttons */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          {isSubscribed ? (
            <button
              onClick={() => handleOpenAddModal()}
              className="px-4 py-2.5 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md shadow-gold-400/10 cursor-pointer w-full md:w-auto"
            >
              <Plus className="h-4 w-4" />
              Add Event
            </button>
          ) : (
            <div className="p-3 bg-navy-900 border border-amber-500/30 rounded-xl flex items-center gap-2 text-xs text-amber-200">
              <AlertCircle className="h-4.5 w-4.5 text-amber-400 shrink-0" />
              <span>Editing is restricted to premium subscribers.</span>
            </div>
          )}
        </div>
      </div>

      {/* 2. Controls & Search Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-navy-900/40 p-4 rounded-xl border border-navy-600/60">
        
        {/* Search */}
        <div className="md:col-span-4 relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search calendar events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-navy-950 border border-navy-600 rounded-xl text-xs text-white focus:outline-none focus:border-gold-400"
          />
        </div>

        {/* Category Filters */}
        <div className="md:col-span-4 flex items-center gap-2">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 shrink-0">Type:</span>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-400 cursor-pointer"
          >
            <option value="All">All Categories</option>
            <option value="Exam">Exams</option>
            <option value="Sports">Sports Events</option>
            <option value="Holiday">Holidays</option>
            <option value="PTA">PTA Assemblies</option>
          </select>
        </div>

        {/* Calendar Mode Toggles */}
        <div className="md:col-span-4 flex justify-end gap-1.5">
          <button
            onClick={() => setCalendarMode('month')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${calendarMode === 'month' ? 'bg-gold-400 text-navy-950' : 'bg-navy-950 hover:bg-navy-800 text-slate-300'}`}
          >
            Month
          </button>
          <button
            onClick={() => setCalendarMode('week')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${calendarMode === 'week' ? 'bg-gold-400 text-navy-950' : 'bg-navy-950 hover:bg-navy-800 text-slate-300'}`}
          >
            Week
          </button>
          <button
            onClick={() => setCalendarMode('day')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${calendarMode === 'day' ? 'bg-gold-400 text-navy-950' : 'bg-navy-950 hover:bg-navy-800 text-slate-300'}`}
          >
            Day
          </button>
        </div>
      </div>

      {/* 3. Main Dynamic Calendar Viewport */}
      <div className="bg-navy-900 border border-navy-600 rounded-2xl overflow-hidden p-5">
        
        {/* Calendar Header with Navigation */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <h3 className="font-serif text-lg font-bold text-white">
              {calendarMode === 'month' && `${monthName} ${year}`}
              {calendarMode === 'week' && `Week of ${weekDays[0].toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}`}
              {calendarMode === 'day' && currentDate.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </h3>
            <span className="text-[10px] font-mono text-gold-400 bg-gold-400/10 px-2 py-0.5 rounded border border-gold-400/20 uppercase font-bold">
              {calendarMode} View
            </span>
          </div>

          <div className="flex items-center gap-1 bg-navy-950 p-1 rounded-lg border border-navy-600/60">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 hover:bg-navy-800 text-slate-300 rounded transition cursor-pointer"
              title="Previous"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={handleToday}
              className="px-2.5 py-1 hover:bg-navy-800 text-slate-300 text-[10px] font-bold font-mono rounded transition cursor-pointer"
            >
              TODAY
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 hover:bg-navy-800 text-slate-300 rounded transition cursor-pointer"
              title="Next"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 3A. MONTH MODE VIEWPORT */}
        {calendarMode === 'month' && (
          <div>
            {/* Days of Week headers */}
            <div className="grid grid-cols-7 gap-2 text-center border-b border-navy-600/40 pb-2 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="text-[10px] font-mono font-bold tracking-wider text-slate-400 uppercase">
                  {d}
                </div>
              ))}
            </div>

            {/* Calendar grid cells */}
            <div className="grid grid-cols-7 gap-2">
              {monthDays.map((day, idx) => {
                const dayEvents = getEventsForDay(day.date);
                const isToday = new Date().toDateString() === day.date.toDateString();

                return (
                  <div
                    key={idx}
                    onClick={() => isSubscribed && handleOpenAddModal(day.date.toISOString().split('T')[0])}
                    className={`min-h-[100px] border rounded-xl p-2 transition flex flex-col justify-between cursor-pointer ${
                      day.isCurrentMonth ? 'bg-navy-950/40 border-navy-600/45' : 'bg-navy-950/10 border-navy-600/20 opacity-40'
                    } ${isToday ? 'ring-2 ring-gold-400' : ''} ${isSubscribed ? 'hover:bg-navy-800/60' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[11px] font-mono font-bold ${isToday ? 'text-gold-400' : 'text-slate-300'}`}>
                        {day.dayNum}
                      </span>
                      {isToday && (
                        <span className="text-[8px] font-mono bg-gold-400 text-navy-950 font-bold px-1 rounded uppercase">
                          Today
                        </span>
                      )}
                    </div>

                    {/* Events pills for the day */}
                    <div className="mt-1.5 space-y-1 overflow-y-auto max-h-[70px] custom-scrollbar">
                      {dayEvents.map(event => {
                        const style = getColorClasses(event.type);
                        return (
                          <div
                            key={event.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEditModal(event);
                            }}
                            className={`px-1.5 py-0.5 rounded text-[9px] font-medium border flex items-center gap-1 truncate ${style.bg}`}
                            title={`${event.type}: ${event.title}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${style.dot}`} />
                            <span className="truncate">{event.title}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3B. WEEK MODE VIEWPORT */}
        {calendarMode === 'week' && (
          <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
            {weekDays.map((dayDate, idx) => {
              const dayEvents = getEventsForDay(dayDate);
              const isToday = new Date().toDateString() === dayDate.toDateString();

              return (
                <div 
                  key={idx} 
                  className={`border rounded-xl p-4 flex flex-col min-h-[220px] ${isToday ? 'bg-navy-950/60 border-gold-400/40' : 'bg-navy-950/20 border-navy-600/40'}`}
                >
                  <div className="border-b border-navy-600/40 pb-2 mb-3">
                    <span className="block text-[10px] font-mono font-bold text-slate-400 uppercase">
                      {dayDate.toLocaleDateString([], { weekday: 'short' })}
                    </span>
                    <span className={`text-base font-bold ${isToday ? 'text-gold-400' : 'text-white'}`}>
                      {dayDate.getDate()}
                    </span>
                  </div>

                  <div className="flex-1 space-y-2 overflow-y-auto max-h-[180px] custom-scrollbar">
                    {dayEvents.length === 0 ? (
                      <span className="text-[10px] text-slate-500 italic block mt-2">No events</span>
                    ) : (
                      dayEvents.map(event => {
                        const style = getColorClasses(event.type);
                        return (
                          <div
                            key={event.id}
                            onClick={() => handleOpenEditModal(event)}
                            className={`p-2 rounded-lg border text-left cursor-pointer transition flex flex-col gap-1 ${style.bg}`}
                          >
                            <span className="text-[8px] font-bold uppercase tracking-wider">{event.type}</span>
                            <span className="text-xs font-semibold text-white truncate">{event.title}</span>
                            <span className="text-[9px] text-slate-300 flex items-center gap-1 mt-1">
                              <Clock className="h-2.5 w-2.5" />
                              {event.start.split('T')[1]}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {isSubscribed && (
                    <button
                      onClick={() => handleOpenAddModal(dayDate.toISOString().split('T')[0])}
                      className="mt-3 w-full py-1.5 border border-dashed border-navy-600 hover:border-gold-400/40 text-slate-400 hover:text-gold-400 rounded-lg text-[10px] font-mono flex items-center justify-center gap-1 transition"
                    >
                      <Plus className="h-3 w-3" /> Add Event
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* 3C. DAY MODE VIEWPORT */}
        {calendarMode === 'day' && (
          <div className="max-w-xl mx-auto space-y-4">
            <div className="p-4 bg-navy-950/40 rounded-xl border border-navy-600/40 flex items-center justify-between">
              <span className="text-xs text-slate-300">Agenda list for scheduled programs and sessions</span>
              {isSubscribed && (
                <button
                  onClick={() => handleOpenAddModal(currentDate.toISOString().split('T')[0])}
                  className="px-3 py-1.5 bg-navy-800 hover:bg-navy-950 text-gold-400 hover:text-gold-500 rounded-lg text-[10px] font-mono font-bold transition flex items-center gap-1 cursor-pointer border border-navy-600"
                >
                  <Plus className="h-3.5 w-3.5" /> Quick Add
                </button>
              )}
            </div>

            <div className="space-y-3">
              {getEventsForDay(currentDate).length === 0 ? (
                <div className="text-center py-10 bg-navy-950/10 rounded-xl border border-dashed border-navy-600">
                  <CalendarIcon className="h-8 w-8 text-slate-500 mx-auto mb-2" />
                  <p className="text-xs text-slate-400">No school programs, exams, or PTA events logged for this date.</p>
                </div>
              ) : (
                getEventsForDay(currentDate).map(event => {
                  const style = getColorClasses(event.type);
                  return (
                    <div 
                      key={event.id}
                      onClick={() => handleOpenEditModal(event)}
                      className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition ${style.bg}`}
                    >
                      <div className="space-y-1">
                        <span className="inline-block text-[9px] font-bold font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-navy-950/60 border border-navy-600/40">
                          {event.type}
                        </span>
                        <h4 className="text-sm font-bold text-white mt-1">{event.title}</h4>
                        {event.description && <p className="text-xs text-slate-300 line-clamp-2">{event.description}</p>}
                        
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-400 pt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(event.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(event.end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {event.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {event.location}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEditModal(event);
                          }}
                          className="p-1.5 hover:bg-navy-800 text-slate-300 rounded-lg transition"
                          title="Edit Details"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                        {isSubscribed && (
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteItem(event.id);
                            }}
                            className="p-1.5 hover:bg-navy-850 text-rose-400 hover:text-rose-500 rounded-lg transition"
                            title="Delete Event"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* 4. DATA TABLE: Scheduled Items */}
      <div className="bg-navy-900 border border-navy-600 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-base font-bold text-white">Scheduled Items Registry</h3>
            <p className="text-xs text-slate-400">A structured audit checklist of all active terms, exam matrices, and custom programs.</p>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-stretch sm:self-auto">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-navy-950 hover:bg-navy-800 border border-navy-600 rounded-xl text-xs font-semibold text-slate-300 cursor-pointer transition flex items-center justify-center gap-1 flex-1 sm:flex-initial"
              title="Print Active Registry"
            >
              <Printer className="h-3.5 w-3.5 text-slate-400" />
              Print
            </button>
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold cursor-pointer transition flex items-center justify-center gap-1 flex-1 sm:flex-initial"
              title="Export Printable Layout"
            >
              <FileText className="h-3.5 w-3.5" />
              Export PDF
            </button>
          </div>
        </div>

        {/* Structured Data Table */}
        <div className="overflow-x-auto border border-navy-600/40 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-navy-950 text-[10px] font-mono text-slate-400 uppercase tracking-wider border-b border-navy-600/60">
                <th className="p-4 font-semibold">Type</th>
                <th className="p-4 font-semibold">Title</th>
                <th className="p-4 font-semibold">Start Date & Time</th>
                <th className="p-4 font-semibold">End Date & Time</th>
                <th className="p-4 font-semibold">Location</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-600/30 text-xs text-slate-200">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-xs text-slate-400 italic bg-navy-950/20">
                    No registry calendar records found matching query criteria.
                  </td>
                </tr>
              ) : (
                filteredItems
                  .slice((tablePage - 1) * itemsPerPage, tablePage * itemsPerPage)
                  .map(item => {
                    const style = getColorClasses(item.type);
                    return (
                      <tr key={item.id} className="hover:bg-navy-950/30 transition">
                        <td className="p-4">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-medium font-mono ${style.bg}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                            {item.type}
                          </span>
                        </td>
                        <td className="p-4 font-semibold text-white max-w-[200px] truncate" title={item.title}>
                          {item.title}
                        </td>
                        <td className="p-4 font-mono text-[11px] text-slate-300">
                          {new Date(item.start).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="p-4 font-mono text-[11px] text-slate-300">
                          {new Date(item.end).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="p-4 text-slate-300 truncate max-w-[150px]" title={item.location || 'N/A'}>
                          {item.location || <span className="text-slate-500 italic">N/A</span>}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenEditModal(item)}
                              className="p-1.5 bg-navy-950 hover:bg-navy-800 rounded-lg text-slate-300 transition"
                              title="Edit"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                            {isSubscribed && (
                              <button
                                onClick={() => handleDeleteItem(item.id)}
                                className="p-1.5 bg-navy-950 hover:bg-rose-950 text-slate-400 hover:text-rose-400 rounded-lg transition"
                                title="Delete"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination bar */}
        {filteredItems.length > itemsPerPage && (
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-slate-400">
              Showing {(tablePage - 1) * itemsPerPage + 1} - {Math.min(tablePage * itemsPerPage, filteredItems.length)} of {filteredItems.length} items
            </span>
            <div className="flex items-center gap-1.5 bg-navy-950 p-1 rounded-lg border border-navy-600/60">
              <button
                onClick={() => setTablePage(p => Math.max(1, p - 1))}
                disabled={tablePage === 1}
                className="p-1.5 hover:bg-navy-800 disabled:opacity-40 rounded text-slate-300 transition cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-xs font-mono font-bold text-white px-2">
                {tablePage}
              </span>
              <button
                onClick={() => setTablePage(p => Math.min(Math.ceil(filteredItems.length / itemsPerPage), p + 1))}
                disabled={tablePage === Math.ceil(filteredItems.length / itemsPerPage)}
                className="p-1.5 hover:bg-navy-800 disabled:opacity-40 rounded text-slate-300 transition cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 5. ADD / EDIT CALENDAR ITEM MODAL DIALOG */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-navy-900 border border-navy-600 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-scaleUp">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-navy-600/60 flex items-center justify-between bg-navy-950/20">
              <h3 className="text-lg font-serif font-bold text-white">
                {editingItem ? 'Edit Scheduled Item' : 'Add Calendar Item'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 hover:bg-navy-850 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              
              {/* Event Type selection */}
              <div>
                <label className="block text-slate-400 text-xs font-mono font-bold uppercase tracking-wider mb-1.5">Event Type *</label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as any)}
                  className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-400 cursor-pointer"
                >
                  <option value="Exam">Exam</option>
                  <option value="Sports Event">Sports Event</option>
                  <option value="Public Holiday">Public Holiday</option>
                  <option value="PTA Assembly">PTA Assembly</option>
                </select>
              </div>

              {/* Title */}
              <div>
                <label className="block text-slate-400 text-xs font-mono font-bold uppercase tracking-wider mb-1.5">Title *</label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Trimester 1 Physics Finals"
                  className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-400"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-slate-400 text-xs font-mono font-bold uppercase tracking-wider mb-1.5">Description</label>
                <textarea
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Type event details or special instructions..."
                  rows={2}
                  className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-400"
                />
              </div>

              {/* Start & End times */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 text-xs font-mono font-bold uppercase tracking-wider mb-1.5">Start Date & Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={formStart}
                    onChange={(e) => setFormStart(e.target.value)}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-400 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 text-xs font-mono font-bold uppercase tracking-wider mb-1.5">End Date & Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={formEnd}
                    onChange={(e) => setFormEnd(e.target.value)}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-400 cursor-pointer"
                  />
                </div>
              </div>

              {/* Location (conditional) */}
              {['Sports Event', 'PTA Assembly', 'Exam'].includes(formType) && (
                <div>
                  <label className="block text-slate-400 text-xs font-mono font-bold uppercase tracking-wider mb-1.5">Location *</label>
                  <input
                    type="text"
                    required
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    placeholder="e.g. Room 402, Gym, Main Field"
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-400"
                  />
                </div>
              )}

              {/* Applicable Grade level (conditional) */}
              {['Exam', 'PTA Assembly'].includes(formType) && (
                <div>
                  <label className="block text-slate-400 text-xs font-mono font-bold uppercase tracking-wider mb-1.5">Applicable Grade Level</label>
                  <select
                    value={formGradeId}
                    onChange={(e) => setFormGradeId(e.target.value)}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-400 cursor-pointer"
                  >
                    <option value="All">All Grades</option>
                    {gradeLevels.map(lvl => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Applicable Class division (conditional to Exam) */}
              {formType === 'Exam' && (
                <div>
                  <label className="block text-slate-400 text-xs font-mono font-bold uppercase tracking-wider mb-1.5">Class Division</label>
                  <select
                    value={formClassId}
                    onChange={(e) => setFormClassId(e.target.value)}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-gold-400 cursor-pointer"
                  >
                    <option value="">Unassigned (All Divisions)</option>
                    {classes.map(cls => (
                      <option key={cls.id} value={cls.id}>{cls.gradeLevel} - {cls.sectionName}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Modal footer buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-navy-600/60 mt-6">
                
                {/* Delete button (only when editing and subscribed) */}
                {editingItem && isSubscribed ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteItem(editingItem.id)}
                    className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 rounded-xl text-xs font-bold cursor-pointer transition flex items-center gap-1"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 bg-navy-800 hover:bg-navy-950 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer transition border border-navy-600"
                  >
                    Cancel
                  </button>
                  {isSubscribed && (
                    <button
                      type="submit"
                      className="px-4 py-2 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold cursor-pointer transition shadow-md shadow-gold-400/10"
                    >
                      Save
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
