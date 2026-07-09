import React, { useState } from 'react';
import { initialSchoolProfile, initialStudents, initialTeachers, initialClasses, initialGuardians, initialInvoices, initialAnnouncements, initialMessages, initialAuditLogs } from './data/seedData';
import { SchoolProfile as SchoolProfileType, Student, Teacher, ClassSection, Guardian, FeeInvoice, Announcement, SecureMessage, AuditLog } from './types';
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
import GeminiChatbot from './components/GeminiChatbot';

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

  // Layout perspective routing and user role switcher
  const [currentModule, setCurrentModule] = useState<string>('dashboard');
  const [userRole, setUserRole] = useState<'Admin' | 'Teacher' | 'Parent' | 'Student'>('Admin');

  // Search keyword query
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');

  // Auxiliary UI Drawers toggle references
  const [isAddStudentRef, setIsAddStudentRef] = useState(0); // counter to trigger child draw opens

  // Audit Logging helper
  const addAuditLog = (action: 'CREATE' | 'UPDATE' | 'DELETE', entity: string, entityId: string) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      userId: 'u-admin',
      action,
      entity,
      entityId,
      timestamp: new Date().toISOString(),
      userName: `Admin Principal Office (${userRole})`
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // Mutators: Students Directory
  const handleAddStudent = (newStudent: any) => {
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
      guardianIds: newStudent.guardianIds || [],
      documents: newStudent.documents || [],
      attendanceRate: 98.2,
      feeStatus: 'Overdue'
    };

    setStudents(prev => [studentWithMeta, ...prev]);
    addAuditLog('CREATE', 'Student Directory', nextId);

    // Also link the new mock guardian
    const newGuardian: Guardian = {
      id: `guard-${Date.now()}`,
      userId: `user-guard-${Date.now()}`,
      name: newStudent.guardianName || 'Guardian',
      email: newStudent.guardianEmail || 'guardian@mail.com',
      phone: newStudent.guardianPhone || '+1',
      relationship: newStudent.guardianRelationship || 'Parent',
      contactInfo: 'Primary Residence Address',
      studentIds: [nextId],
      emergencyContact: true
    };
    setGuardians(prev => [newGuardian, ...prev]);
  };

  const handleEditStudent = (edited: Student) => {
    setStudents(prev => prev.map(s => s.id === edited.id ? edited : s));
    addAuditLog('UPDATE', 'Student Profile', edited.id);
  };

  const handleDeleteStudent = (id: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
    addAuditLog('DELETE', 'Student Record', id);
  };

  const handleDeleteMultipleStudents = (ids: string[]) => {
    setStudents(prev => prev.filter(s => !ids.includes(s.id)));
    ids.forEach(id => addAuditLog('DELETE', 'Bulk Student Record', id));
  };

  // Mutators: Teachers Staff
  const handleAddTeacher = (newT: any) => {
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
    setTeachers(prev => [teacherWithMeta, ...prev]);
    addAuditLog('CREATE', 'Teacher Directory', nextId);
  };

  const handleEditTeacher = (edited: Teacher) => {
    setTeachers(prev => prev.map(t => t.id === edited.id ? edited : t));
    addAuditLog('UPDATE', 'Teacher Profile', edited.id);
  };

  const handleDeleteTeacher = (id: string) => {
    setTeachers(prev => prev.filter(t => t.id !== id));
    addAuditLog('DELETE', 'Teacher Record', id);
  };

  // Mutators: Academics Classes
  const handleAddClass = (newC: Omit<ClassSection, 'id' | 'studentIds'>) => {
    const nextId = `class-${Date.now()}`;
    setClasses(prev => [...prev, { ...newC, id: nextId, studentIds: [] }]);
    addAuditLog('CREATE', 'Class Division', nextId);
  };

  const handleDeleteClass = (id: string) => {
    setClasses(prev => prev.filter(c => c.id !== id));
    addAuditLog('DELETE', 'Class Division', id);
  };

  // Mutators: Finance Receipts
  const handleRecordPayment = (invoiceId: string, amount: number, method: string) => {
    setInvoices(prev => prev.map(inv => {
      if (inv.id === invoiceId) {
        const nextPaid = inv.paidAmount + amount;
        const nextBal = Math.max(0, inv.amount - nextPaid);
        return {
          ...inv,
          paidAmount: nextPaid,
          balance: nextBal,
          status: nextBal === 0 ? 'Paid' : 'Partial'
        };
      }
      return inv;
    }));
    addAuditLog('UPDATE', `Invoice Payment via ${method}`, invoiceId);
  };

  const handleAddInvoice = (newInv: FeeInvoice) => {
    setInvoices(prev => [`inv-${Date.now()}`, ...prev]);
    addAuditLog('CREATE', 'Fee Invoice', `inv-${Date.now()}`);
  };

  // Mutators: Communications notices
  const handleAddAnnouncement = (newAnn: Omit<Announcement, 'id' | 'date'>) => {
    const nextId = `ann-${Date.now()}`;
    const annWithMeta: Announcement = {
      ...newAnn,
      id: nextId,
      date: new Date().toLocaleDateString()
    };
    setAnnouncements(prev => [annWithMeta, ...prev]);
    addAuditLog('CREATE', 'Announcement notice', nextId);
  };

  const handleSendMessage = (newMsg: Omit<SecureMessage, 'id' | 'timestamp' | 'status'>) => {
    const nextId = `msg-${Date.now()}`;
    const msgWithMeta: SecureMessage = {
      ...newMsg,
      id: nextId,
      timestamp: new Date().toLocaleTimeString(),
      status: 'Sent'
    };
    setMessages(prev => [msgWithMeta, ...prev]);
    addAuditLog('CREATE', 'Message Thread sent', nextId);
  };

  // Mutators: System rollover elevating cohorts G1 to G12
  const handleSystemRollover = () => {
    setStudents(prev => prev.map(s => {
      if (s.gradeLevel === 'Grade 12') {
        return { ...s, status: 'Graduated' };
      }
      // elevate simple mapping
      const match = s.gradeLevel.match(/\d+/);
      if (match) {
        const nextGrade = parseInt(match[0]) + 1;
        return { ...s, gradeLevel: `Grade ${nextGrade}` };
      }
      return s;
    }));
    addAuditLog('UPDATE', 'Cohort Year Academic Rollover', 'ROLLOVER-SEQUENCE');
  };

  const handleClearLogs = () => {
    setAuditLogs([]);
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
      />

      {/* 2. Main content area offset by sidebar width (60rem/15rem/240px) */}
      <div className="flex-1 flex flex-col md:pl-60">
        
        {/* Persistent top bar */}
        <Header
          userRole={userRole}
          setUserRole={setUserRole}
          onSearch={(q) => setGlobalSearchQuery(q)}
        />

        {/* Scrollable primary workshop panel content viewport */}
        <main className="flex-1 p-6 space-y-6 max-w-7xl w-full mx-auto" id="main-content">
          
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
            />
          )}

          {currentModule === 'profile' && (
            <SchoolProfile
              profile={schoolProfile}
              onUpdateProfile={(updated) => {
                setSchoolProfile(updated);
                addAuditLog('UPDATE', 'School Profile details', 'SCHOOL-INFO');
              }}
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
            />
          )}

          {currentModule === 'calendar' && (
            <div className="bg-navy-800 border border-navy-600 rounded-2xl p-6 space-y-4">
              <h3 className="font-serif text-lg font-bold text-white">Academic Calendar & Scheduling Registry</h3>
              <p className="text-xs text-slate-300">
                View of scheduled exams, athletics sports events, public holidays, and PTA assemblies.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {schoolProfile.events.map(event => (
                  <div key={event.id} className="p-4 bg-navy-900 rounded-xl border border-navy-600/40 flex items-start gap-4">
                    <div className="p-2 bg-gold-400/10 text-gold-400 rounded-lg text-center font-mono w-14">
                      <span className="text-[10px] block font-bold uppercase">{new Date(event.date).toLocaleDateString([], { month: 'short' })}</span>
                      <span className="text-lg font-bold">{new Date(event.date).getDate()}</span>
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-white text-sm">{event.title}</h4>
                      <p className="text-xs text-slate-400 mt-1">Location: {event.location} | Time: {event.startTime} - {event.endTime}</p>
                      <span className="inline-block mt-2 text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-navy-700 text-slate-300 border border-navy-600">
                        {event.category} Event
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentModule === 'settings' && (
            <SystemModule
              auditLogs={auditLogs}
              onRollover={handleSystemRollover}
              onClearLogs={handleClearLogs}
            />
          )}

        </main>
      </div>

      {/* 3. Floating persistent Gemini AI assistance helper widget */}
      <GeminiChatbot />
    </div>
  );
}
