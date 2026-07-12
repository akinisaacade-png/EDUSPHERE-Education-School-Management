import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { auth } from './lib/firebase';
import { initialSchoolProfile, initialStudents, initialTeachers, initialClasses, initialGuardians, initialInvoices, initialAnnouncements, initialMessages, initialAuditLogs, initialCalendarItems } from './data/seedData';
import { SchoolProfile as SchoolProfileType, Student, Teacher, ClassSection, Guardian, FeeInvoice, Announcement, SecureMessage, AuditLog, CustomSection, CalendarItem } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import MetricCards from './components/MetricCards';
import DashboardOverview from './components/DashboardOverview';
import StudentModule from './components/StudentModule';
import TeacherModule from './components/TeacherModule';
import AcademicsModule from './components/AcademicsModule';
import FinanceModule from './components/FinanceModule';
import CommunicationModule from './components/CommunicationModule';
import SystemModule from './components/SystemModule';
import SchoolProfile from './components/SchoolProfile';
import SubscriptionModule from './components/SubscriptionModule';
import ReportsModule from './components/ReportsModule';
import GeminiChatbot from './components/GeminiChatbot';
import CalendarModule from './components/CalendarModule';
import { 
  seedFirestoreIfEmpty, 
  subscribeSchoolProfile, 
  subscribeCollection, 
  saveSchoolProfile, 
  addOrUpdateDocument, 
  deleteDocument, 
  deleteMultipleDocuments 
} from './lib/firestoreSync';

export default function App() {
  // Global Persisted Mock States initialized from Seed Data
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfileType>(initialSchoolProfile);
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [teachers, setTeachers] = useState<Teacher[]>(initialTeachers);
  const [classes, setClasses] = useState<ClassSection[]>(initialClasses);
  const [guardians, setGuardians] = useState<Guardian[]>(initialGuardians);
  const [invoices, setInvoices] = useState<FeeInvoice[]>(initialInvoices);
  const [announcements, setAnnouncements] = useState<Announcement[]>(initialAnnouncements);
  const [messages, setMessages] = useState<SecureMessage[]>(initialMessages);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);
  const [customSections, setCustomSections] = useState<CustomSection[]>([]);
  const [timetableSlots, setTimetableSlots] = useState<any[]>([]);
  const [calendarItems, setCalendarItems] = useState<CalendarItem[]>(initialCalendarItems);
  const [isSubscribed, setIsSubscribed] = useState<boolean>(() => {
    const savedLocal = localStorage.getItem('edu_local_user');
    if (savedLocal) {
      try {
        const parsed = JSON.parse(savedLocal);
        return parsed.subscribed !== undefined ? parsed.subscribed : false;
      } catch (e) {
        return false;
      }
    }
    return false;
  });

  const [trialDaysRemaining, setTrialDaysRemaining] = useState<number>(7);
  const [isTrialExpired, setIsTrialExpired] = useState<boolean>(false);

  // Global System Date configuration state (defaults to today's local date)
  const [systemDate, setSystemDate] = useState<string>(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });

  // Layout perspective routing and user role switcher
  const [currentModule, setCurrentModule] = useState<string>('dashboard');
  const [userRole, setUserRole] = useState<'Admin' | 'Teacher' | 'Parent' | 'Student'>('Admin');

  // Search keyword query
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');

  // Calendar Alerts State
  const [eventAlerts, setEventAlerts] = useState<Record<string, boolean>>({
    'ev-1': true,
    'ev-3': false
  });

  const handleToggleEventAlert = (eventId: string) => {
    setEventAlerts(prev => ({
      ...prev,
      [eventId]: !prev[eventId]
    }));
  };

  // Auxiliary UI Drawers toggle references
  const [isAddStudentRef, setIsAddStudentRef] = useState(0); // counter to trigger child draw opens

  // Real-time Cloud Sync with Firebase Firestore
  useEffect(() => {
    let unsubs: (() => void)[] = [];
    let isMounted = true;

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (!isMounted) return;

      if (!user) {
        // Automatically sign in anonymously to allow Firestore read/write
        try {
          await signInAnonymously(auth);
        } catch (err) {
          console.error("Anonymous authentication failed:", err);
        }
        return; // This will trigger onAuthStateChanged again with the new user
      }

      // Once we have an authenticated user (anonymous or registered), perform sync!
      try {
        // Seed default collections if empty in Cloud Firestore
        await seedFirestoreIfEmpty();

        if (!isMounted) return;

        // Listen for real-time cloud mutations
        const unsubProfile = subscribeSchoolProfile(setSchoolProfile);
        const unsubStudents = subscribeCollection<Student>('students', setStudents);
        const unsubTeachers = subscribeCollection<Teacher>('teachers', setTeachers);
        const unsubClasses = subscribeCollection<ClassSection>('classes', setClasses);
        const unsubGuardians = subscribeCollection<Guardian>('guardians', setGuardians);
        const unsubInvoices = subscribeCollection<FeeInvoice>('invoices', setInvoices);
        const unsubAnnouncements = subscribeCollection<Announcement>('announcements', setAnnouncements);
        const unsubMessages = subscribeCollection<SecureMessage>('messages', setMessages);
        const unsubCustomSections = subscribeCollection<CustomSection>('custom_sections', setCustomSections);
        const unsubTimetable = subscribeCollection<any>('timetable_slots', setTimetableSlots);
        const unsubCalendarItems = subscribeCollection<CalendarItem>('calendar_items', setCalendarItems);
        const unsubAuditLogs = subscribeCollection<AuditLog>('auditLogs', (logs) => {
          setAuditLogs(logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
        });

        // Clean up previous subscriptions if any
        unsubs.forEach(unsub => {
          try {
            unsub();
          } catch (e) {
            console.error("Error cleaning up subscription:", e);
          }
        });

        unsubs = [
          unsubProfile,
          unsubStudents,
          unsubTeachers,
          unsubClasses,
          unsubGuardians,
          unsubInvoices,
          unsubAnnouncements,
          unsubMessages,
          unsubCustomSections,
          unsubTimetable,
          unsubCalendarItems,
          unsubAuditLogs
        ];
      } catch (err) {
        console.error("Error initializing sync after auth:", err);
      }
    });

    return () => {
      isMounted = false;
      unsubscribeAuth();
      unsubs.forEach(unsub => {
        try {
          unsub();
        } catch (e) {
          console.error("Error during final cleanup:", e);
        }
      });
    };
  }, []);

  // Sync trial duration with localStorage simulation
  useEffect(() => {
    const calculateTrial = () => {
      let trialStart = localStorage.getItem('edu_trial_start');
      if (!trialStart) {
        const defaultStart = new Date();
        defaultStart.setDate(defaultStart.getDate() - 2); // 5 days remaining
        trialStart = defaultStart.toISOString();
        localStorage.setItem('edu_trial_start', trialStart);
      }
      const start = new Date(trialStart);
      const now = systemDate ? new Date(systemDate + 'T12:00:00') : new Date();
      const diffTime = now.getTime() - start.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      const remaining = Math.max(0, 7 - diffDays);
      setTrialDaysRemaining(remaining);
      setIsTrialExpired(remaining <= 0);
    };

    calculateTrial();
    const interval = setInterval(calculateTrial, 1500);
    return () => clearInterval(interval);
  }, [systemDate]);

  // Enforce access lockout: redirect immediately to subscription module upon trial expiration
  useEffect(() => {
    if (isTrialExpired && !isSubscribed && currentModule !== 'subscription') {
      setCurrentModule('subscription');
    }
  }, [isTrialExpired, isSubscribed, currentModule]);

  // Custom Sections Handlers (persisted in Firestore)
  const handleAddCustomSection = async (section: Omit<CustomSection, 'id' | 'createdAt'>) => {
    const nextId = `cs-${Date.now()}`;
    const newSection: CustomSection = {
      ...section,
      id: nextId,
      createdAt: new Date().toISOString().split('T')[0]
    };
    await addOrUpdateDocument('custom_sections', nextId, newSection);
    await addAuditLog('CREATE', `Custom Section: ${section.title}`, nextId);
  };

  const handleEditCustomSection = async (section: CustomSection) => {
    await addOrUpdateDocument('custom_sections', section.id, section);
    await addAuditLog('UPDATE', `Custom Section: ${section.title}`, section.id);
  };

  const handleDeleteCustomSection = async (id: string) => {
    await deleteDocument('custom_sections', id);
    await addAuditLog('DELETE', `Custom Section`, id);
  };

  // Audit Logging helper (synchronizes to Firestore)
  const addAuditLog = async (action: 'CREATE' | 'UPDATE' | 'DELETE', entity: string, entityId: string) => {
    const logId = `log-${Date.now()}`;
    const newLog: AuditLog = {
      id: logId,
      userId: 'u-admin',
      action,
      entity,
      entityId,
      timestamp: new Date().toISOString(),
      userName: `Admin Principal Office (${userRole})`
    };
    await addOrUpdateDocument('auditLogs', logId, newLog);
  };

  // Mutators: Students Directory
  const handleAddStudent = async (newStudent: any) => {
    const nextId = `stud-${Date.now()}`;
    const nextAdm = `ADM${Math.floor(100000 + Math.random() * 900000)}`;
    const studentWithMeta: Student = {
      id: nextId,
      userId: `user-${Date.now()}`,
      name: newStudent.name || '',
      email: newStudent.email || '',
      phone: newStudent.phone || '',
      admissionNo: nextAdm,
      gradeLevel: newStudent.gradeLevel || 'Grade 1',
      section: newStudent.section || 'A',
      dob: newStudent.dob || '2015-01-01',
      enrollDate: newStudent.enrollDate || new Date().toISOString().split('T')[0],
      status: newStudent.status || 'Active',
      photoUrl: newStudent.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
      guardianIds: [`guard-${nextId}`],
      documents: newStudent.documents || [],
      attendanceRate: 98.2,
      feeStatus: 'Overdue',
      points: 120,
      badges: [
        { id: 'b-att', name: 'Perfect Attendance', icon: '📅', description: 'Maintained an outstanding attendance rate above 98%.', awardedAt: new Date().toISOString().split('T')[0] }
      ]
    };

    await addOrUpdateDocument('students', nextId, studentWithMeta);
    await addAuditLog('CREATE', 'Student Directory', nextId);

    // Also link the new mock guardian
    const newGuardian: Guardian = {
      id: `guard-${nextId}`,
      userId: `user-guard-${Date.now()}`,
      name: newStudent.guardianName || 'Guardian',
      email: newStudent.guardianEmail || 'guardian@mail.com',
      phone: newStudent.guardianPhone || '+1',
      relationship: newStudent.guardianRelationship || 'Parent',
      contactInfo: 'Primary Residence Address',
      studentIds: [nextId],
      emergencyContact: true
    };
    await addOrUpdateDocument('guardians', `guard-${nextId}`, newGuardian);
  };

  const handleEditStudent = async (edited: Student) => {
    await addOrUpdateDocument('students', edited.id, edited);
    await addAuditLog('UPDATE', 'Student Profile', edited.id);
  };

  const handleDeleteStudent = async (id: string) => {
    await deleteDocument('students', id);
    await addAuditLog('DELETE', 'Student Record', id);
  };

  const handleDeleteMultipleStudents = async (ids: string[]) => {
    await deleteMultipleDocuments('students', ids);
    ids.forEach(id => addAuditLog('DELETE', 'Bulk Student Record', id));
  };

  // Mutators: Teachers Staff
  const handleAddTeacher = async (newT: any) => {
    const nextId = `teach-${Date.now()}`;
    const nextEmp = `EMP${Math.floor(1000 + Math.random() * 9000)}`;
    const teacherWithMeta: Teacher = {
      id: nextId,
      userId: `user-teach-${Date.now()}`,
      name: newT.name || '',
      email: newT.email || '',
      phone: newT.phone || '',
      employeeNo: nextEmp,
      department: newT.department || 'General',
      subjects: newT.subjects || [],
      classIds: newT.classIds || [],
      qualifications: newT.qualifications || [],
      employmentStatus: newT.employmentStatus || 'Full-Time',
      hireDate: newT.hireDate || new Date().toISOString().split('T')[0],
      avatarUrl: newT.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&auto=format&fit=crop'
    };
    await addOrUpdateDocument('teachers', nextId, teacherWithMeta);
    await addAuditLog('CREATE', 'Teacher Directory', nextId);
  };

  const handleEditTeacher = async (edited: Teacher) => {
    await addOrUpdateDocument('teachers', edited.id, edited);
    await addAuditLog('UPDATE', 'Teacher Profile', edited.id);
  };

  const handleDeleteTeacher = async (id: string) => {
    await deleteDocument('teachers', id);
    await addAuditLog('DELETE', 'Teacher Record', id);
  };

  // Mutators: Academics Classes
  const handleAddClass = async (newC: Omit<ClassSection, 'id' | 'studentIds'>) => {
    const nextId = `class-${Date.now()}`;
    const classWithMeta: ClassSection = {
      ...newC,
      id: nextId,
      studentIds: []
    };
    await addOrUpdateDocument('classes', nextId, classWithMeta);
    await addAuditLog('CREATE', 'Class Division', nextId);
  };

  const handleDeleteClass = async (id: string) => {
    await deleteDocument('classes', id);
    await addAuditLog('DELETE', 'Class Division', id);
  };

  // Mutators: Calendar Items
  const handleAddCalendarItem = async (newI: Omit<CalendarItem, 'id'>) => {
    const nextId = `cal-${Date.now()}`;
    const itemWithId: CalendarItem = {
      ...newI,
      id: nextId
    };
    await addOrUpdateDocument('calendar_items', nextId, itemWithId);
    await addAuditLog('CREATE', 'Calendar Item', nextId);
  };

  const handleUpdateCalendarItem = async (updated: CalendarItem) => {
    await addOrUpdateDocument('calendar_items', updated.id, updated);
    await addAuditLog('UPDATE', 'Calendar Item', updated.id);
  };

  const handleDeleteCalendarItem = async (id: string) => {
    await deleteDocument('calendar_items', id);
    await addAuditLog('DELETE', 'Calendar Item', id);
  };

  const handleAddStudentToClass = async (studentName: string, admissionNo: string, classId: string, initialStatus: 'Present' | 'Absent' | 'Late' | 'Excused'): Promise<string> => {
    const nextId = `stud-${Date.now()}`;
    const targetClass = classes.find(c => c.id === classId);
    const studentWithMeta: Student = {
      id: nextId,
      userId: `user-${Date.now()}`,
      name: studentName,
      email: `${studentName.toLowerCase().replace(/\s+/g, '')}@mail.com`,
      phone: '+1 (555) 010-0000',
      admissionNo: admissionNo || `ADM${Math.floor(100000 + Math.random() * 900000)}`,
      gradeLevel: targetClass?.gradeLevel || 'Grade 12',
      section: targetClass?.sectionName || 'A',
      dob: '2010-01-01',
      enrollDate: new Date().toISOString().split('T')[0],
      status: 'Active',
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
      guardianIds: [`guard-${nextId}`],
      documents: [],
      attendanceRate: initialStatus === 'Present' ? 100.0 : initialStatus === 'Absent' ? 0.0 : 95.0,
      feeStatus: 'Paid',
      points: 100,
      badges: []
    };

    // 1. Create student document in Firestore
    await addOrUpdateDocument('students', nextId, studentWithMeta);

    // 2. Create matching guardian (mock)
    const newGuardian: Guardian = {
      id: `guard-${nextId}`,
      userId: `user-guard-${Date.now()}`,
      name: `Parent of ${studentName}`,
      email: `parent-${nextId}@mail.com`,
      phone: '+1 (555) 010-0001',
      relationship: 'Parent',
      contactInfo: 'Primary Residence Address',
      studentIds: [nextId],
      emergencyContact: true
    };
    await addOrUpdateDocument('guardians', `guard-${nextId}`, newGuardian);

    // 3. Update ClassSection document's studentIds
    if (targetClass) {
      const updatedClass = {
        ...targetClass,
        studentIds: [...targetClass.studentIds, nextId]
      };
      await addOrUpdateDocument('classes', classId, updatedClass);
    }

    await addAuditLog('CREATE', `Student register registration for ${studentName}`, nextId);
    return nextId;
  };

  const handleAddTimetableSlot = async (newSlot: any) => {
    const nextId = newSlot.id || `slot-${Date.now()}`;
    const slotWithId = { ...newSlot, id: nextId };
    await addOrUpdateDocument('timetable_slots', nextId, slotWithId);
    await addAuditLog('CREATE', `Timetable slot for ${newSlot.subject}`, nextId);
  };

  const handleDeleteTimetableSlot = async (id: string) => {
    await deleteDocument('timetable_slots', id);
    await addAuditLog('DELETE', 'Timetable slot', id);
  };

  // Mutators: Finance Receipts
  const handleRecordPayment = async (invoiceId: string, amount: number, method: string) => {
    const inv = invoices.find(i => i.id === invoiceId);
    if (inv) {
      const nextPaid = inv.paidAmount + amount;
      const nextBal = Math.max(0, inv.amount - nextPaid);
      const updatedInvoice: FeeInvoice = {
        ...inv,
        paidAmount: nextPaid,
        balance: nextBal,
        status: nextBal === 0 ? 'Paid' : 'Partial'
      };
      await addOrUpdateDocument('invoices', invoiceId, updatedInvoice);
      await addAuditLog('UPDATE', `Invoice Payment via ${method}`, invoiceId);
    }
  };

  const handleAddInvoice = async (newInv: any) => {
    const nextId = `inv-${Date.now()}`;
    const invoiceWithMeta: FeeInvoice = {
      ...newInv,
      id: nextId,
      paidAmount: 0,
      balance: newInv.amount,
      status: 'Overdue'
    };
    await addOrUpdateDocument('invoices', nextId, invoiceWithMeta);
    await addAuditLog('CREATE', 'Fee Invoice', nextId);
  };

  // Mutators: Communications notices
  const handleAddAnnouncement = async (newAnn: Omit<Announcement, 'id' | 'date'>) => {
    const nextId = `ann-${Date.now()}`;
    const annWithMeta: Announcement = {
      ...newAnn,
      id: nextId,
      date: new Date().toLocaleDateString()
    };
    await addOrUpdateDocument('announcements', nextId, annWithMeta);
    await addAuditLog('CREATE', 'Announcement notice', nextId);
  };

  const handleSendMessage = async (newMsg: Omit<SecureMessage, 'id' | 'timestamp' | 'status'>) => {
    const nextId = `msg-${Date.now()}`;
    const msgWithMeta: SecureMessage = {
      ...newMsg,
      id: nextId,
      timestamp: new Date().toLocaleTimeString(),
      status: 'Sent'
    };
    await addOrUpdateDocument('messages', nextId, msgWithMeta);
    await addAuditLog('CREATE', 'Message Thread sent', nextId);
  };

  const handleDeleteMessage = async (id: string) => {
    await deleteDocument('messages', id);
    await addAuditLog('DELETE', 'Message Thread deleted', id);
  };

  // Mutators: System rollover elevating cohorts G1 to G12
  const handleSystemRollover = async () => {
    for (const s of students) {
      const updatedStudent = { ...s };
      if (s.gradeLevel === 'Grade 12') {
        updatedStudent.status = 'Graduated';
      } else {
        const match = s.gradeLevel.match(/\d+/);
        if (match) {
          const nextGrade = parseInt(match[0]) + 1;
          updatedStudent.gradeLevel = `Grade ${nextGrade}`;
        }
      }
      await addOrUpdateDocument('students', s.id, updatedStudent);
    }
    await addAuditLog('UPDATE', 'Cohort Year Academic Rollover', 'ROLLOVER-SEQUENCE');
  };

  const handleClearLogs = async () => {
    await deleteMultipleDocuments('auditLogs', auditLogs.map(l => l.id));
  };

  // Dynamic Metrics totals calculations
  const totalStudents = students.filter(s => s.status === 'Active').length;
  const totalTeachers = teachers.length;
  const totalFeesCollected = invoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
  const averageAttendanceRate = students.reduce((sum, s) => sum + s.attendanceRate, 0) / (students.length || 1);

  return (
    <div className="min-h-screen bg-navy-950 flex font-sans" id="app-root">
      {/* 1. Fixed Left sidebar layout */}

      <Sidebar
        currentModule={currentModule}
        setCurrentModule={setCurrentModule}
        userRole={userRole}
        isBlocked={isTrialExpired && !isSubscribed}
      />

      {/* 2. Main content area offset by sidebar width (60rem/15rem/240px) */}
      <div className="flex-1 flex flex-col md:pl-60">
        
        {/* Persistent top bar */}
        <Header
          userRole={userRole}
          setUserRole={setUserRole}
          onSearch={(q) => setGlobalSearchQuery(q)}
          isSubscribed={isSubscribed}
          setIsSubscribed={setIsSubscribed}
          systemDate={systemDate}
          onUpdateSystemDate={setSystemDate}
          trialDaysRemaining={trialDaysRemaining}
          isTrialExpired={isTrialExpired}
        />

        {/* Scrollable primary workshop panel content viewport */}
        <main className="flex-1 p-6 space-y-6 max-w-7xl w-full mx-auto" id="main-content">
          
          {/* Free Trial Active Warning Banner */}
          {!isSubscribed && !isTrialExpired && (
            <div className="bg-amber-500/15 border border-amber-500/35 text-amber-300 text-xs rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md" id="trial-active-warning-banner">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 bg-amber-500/10 text-amber-400 rounded-lg">
                  <span>⏳</span>
                </div>
                <span>
                  <strong>Free Trial Mode Active:</strong> You have <strong className="text-white font-mono">{trialDaysRemaining} days</strong> remaining in your complimentary grace window. Subscribe to prevent service interruption.
                </span>
              </div>
              <button
                onClick={() => setCurrentModule('subscription')}
                className="text-[10px] font-bold bg-amber-400 text-navy-950 px-3.5 py-1.5 rounded-lg hover:bg-amber-300 transition shrink-0 cursor-pointer text-center font-mono"
              >
                UPGRADE TO VIP PREMIUM
              </button>
            </div>
          )}

          {/* Trial Expired Blocker overlay vs Actual school Modules */}
          {!isSubscribed && isTrialExpired && currentModule !== 'subscription' ? (
            <div className="bg-gradient-to-br from-navy-900 to-navy-950 border border-rose-500/30 rounded-3xl p-8 md:p-12 text-center max-w-2xl mx-auto my-12 shadow-2xl relative overflow-hidden" id="trial-paywall-blocker">
              <div className="absolute -right-12 -top-12 w-48 h-48 bg-rose-500/5 rounded-full blur-3xl" />
              <div className="absolute -left-12 -bottom-12 w-48 h-48 bg-gold-400/5 rounded-full blur-3xl" />
              
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20 mb-6">
                <span className="text-2xl animate-pulse">🔒</span>
              </div>
              
              <h2 className="font-serif text-2xl font-bold text-white tracking-tight">Your 7-Day Free Trial Has Expired</h2>
              <p className="text-slate-300 text-xs mt-3 max-w-md mx-auto leading-relaxed">
                Your complimentary trial of the EduSphere Academics Core has completed. Activate a premium license now to instantly restore full access to student records, grades, finance, and AI tools.
              </p>
              
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => setCurrentModule('subscription')}
                  className="w-full sm:w-auto py-2.5 px-5 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-gold-400/10"
                >
                  <span>✨</span> Choose Subscription & Billing Plan
                </button>
                
                <button
                  onClick={() => {
                    setIsSubscribed(true);
                  }}
                  className="w-full sm:w-auto py-2.5 px-5 bg-navy-850 hover:bg-navy-800 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition border border-navy-700 hover:border-slate-500 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  Quick Demo Bypass
                </button>
              </div>
              
              <p className="text-[10px] text-slate-500 mt-6 font-mono">
                Monthly Plan: $19.99/mo | Yearly Plan: $199.99/yr (Save 17%)
              </p>
            </div>
          ) : (
            <>
              {/* Global KPI Metrics strip visible on core dashboards */}
              {['dashboard', 'reports'].includes(currentModule) && (
                <MetricCards
                  totalStudents={totalStudents}
                  totalTeachers={totalTeachers}
                  totalFeesCollected={totalFeesCollected}
                  attendanceRate={averageAttendanceRate}
                />
              )}

          {/* Module routing condition panels */}
          {currentModule === 'dashboard' && (
            <DashboardOverview
              schoolName={schoolProfile.name}
              academicYear={schoolProfile.academicYear}
              recentActivity={auditLogs.slice(0, 5)}
              upcomingEvents={schoolProfile.events}
              setCurrentModule={setCurrentModule}
              openAddStudentDrawer={() => {
                setCurrentModule('students');
                // timeout handles simple triggers
                setTimeout(() => {
                  const addBtn = document.querySelector('[id*="student-module-container"] button[class*="bg-gold-400"]') as HTMLElement;
                  addBtn?.click();
                }, 100);
              }}
              openRecordPaymentDrawer={() => {
                setCurrentModule('finance');
                setTimeout(() => {
                  const payBtn = document.querySelector('[id*="finance-module-container"] table button[class*="bg-gold-400"]') as HTMLElement;
                  payBtn?.click();
                }, 100);
              }}
              openMarkAttendanceDrawer={() => {
                setCurrentModule('attendance'); // forwards to academics subtab
                setCurrentModule('classes');
                // routes to academics
                setCurrentModule('classes');
              }}
              openGradebookDrawer={() => {
                setCurrentModule('exams');
              }}
              userRole={userRole}
              isSubscribed={isSubscribed}
              customSections={customSections}
              onAddCustomSection={handleAddCustomSection}
              onEditCustomSection={handleEditCustomSection}
              onDeleteCustomSection={handleDeleteCustomSection}
            />
          )}

          {currentModule === 'profile' && (
            <SchoolProfile
              profile={schoolProfile}
              onUpdateProfile={async (updated) => {
                await saveSchoolProfile(updated);
                await addAuditLog('UPDATE', 'School Profile details', 'SCHOOL-INFO');
              }}
              isSubscribed={isSubscribed}
              customSections={customSections}
              onAddCustomSection={handleAddCustomSection}
              onEditCustomSection={handleEditCustomSection}
              onDeleteCustomSection={handleDeleteCustomSection}
            />
          )}

          {currentModule === 'students' && (
            <StudentModule
              students={students}
              guardians={guardians}
              invoices={invoices}
              onAddStudent={handleAddStudent}
              onEditStudent={handleEditStudent}
              onDeleteStudent={handleDeleteStudent}
              onDeleteMultipleStudents={handleDeleteMultipleStudents}
              userRole={userRole}
            />
          )}

          {currentModule === 'teachers' && (
            <TeacherModule
              teachers={teachers}
              onAddTeacher={handleAddTeacher}
              onEditTeacher={handleEditTeacher}
              onDeleteTeacher={handleDeleteTeacher}
            />
          )}

          {/* Routing shortcuts that point to sub tabs inside Academics Module */}
          {['classes', 'timetable', 'attendance', 'exams'].includes(currentModule) && (
            <AcademicsModule
              classes={classes}
              teachers={teachers}
              students={students}
              onAddClass={handleAddClass}
              onDeleteClass={handleDeleteClass}
              timetableSlots={timetableSlots}
              onAddTimetableSlot={handleAddTimetableSlot}
              onDeleteTimetableSlot={handleDeleteTimetableSlot}
              onAddAnnouncement={handleAddAnnouncement}
              onSendMessage={handleSendMessage}
              systemDate={systemDate}
              onAddStudentToClass={handleAddStudentToClass}
              currentModule={currentModule}
            />
          )}

          {currentModule === 'finance' && (
            <FinanceModule
              invoices={invoices}
              students={students}
              onRecordPayment={handleRecordPayment}
              onAddInvoice={handleAddInvoice}
            />
          )}

          {/* Communication subtab routing */}
          {['parent-portal', 'messaging', 'announcements', 'transcription'].includes(currentModule) && (
            <CommunicationModule
              announcements={announcements}
              messages={messages}
              onAddAnnouncement={handleAddAnnouncement}
              onSendMessage={handleSendMessage}
              onDeleteMessage={handleDeleteMessage}
              students={students}
              teachers={teachers}
              guardians={guardians}
              currentModule={currentModule}
            />
          )}

          {currentModule === 'calendar' && (
            <CalendarModule
              calendarItems={calendarItems}
              classes={classes}
              gradeLevels={schoolProfile.gradeLevels || []}
              onAddCalendarItem={handleAddCalendarItem}
              onUpdateCalendarItem={handleUpdateCalendarItem}
              onDeleteCalendarItem={handleDeleteCalendarItem}
              userRole={userRole}
              isSubscribed={isSubscribed}
            />
          )}

          {currentModule === 'settings' && (
            <SystemModule
              auditLogs={auditLogs}
              onRollover={handleSystemRollover}
              onClearLogs={handleClearLogs}
            />
          )}

          {currentModule === 'reports' && (
            <ReportsModule
              students={students}
              academicYear={schoolProfile.academicYear}
            />
          )}

          </>
          )}

          {currentModule === 'subscription' && (
            <SubscriptionModule
              isSubscribed={isSubscribed}
              setIsSubscribed={setIsSubscribed}
              userRole={userRole}
              trialDaysRemaining={trialDaysRemaining}
              isTrialExpired={isTrialExpired}
              systemDate={systemDate}
              onAdjustTrial={(daysAgo) => {
                const adjustedDate = new Date();
                adjustedDate.setDate(adjustedDate.getDate() - daysAgo);
                localStorage.setItem('edu_trial_start', adjustedDate.toISOString());
                
                // Force state recalculation in App
                const start = adjustedDate;
                const now = systemDate ? new Date(systemDate + 'T12:00:00') : new Date();
                const diffTime = now.getTime() - start.getTime();
                const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
                const remaining = Math.max(0, 7 - diffDays);
                setTrialDaysRemaining(remaining);
                setIsTrialExpired(remaining <= 0);
              }}
            />
          )}

        </main>
      </div>

      {/* 3. Floating persistent Gemini AI assistance helper widget */}
      <GeminiChatbot />
    </div>
  );
}
