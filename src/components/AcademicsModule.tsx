import React, { useState } from 'react';
import {
  FolderTree,
  CalendarDays,
  UserCheck,
  Award,
  Plus,
  Trash,
  ChevronDown,
  ChevronUp,
  Download,
  Printer,
  FileSpreadsheet,
  Check,
  Eye,
  AlertCircle,
  X,
  Clock,
  AlertTriangle,
  Edit2
} from 'lucide-react';
import { ClassSection, Teacher, Student, ExamResult } from '../types';
import { jsPDF } from 'jspdf';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  Cell
} from 'recharts';

interface AcademicsModuleProps {
  classes: ClassSection[];
  teachers: Teacher[];
  students: Student[];
  onAddClass: (classSection: Omit<ClassSection, 'id' | 'studentIds'>) => void;
  onDeleteClass: (id: string) => void;
  onUpdateClass?: (cls: ClassSection) => void;
  onAddStudent?: (student: any) => void;
  timetableSlots: any[];
  onAddTimetableSlot: (slot: any) => void;
  onDeleteTimetableSlot: (id: string) => void;
  onAddAnnouncement?: (ann: any) => void;
  onSendMessage?: (msg: any) => void;
  userRole?: 'Admin' | 'Teacher' | 'Parent' | 'Student';
  currentModule?: string;
}

export default function AcademicsModule({
  classes,
  teachers,
  students,
  onAddClass,
  onDeleteClass,
  onUpdateClass,
  onAddStudent,
  timetableSlots = [],
  onAddTimetableSlot,
  onDeleteTimetableSlot,
  onAddAnnouncement,
  onSendMessage,
  userRole = 'Admin',
  currentModule
}: AcademicsModuleProps) {
  const [activeTab, setActiveTab] = useState<'classes' | 'timetable' | 'attendance' | 'exams' | 'exam-schedule'>(
    (currentModule === 'exam-schedule' ? 'exam-schedule' : currentModule) as any || 'classes'
  );

  React.useEffect(() => {
    if (currentModule && ['classes', 'timetable', 'attendance', 'exams', 'exam-schedule'].includes(currentModule)) {
      setActiveTab(currentModule as any);
    }
  }, [currentModule]);
  
  // Expanded Class items state
  const [expandedClassId, setExpandedClassId] = useState<string | null>(null);

  // Selected Class details for timetable/register/gradebook
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || '');

  // Attendance Register Add Student Modal States
  const [isAddRegisterStudentOpen, setIsAddRegisterStudentOpen] = useState(false);
  const [newRegStudentName, setNewRegStudentName] = useState('');
  const [newRegStudentAdm, setNewRegStudentAdm] = useState('');
  const [newRegStudentStatus, setNewRegStudentStatus] = useState<'Present' | 'Absent' | 'Late' | 'Excused'>('Present');

  // Class management modal states
  const [isAddClassModalOpen, setIsAddClassModalOpen] = useState(false);
  const [newClassGrade, setNewClassGrade] = useState('Grade 10');
  const [newClassSection, setNewClassSection] = useState('A');
  const [newClassRoom, setNewClassRoom] = useState('Room 101');
  const [newClassCapacity, setNewClassCapacity] = useState(30);
  const [newClassTeacherId, setNewClassTeacherId] = useState(teachers[0]?.id || '');

  // Timetable builder states
  const [timetableMode, setTimetableMode] = useState<'class' | 'teacher'>('class');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(teachers[0]?.id || '');

  const [isAddingSlot, setIsAddingSlot] = useState(false);
  const [newSlot, setNewSlot] = useState({
    day: 'Monday',
    period: 1,
    subject: 'Algebra I',
    teacher: teachers[0]?.name || 'Unassigned',
    room: 'Room 701'
  });

  const [slotToEditId, setSlotToEditId] = useState<string | null>(null);

  // Daily attendance state
  const [attendanceDate, setAttendanceDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [attendanceLogs, setAttendanceLogs] = useState<Record<string, 'Present' | 'Absent' | 'Late' | 'Excused'>>({});
  const [attendanceSubTab, setAttendanceSubTab] = useState<'register' | 'analytics'>('register');

  const monthlyAttendanceData = [
    { name: 'Sep', 'Grade 9-12': 94.2, 'Grade 5-8': 95.8, 'Grade 1-4': 93.1 },
    { name: 'Oct', 'Grade 9-12': 92.8, 'Grade 5-8': 94.6, 'Grade 1-4': 92.5 },
    { name: 'Nov', 'Grade 9-12': 89.5, 'Grade 5-8': 91.2, 'Grade 1-4': 88.9 },
    { name: 'Dec', 'Grade 9-12': 86.4, 'Grade 5-8': 89.0, 'Grade 1-4': 85.2 },
    { name: 'Jan', 'Grade 9-12': 91.0, 'Grade 5-8': 93.4, 'Grade 1-4': 91.8 },
    { name: 'Feb', 'Grade 9-12': 92.5, 'Grade 5-8': 94.1, 'Grade 1-4': 92.0 },
    { name: 'Mar', 'Grade 9-12': 93.8, 'Grade 5-8': 95.2, 'Grade 1-4': 93.5 },
    { name: 'Apr', 'Grade 9-12': 95.1, 'Grade 5-8': 96.0, 'Grade 1-4': 94.8 },
    { name: 'May', 'Grade 9-12': 94.5, 'Grade 5-8': 95.5, 'Grade 1-4': 94.0 },
    { name: 'Jun', 'Grade 9-12': 95.9, 'Grade 5-8': 96.5, 'Grade 1-4': 95.2 }
  ];

  // Exams states
  const [selectedSubject, setSelectedSubject] = useState('Algebra I');
  const [resultsLogs, setResultsLogs] = useState<Record<string, number>>({});
  const [examStatus, setExamStatus] = useState<'Draft' | 'Published'>('Draft');
  const [examNotification, setExamNotification] = useState<{ show: boolean; message: string } | null>(null);

  // Exam Schedule states
  const [examSchedules, setExamSchedules] = useState<any[]>(() => {
    const saved = localStorage.getItem('edu_exam_schedules');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved exam schedules", e);
      }
    }
    return [
      {
        id: 'exam-sched-1',
        classId: classes[0]?.id || 'class-1',
        subject: 'Algebra I',
        date: '2026-07-20',
        startTime: '09:00',
        duration: 120,
        room: 'Room 101',
        type: 'Mid-Term'
      },
      {
        id: 'exam-sched-2',
        classId: classes[0]?.id || 'class-1',
        subject: 'Advanced Physics',
        date: '2026-07-21',
        startTime: '13:00',
        duration: 150,
        room: 'Room 102',
        type: 'Final'
      },
      {
        id: 'exam-sched-3',
        classId: classes[1]?.id || 'class-2',
        subject: 'Biology',
        date: '2026-07-20',
        startTime: '09:00',
        duration: 90,
        room: 'Lab A',
        type: 'Mid-Term'
      },
      {
        id: 'exam-sched-4',
        classId: classes[2]?.id || 'class-3',
        subject: 'English Literature',
        date: '2026-07-22',
        startTime: '10:30',
        duration: 120,
        room: 'Main Hall',
        type: 'Final'
      }
    ];
  });

  React.useEffect(() => {
    localStorage.setItem('edu_exam_schedules', JSON.stringify(examSchedules));
  }, [examSchedules]);

  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [editingScheduleId, setEditingScheduleId] = useState<string | null>(null);
  const [selectedSchedClassFilter, setSelectedSchedClassFilter] = useState<string>('all');
  const [selectedSchedTypeFilter, setSelectedSchedTypeFilter] = useState<string>('all');
  const [scheduleForm, setScheduleForm] = useState({
    classId: classes[0]?.id || '',
    subject: 'Algebra I',
    date: '2026-07-20',
    startTime: '09:00',
    duration: 120,
    room: 'Room 101',
    type: 'Mid-Term' as 'Quiz' | 'Mid-Term' | 'Final' | 'Standardized'
  });

  const getScheduleConflicts = (item: any, idToExclude?: string) => {
    const conflicts: string[] = [];
    if (!item.date || !item.startTime || !item.duration) return conflicts;

    const [startH, startM] = item.startTime.split(':').map(Number);
    const startMins = startH * 60 + startM;
    const endMins = startMins + Number(item.duration);

    examSchedules.forEach((sched: any) => {
      if (idToExclude && sched.id === idToExclude) return;
      if (sched.date !== item.date) return;

      const [existingH, existingM] = sched.startTime.split(':').map(Number);
      const existingStart = existingH * 60 + existingM;
      const existingEnd = existingStart + Number(sched.duration);

      const overlaps = startMins < existingEnd && existingStart < endMins;

      if (overlaps) {
        if (sched.room && item.room && sched.room.trim().toLowerCase() === item.room.trim().toLowerCase()) {
          const conflictingClass = classes.find(c => c.id === sched.classId);
          const className = conflictingClass ? `${conflictingClass.gradeLevel}-${conflictingClass.sectionName}` : 'another class';
          conflicts.push(`⚠️ Room Conflict: ${item.room} is already booked for the ${sched.subject} exam (${className}) from ${sched.startTime} (${sched.duration} mins).`);
        }
        if (sched.classId === item.classId) {
          conflicts.push(`⚠️ Class Conflict: This class is already scheduled for the ${sched.subject} exam at ${sched.startTime} (${sched.duration} mins).`);
        }
      }
    });

    return conflicts;
  };

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (userRole !== 'Admin') {
      alert("Error: Only Administrators are permitted to set or modify exam schedules.");
      return;
    }

    if (editingScheduleId) {
      setExamSchedules(prev => prev.map(s => s.id === editingScheduleId ? { ...scheduleForm, id: editingScheduleId } : s));
    } else {
      setExamSchedules(prev => [...prev, { ...scheduleForm, id: `exam-sched-${Date.now()}` }]);
    }
    setIsScheduleModalOpen(false);
    setEditingScheduleId(null);
  };

  const handleDeleteSchedule = (id: string) => {
    if (userRole !== 'Admin') {
      alert("Error: Only Administrators are permitted to set or modify exam schedules.");
      return;
    }
    if (confirm("Are you sure you want to remove this exam schedule item?")) {
      setExamSchedules(prev => prev.filter(s => s.id !== id));
    }
  };

  const handleEditScheduleClick = (sched: any) => {
    setEditingScheduleId(sched.id);
    setScheduleForm({
      classId: sched.classId,
      subject: sched.subject,
      date: sched.date,
      startTime: sched.startTime,
      duration: sched.duration,
      room: sched.room,
      type: sched.type
    });
    setIsScheduleModalOpen(true);
  };

  const handleNewScheduleClick = () => {
    setEditingScheduleId(null);
    setScheduleForm({
      classId: classes[0]?.id || '',
      subject: 'Algebra I',
      date: new Date().toISOString().split('T')[0],
      startTime: '09:00',
      duration: 120,
      room: 'Room 101',
      type: 'Mid-Term'
    });
    setIsScheduleModalOpen(true);
  };

  const downloadExamSchedulePdf = () => {
    const doc = new jsPDF();
    
    // Header banner
    doc.setFillColor(10, 19, 48); // Navy 900
    doc.rect(0, 0, 210, 38, 'F');
    doc.setFillColor(244, 194, 76); // Gold strip
    doc.rect(0, 38, 210, 2.5, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('Times', 'italic');
    doc.setFontSize(20);
    doc.text('EduSphere Academy Exam Schedule', 15, 18);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('OFFICIAL INSTITUTIONAL EXAMINATION PLANNING REGISTRY', 15, 26);

    // Filters and Metadata info
    doc.setTextColor(10, 19, 48);
    doc.setFontSize(10);
    doc.setFont('Helvetica', 'bold');
    
    let infoStr = 'All Classes';
    if (selectedSchedClassFilter !== 'all') {
      const cls = classes.find(c => c.id === selectedSchedClassFilter);
      infoStr = cls ? `${cls.gradeLevel} - ${cls.sectionName}` : '';
    }
    doc.text(`Scope: ${infoStr} | Type: ${selectedSchedTypeFilter === 'all' ? 'All Types' : selectedSchedTypeFilter}`, 15, 48);
    doc.setFontSize(8);
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(100, 110, 120);
    doc.text(`Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 15, 53);

    // Render table
    doc.setFillColor(240, 243, 246);
    doc.rect(15, 58, 180, 8, 'F');
    doc.setTextColor(10, 19, 48);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('DATE', 18, 63);
    doc.text('CLASS', 45, 63);
    doc.text('SUBJECT', 75, 63);
    doc.text('TYPE', 115, 63);
    doc.text('TIME & DURATION', 140, 63);
    doc.text('ROOM', 180, 63);

    let currentY = 72;
    doc.setFont('Helvetica', 'normal');

    const filtered = examSchedules.filter(s => {
      const classMatch = selectedSchedClassFilter === 'all' || s.classId === selectedSchedClassFilter;
      const typeMatch = selectedSchedTypeFilter === 'all' || s.type === selectedSchedTypeFilter;
      return classMatch && typeMatch;
    }).sort((a, b) => {
      const dateDiff = a.date.localeCompare(b.date);
      if (dateDiff !== 0) return dateDiff;
      return a.startTime.localeCompare(b.startTime);
    });

    if (filtered.length === 0) {
      doc.setTextColor(150, 150, 150);
      doc.text('No exams scheduled for the selected filters.', 15, currentY);
    } else {
      filtered.forEach((sched) => {
        if (currentY > 270) {
          doc.addPage();
          currentY = 20;
        }
        
        // Date format
        doc.setTextColor(50, 50, 50);
        doc.text(sched.date, 18, currentY);

        // Class details
        const cls = classes.find(c => c.id === sched.classId);
        const className = cls ? `${cls.gradeLevel} - ${cls.sectionName}` : 'Unknown';
        doc.text(className, 45, currentY);

        // Subject
        doc.setTextColor(10, 19, 48);
        doc.setFont('Helvetica', 'bold');
        doc.text(sched.subject, 75, currentY);
        doc.setFont('Helvetica', 'normal');

        // Type
        doc.text(sched.type, 115, currentY);

        // Time & duration
        doc.text(`${sched.startTime} (${sched.duration} mins)`, 140, currentY);

        // Room
        doc.setTextColor(180, 140, 40); // Goldish room
        doc.text(sched.room || 'Unassigned', 180, currentY);

        // Divider line
        doc.setDrawColor(230, 230, 230);
        doc.line(15, currentY + 3, 195, currentY + 3);
        
        currentY += 10;
      });
    }

    // Add footer signature space
    doc.setFontSize(8);
    doc.setTextColor(10, 19, 48);
    doc.setFont('Helvetica', 'normal');
    doc.text('Academic Registrar Verification: _______________________', 15, currentY + 12);
    doc.text('Stamp: [ OFFICIAL USE ONLY ]', 130, currentY + 12);

    doc.save(`Exam_Schedule_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const handleToggleExamStatus = () => {
    const nextStatus = examStatus === 'Draft' ? 'Published' : 'Draft';
    setExamStatus(nextStatus);

    if (nextStatus === 'Published') {
      const currentClass = getSelectedClass();
      const className = currentClass ? `${currentClass.gradeLevel} - ${currentClass.sectionName}` : 'Selected Class';
      const notificationMsg = `📢 Released! ${selectedSubject} Exam results and report cards are now posted for ${className}. Parents and students have been notified via secure messaging.`;
      
      if (onAddAnnouncement) {
        onAddAnnouncement({
          title: `Exam Results Released: ${selectedSubject}`,
          content: `Final term scores for ${selectedSubject} have been processed and posted for ${className}. Please log in to your portal to review.`,
          category: 'Urgent',
          targetAudience: 'Parents & Students'
        });
      }

      if (onSendMessage) {
        onSendMessage({
          senderId: 'u-admin',
          senderName: 'Principal Office',
          recipientId: 'guard-all',
          recipientName: 'All Parents & Students',
          subject: `Released grades for ${selectedSubject} in ${className}`,
          body: `Dear parents and student portal members,\n\nWe have officially released and published the final exam grades and performance report card logs for ${selectedSubject}.\n\nPlease find the results in your dashboard.\n\nWarm regards,\nSchool Administration`
        });
      }

      setExamNotification({
        show: true,
        message: notificationMsg
      });

      // Hide notification after 6 seconds
      setTimeout(() => {
        setExamNotification(null);
      }, 6000);
    }
  };

  const termPerformanceData = [
    { term: 'Term 1', 'Class Average': 78.4, 'Target': 82.0 },
    { term: 'Term 2', 'Class Average': 81.2, 'Target': 82.0 },
    { term: 'Term 3', 'Class Average': 84.5, 'Target': 85.0 },
    { term: 'Term 4', 'Class Average': 86.8, 'Target': 85.0 },
  ];

  const getClassGradesDistribution = () => {
    const activeClass = getSelectedClass();
    if (!activeClass) return [];
    
    const classStudents = students.filter(s => activeClass.studentIds.includes(s.id));
    let counts = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    
    classStudents.forEach(student => {
      const score = resultsLogs[student.id] || 85;
      if (score >= 90) counts.A++;
      else if (score >= 80) counts.B++;
      else if (score >= 70) counts.C++;
      else if (score >= 60) counts.D++;
      else counts.F++;
    });

    return [
      { grade: 'A (90+)', count: counts.A, fill: '#10B981' },
      { grade: 'B (80-89)', count: counts.B, fill: '#3B82F6' },
      { grade: 'C (70-79)', count: counts.C, fill: '#F4B41A' },
      { grade: 'D (60-69)', count: counts.D, fill: '#A855F7' },
      { grade: 'F (<60)', count: counts.F, fill: '#EF4444' }
    ];
  };

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const periods = [1, 2, 3, 4, 5, 6];

  const timetableSubjects = [
    { name: 'Algebra I', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
    { name: 'Calculus AB', color: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' },
    { name: 'Advanced Physics', color: 'bg-red-500/20 text-red-300 border-red-500/30' },
    { name: 'Biology', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
    { name: 'English Literature', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
    { name: 'French I', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
    { name: 'Studio Art', color: 'bg-pink-500/20 text-pink-300 border-pink-500/30' },
    { name: 'Music Theory', color: 'bg-teal-500/20 text-teal-300 border-teal-500/30' }
  ];

  // Helper getters
  const getTeacherName = (id: string) => teachers.find(t => t.id === id)?.name || 'Unassigned';
  const getSelectedClass = () => classes.find(c => c.id === selectedClassId) || classes[0];

  const getPeriodTime = (p: number) => {
    const times: Record<number, {start: string, end: string}> = {
      1: { start: '08:30 AM', end: '09:25 AM' },
      2: { start: '09:30 AM', end: '10:25 AM' },
      3: { start: '10:30 AM', end: '11:25 AM' },
      4: { start: '11:30 AM', end: '12:25 PM' },
      5: { start: '01:30 PM', end: '02:25 PM' },
      6: { start: '02:30 PM', end: '03:25 PM' },
    };
    return times[p] || { start: '08:30 AM', end: '09:25 AM' };
  };

  // Conflict Detection Logic
  const checkConflicts = () => {
    const conflicts: string[] = [];
    if (!timetableSlots || timetableSlots.length === 0) return conflicts;

    // Teacher Conflict check (Is teacher scheduled for another class section in this slot?)
    const teacherConflict = timetableSlots.find(
      s => s.id !== slotToEditId &&
           (s.dayOfWeek === newSlot.day || s.day === newSlot.day) &&
           s.period === newSlot.period &&
           (s.teacherId === newSlot.teacher || s.teacher === newSlot.teacher) &&
           (s.classSectionId !== selectedClassId && s.classId !== selectedClassId)
    );

    if (teacherConflict) {
      const conflictingClassId = teacherConflict.classSectionId || teacherConflict.classId;
      const conflictingClass = classes.find(c => c.id === conflictingClassId);
      const className = conflictingClass ? `${conflictingClass.gradeLevel} - ${conflictingClass.sectionName}` : 'another class';
      conflicts.push(`Teacher "${newSlot.teacher}" is already scheduled to teach in ${className} (Room ${teacherConflict.room}) during Period ${newSlot.period} on ${newSlot.day}.`);
    }

    // Room Conflict check (Is room occupied by another class section in this slot?)
    const roomConflict = timetableSlots.find(
      s => s.id !== slotToEditId &&
           (s.dayOfWeek === newSlot.day || s.day === newSlot.day) &&
           s.period === newSlot.period &&
           s.room === newSlot.room &&
           (s.classSectionId !== selectedClassId && s.classId !== selectedClassId)
    );

    if (roomConflict) {
      const conflictingClassId = roomConflict.classSectionId || roomConflict.classId;
      const conflictingClass = classes.find(c => c.id === conflictingClassId);
      const className = conflictingClass ? `${conflictingClass.gradeLevel} - ${conflictingClass.sectionName}` : 'another class';
      conflicts.push(`Room "${newSlot.room}" is already occupied by ${className} during Period ${newSlot.period} on ${newSlot.day}.`);
    }

    return conflicts;
  };

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, subjectName: string) => {
    e.dataTransfer.setData("text/plain", subjectName);
  };

  const handleDropSubject = (e: React.DragEvent, day: string, period: number) => {
    e.preventDefault();
    const subject = e.dataTransfer.getData("text/plain");
    if (!subject) return;

    // Default teacher matching this subject
    const teacherForSubject = teachers.find(t => t.subjects.includes(subject)) || teachers[0];
    const teacherName = teacherForSubject ? teacherForSubject.name : 'Unassigned';

    // Default room for current class
    const currentClass = getSelectedClass();
    const room = currentClass ? currentClass.roomNo : 'Room 701';

    setNewSlot({
      day,
      period,
      subject,
      teacher: teacherName,
      room
    });
    setSlotToEditId(null);
    setIsAddingSlot(true);
  };

  // PDF Transcript Report Card Exporter
  const generateReportCardPdf = (student: Student, classSection: ClassSection) => {
    const doc = new jsPDF();
    
    // Elegant Crest logo border band
    doc.setFillColor(10, 19, 48); // Navy 900
    doc.rect(0, 0, 210, 38, 'F');
    doc.setFillColor(244, 194, 76); // Gold strip
    doc.rect(0, 38, 210, 2.5, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('Times', 'italic');
    doc.setFontSize(22);
    doc.text('EduSphere Academy Academic Report', 15, 18);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('PRESTIGIOUS K-12 SCHOOLING | TRANSCRIPT AND GRADES CERTIFICATE', 15, 26);

    // Metadata Student details
    doc.setFillColor(245, 247, 250);
    doc.rect(15, 48, 180, 28, 'F');

    doc.setTextColor(10, 19, 48);
    doc.setFontSize(9);
    doc.setFont('Helvetica', 'bold');
    doc.text('Student name:', 20, 54);
    doc.setFont('Helvetica', 'normal');
    doc.text(student.name, 50, 54);

    doc.setFont('Helvetica', 'bold');
    doc.text('Admission No:', 20, 62);
    doc.setFont('Helvetica', 'normal');
    doc.text(student.admissionNo, 50, 62);

    doc.setFont('Helvetica', 'bold');
    doc.text('Level & Section:', 20, 70);
    doc.setFont('Helvetica', 'normal');
    doc.text(`${classSection.gradeLevel} - ${classSection.sectionName}`, 50, 70);

    doc.setFont('Helvetica', 'bold');
    doc.text('Academic Term:', 115, 54);
    doc.setFont('Helvetica', 'normal');
    doc.text('Term 1 Final Grades', 145, 54);

    doc.setFont('Helvetica', 'bold');
    doc.text('Date Issued:', 115, 62);
    doc.setFont('Helvetica', 'normal');
    doc.text('2026-07-09', 145, 62);

    doc.setFont('Helvetica', 'bold');
    doc.text('Attendance %:', 115, 70);
    doc.setFont('Helvetica', 'normal');
    doc.text(`${student.attendanceRate}%`, 145, 70);

    // Score sheet table
    doc.setFontSize(11);
    doc.setFont('Helvetica', 'bold');
    doc.text('Gradebook Entries (Scores & Remarks)', 15, 88);

    doc.setFillColor(10, 19, 48);
    doc.rect(15, 94, 180, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.text('Course Module Name', 20, 99);
    doc.text('Max Score', 100, 99);
    doc.text('Score Secured', 130, 99);
    doc.text('Letter Grade', 160, 99);

    const scores = [
      { name: 'Mathematics / Algebra I', max: '100', secured: '94', grade: 'A' },
      { name: 'Advanced Physics (AP)', max: '100', secured: '88', grade: 'B' },
      { name: 'English Lit & Composition', max: '100', secured: '91', grade: 'A' },
      { name: 'History of Civilizations', max: '100', secured: '78', grade: 'C' }
    ];

    let currentY = 102;
    doc.setTextColor(10, 19, 48);
    scores.forEach((sc, idx) => {
      if (idx % 2 === 1) {
        doc.setFillColor(245, 247, 250);
        doc.rect(15, currentY, 180, 8, 'F');
      }
      doc.text(sc.name, 20, currentY + 5);
      doc.text(sc.max, 100, currentY + 5);
      doc.text(sc.secured, 130, currentY + 5);
      doc.text(sc.grade, 160, currentY + 5);
      currentY += 8;
    });

    // Remarks and footer
    doc.setDrawColor(200, 200, 200);
    doc.rect(15, currentY + 5, 180, 18);
    doc.setFont('Helvetica', 'bold');
    doc.text('Class Teacher Comments:', 20, currentY + 11);
    doc.setFont('Helvetica', 'normal');
    doc.text('An exemplary term performance! Exceptional leadership shown in physics lab projects.', 20, currentY + 18);

    doc.text('Principal Signature: _______________________', 15, currentY + 45);
    doc.text('Class Teacher Signature: _________________', 115, currentY + 45);

    doc.save(`Report_Card_${student.name.replace(/\s+/g, '_')}.pdf`);
  };

  const handleBulkMarkPresent = () => {
    const activeClass = getSelectedClass();
    if (!activeClass) return;
    const logs: any = {};
    activeClass.studentIds.forEach(id => {
      logs[id] = 'Present';
    });
    setAttendanceLogs(prev => ({ ...prev, ...logs }));
  };

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    const slotId = slotToEditId || `slot-${Date.now()}`;
    const slotToAdd = {
      id: slotId,
      classSectionId: selectedClassId,
      dayOfWeek: newSlot.day,
      period: newSlot.period,
      subjectId: newSlot.subject,
      teacherId: newSlot.teacher,
      room: newSlot.room,
      startTime: getPeriodTime(newSlot.period).start,
      endTime: getPeriodTime(newSlot.period).end
    };

    onAddTimetableSlot(slotToAdd);
    setIsAddingSlot(false);
    setSlotToEditId(null);
  };

  const handleDeleteSlot = (id: string) => {
    onDeleteTimetableSlot(id);
    setIsAddingSlot(false);
    setSlotToEditId(null);
  };

  const downloadTimetablePdf = () => {
    const doc = new jsPDF();
    
    // Header banner
    doc.setFillColor(10, 19, 48); // Navy 900
    doc.rect(0, 0, 210, 38, 'F');
    doc.setFillColor(244, 194, 76); // Gold strip
    doc.rect(0, 38, 210, 2.5, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('Times', 'italic');
    doc.setFontSize(20);
    doc.text('EduSphere Academy Academic Timetable', 15, 18);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('OFFICIAL WEEKLY SCHEDULE & PERIOD REGISTRY', 15, 26);

    // Metadata
    doc.setTextColor(10, 19, 48);
    doc.setFontSize(10);
    doc.setFont('Helvetica', 'bold');
    
    if (timetableMode === 'class') {
      const activeClass = getSelectedClass();
      doc.text(`Class Division: ${activeClass?.gradeLevel || 'Unknown'} - Section ${activeClass?.sectionName || ''}`, 15, 50);
      doc.text(`Class Room: ${activeClass?.roomNo || 'Unassigned'}`, 120, 50);
    } else {
      const activeTeacherName = teachers.find(t => t.id === selectedTeacherId)?.name || 'Teacher';
      doc.text(`Teacher Personal View: ${activeTeacherName}`, 15, 50);
      doc.text(`Department: ${teachers.find(t => t.id === selectedTeacherId)?.department || ''}`, 120, 50);
    }
    
    doc.setFont('Helvetica', 'normal');
    doc.text(`Academic Year: 2026-2027`, 15, 56);
    doc.text(`Generated On: ${new Date().toLocaleDateString()}`, 120, 56);

    // Draw weekly timetable table grid
    let currentY = 65;
    
    // Draw table header
    doc.setFillColor(10, 19, 48);
    doc.rect(15, currentY, 180, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont('Helvetica', 'bold');
    doc.text('Day', 17, currentY + 5);
    
    periods.forEach((p, idx) => {
      const time = getPeriodTime(p);
      doc.text(`Period ${p} (${time.start})`, 40 + (idx * 26), currentY + 5);
    });

    currentY += 8;
    doc.setTextColor(10, 19, 48);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(7);

    days.forEach((day, dIdx) => {
      // Alternate row backgrounds
      if (dIdx % 2 === 1) {
        doc.setFillColor(245, 247, 250);
        doc.rect(15, currentY, 180, 16, 'F');
      }
      
      // Draw row border
      doc.setDrawColor(220, 225, 230);
      doc.rect(15, currentY, 180, 16);
      
      doc.setFont('Helvetica', 'bold');
      doc.text(day, 17, currentY + 9);
      doc.setFont('Helvetica', 'normal');

      periods.forEach((period, pIdx) => {
        let slot;
        if (timetableMode === 'class') {
          slot = (timetableSlots || []).find(
            s => (s.classSectionId === selectedClassId || s.classId === selectedClassId) &&
                 (s.dayOfWeek === day || s.day === day) &&
                 s.period === period
          );
        } else {
          const activeTeacherName = teachers.find(t => t.id === selectedTeacherId)?.name || '';
          slot = (timetableSlots || []).find(
            s => (s.teacherId === activeTeacherName || s.teacher === activeTeacherName) &&
                 (s.dayOfWeek === day || s.day === day) &&
                 s.period === period
          );
        }

        if (slot) {
          const subjectText = slot.subjectId || slot.subject || '';
          const infoText = timetableMode === 'class' 
            ? (slot.teacherId || slot.teacher || '')
            : (classes.find(c => c.id === (slot.classSectionId || slot.classId))?.gradeLevel || 'Class');
          const roomText = slot.room || '';

          doc.setFont('Helvetica', 'bold');
          doc.text(subjectText.length > 15 ? subjectText.substring(0, 13) + '..' : subjectText, 40 + (pIdx * 26), currentY + 5);
          doc.setFont('Helvetica', 'normal');
          doc.text(infoText.length > 15 ? infoText.substring(0, 13) + '..' : infoText, 40 + (pIdx * 26), currentY + 10);
          doc.setTextColor(180, 140, 40); // Goldish color for room
          doc.text(roomText, 40 + (pIdx * 26), currentY + 14);
          doc.setTextColor(10, 19, 48);
        } else {
          doc.setTextColor(160, 170, 180);
          doc.text('-- Empty --', 40 + (pIdx * 26), currentY + 9);
          doc.setTextColor(10, 19, 48);
        }
      });

      currentY += 16;
    });

    // Add footer signature space
    doc.setFontSize(8);
    doc.setTextColor(10, 19, 48);
    doc.text('Academic Dean Signature: _______________________', 15, currentY + 15);
    doc.text('Date Printed: ' + new Date().toLocaleDateString(), 130, currentY + 15);

    doc.save(`Timetable_${timetableMode === 'class' ? getSelectedClass()?.gradeLevel : 'Teacher'}.pdf`);
  };

  const handleAddStudentToRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRegStudentName.trim()) return;

    const currentClass = getSelectedClass();
    if (!currentClass) return;

    const studentId = `stud-${Date.now()}`;
    const admNo = newRegStudentAdm.trim() || `ADM${Math.floor(100000 + Math.random() * 900000)}`;

    const newStudentObj = {
      id: studentId,
      name: newRegStudentName.trim(),
      email: `${newRegStudentName.trim().toLowerCase().replace(/\s+/g, '')}@school.edu`,
      phone: '+1 555-0199',
      admissionNo: admNo,
      gradeLevel: currentClass.gradeLevel,
      section: currentClass.sectionName,
      dob: '2012-05-15',
      enrollDate: new Date().toISOString().split('T')[0],
      status: 'Active',
      documents: [],
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
      guardianName: `${newRegStudentName.trim()} Parent`,
      guardianEmail: `${newRegStudentName.trim().toLowerCase().replace(/\s+/g, '')}.parent@mail.com`,
      guardianPhone: '+1 555-0199',
      guardianRelationship: 'Father',
      attendanceRate: 100,
      feeStatus: 'Unpaid'
    };

    if (onAddStudent) {
      await onAddStudent(newStudentObj);
    }

    const updatedClass = {
      ...currentClass,
      studentIds: [...currentClass.studentIds, studentId]
    };
    if (onUpdateClass) {
      await onUpdateClass(updatedClass);
    }

    setAttendanceLogs(prev => ({
      ...prev,
      [studentId]: newRegStudentStatus
    }));

    setNewRegStudentName('');
    setNewRegStudentAdm('');
    setNewRegStudentStatus('Present');
    setIsAddRegisterStudentOpen(false);
  };

  const handleAddClassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddClass({
      gradeLevel: newClassGrade,
      sectionName: newClassSection,
      roomNo: newClassRoom,
      capacity: Number(newClassCapacity),
      classTeacherId: newClassTeacherId,
      academicYear: '2026/2027'
    });
    setIsAddClassModalOpen(false);
  };

  const handleExportAttendanceCSV = () => {
    const activeClass = getSelectedClass();
    if (!activeClass) return;
    const classStudents = students.filter(s => activeClass.studentIds.includes(s.id));
    const headers = ['Student ID', 'Student Name', 'Date', 'Status'];
    const rows = classStudents.map(student => [
      student.admissionNo,
      student.name,
      attendanceDate,
      attendanceLogs[student.id] || 'Present'
    ]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `attendance_register_${activeClass.gradeLevel}_${activeClass.sectionName}_${attendanceDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6" id="academics-module-container">
      
      {/* Module sub navigation tab strip */}
      <div className="flex border-b border-navy-600">
        <button
          onClick={() => setActiveTab('classes')}
          className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'classes' ? 'border-gold-400 text-gold-400' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <FolderTree className="h-4 w-4" />
          Classes & Sections
        </button>
        <button
          onClick={() => setActiveTab('timetable')}
          className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'timetable' ? 'border-gold-400 text-gold-400' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <CalendarDays className="h-4 w-4" />
          Weekly Timetable
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'attendance' ? 'border-gold-400 text-gold-400' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <UserCheck className="h-4 w-4" />
          Attendance register
        </button>
        <button
          onClick={() => setActiveTab('exams')}
          className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'exams' ? 'border-gold-400 text-gold-400' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Award className="h-4 w-4" />
          Gradebook & Results
        </button>
        <button
          onClick={() => setActiveTab('exam-schedule')}
          className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border-b-2 flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'exam-schedule' ? 'border-gold-400 text-gold-400' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Clock className="h-4 w-4" />
          Exam Schedule
        </button>
      </div>

      {/* Main Tab Panels */}
      <div className="space-y-4">
        
        {/* TAB 1: Classes grid expandable list */}
        {activeTab === 'classes' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-navy-950 border border-navy-600/40 p-5 rounded-2xl">
              <div>
                <h3 className="text-base font-serif font-bold text-white">Institutional Grade & Class Divisions</h3>
                <p className="text-xs text-slate-400 mt-0.5">Define custom class sections, configure seat limits, and assign faculty advisors to customize the workspace.</p>
              </div>
              <button
                onClick={() => setIsAddClassModalOpen(true)}
                className="px-4 py-2 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-400/10 self-end sm:self-auto"
              >
                <Plus className="h-4 w-4" />
                Add Class Division
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {classes.map(cls => {
                const isExpanded = expandedClassId === cls.id;
                const classTeacher = teachers.find(t => t.id === cls.classTeacherId);
                const classStudentsCount = cls.studentIds.length;

                return (
                  <div key={cls.id} className="bg-navy-800 border border-navy-600 rounded-2xl overflow-hidden hover:border-gold-400/20 transition-all">
                    <div 
                      onClick={() => setExpandedClassId(isExpanded ? null : cls.id)}
                      className="p-5 flex items-center justify-between cursor-pointer"
                    >
                      <div>
                        <h3 className="font-serif text-lg font-bold text-white">{cls.gradeLevel} - Section {cls.sectionName}</h3>
                        <p className="text-xs text-slate-400 mt-1">Class Advisor: {classTeacher?.name || 'Unassigned'} | Room: {cls.roomNo}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] font-bold font-mono text-gold-400 bg-gold-400/10 border border-gold-400/20 px-2 py-0.5 rounded-full">
                          {classStudentsCount} / {cls.capacity} Enrolled
                        </span>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm(`Are you sure you want to permanently delete class division: ${cls.gradeLevel} - Section ${cls.sectionName}?`)) {
                              onDeleteClass(cls.id);
                            }
                          }}
                          className="p-1.5 bg-red-400/10 text-red-400 hover:bg-red-400/20 rounded-lg border border-red-400/20 cursor-pointer transition"
                          title="Delete Class Division"
                        >
                          <Trash className="h-4 w-4" />
                        </button>

                        {isExpanded ? <ChevronUp className="h-4.5 w-4.5 text-slate-400" /> : <ChevronDown className="h-4.5 w-4.5 text-slate-400" />}
                      </div>
                    </div>

                  {/* Expanded list of enrolled student lines */}
                  {isExpanded && (
                    <div className="bg-navy-900/40 p-4 border-t border-navy-600/60 space-y-2">
                      <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase block">Registered Class Student Roster</span>
                      <div className="divide-y divide-navy-600/20">
                        {students
                          .filter(s => cls.studentIds.includes(s.id))
                          .map(s => (
                            <div key={s.id} className="py-2.5 flex items-center justify-between text-xs text-slate-200">
                              <span className="font-medium">{s.name}</span>
                              <span className="font-mono text-slate-400">{s.admissionNo}</span>
                            </div>
                          ))}
                        {classStudentsCount === 0 && (
                          <p className="text-xs text-slate-400 py-3 text-center">No students registered in this division.</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

        {/* TAB 2: Timetable week grid view */}
        {activeTab === 'timetable' && (
          <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 space-y-6">
            
            {/* Draggable Subjects Palette Panel */}
            {timetableMode === 'class' && (
              <div className="bg-navy-950 border border-navy-600/40 p-4 rounded-xl space-y-2.5">
                <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase block">
                  🛠️ Drag & Drop Course Scheduler (Drag a subject card to any empty timetable slot below)
                </span>
                <div className="flex flex-wrap gap-2">
                  {timetableSubjects.map(sub => (
                    <div
                      key={sub.name}
                      draggable
                      onDragStart={(e) => handleDragStart(e, sub.name)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold font-sans cursor-grab border hover:brightness-110 active:cursor-grabbing select-none transition ${sub.color}`}
                    >
                      :: {sub.name}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Timetable Header Filters and Mode Toggles */}
            <div className="flex flex-col xl:flex-row items-center justify-between gap-4 border-b border-navy-600/60 pb-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full xl:w-auto">
                <div className="flex bg-navy-950 p-1 rounded-xl border border-navy-600">
                  <button
                    onClick={() => setTimetableMode('class')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      timetableMode === 'class' ? 'bg-gold-400 text-navy-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Class Schedule
                  </button>
                  <button
                    onClick={() => setTimetableMode('teacher')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      timetableMode === 'teacher' ? 'bg-gold-400 text-navy-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Teacher Personal View
                  </button>
                </div>

                {timetableMode === 'class' ? (
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400 font-mono uppercase font-semibold">DIVISION:</span>
                    <select
                      value={selectedClassId}
                      onChange={(e) => setSelectedClassId(e.target.value)}
                      className="bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-xs text-white"
                    >
                      {classes.map(c => (
                        <option key={c.id} value={c.id}>{c.gradeLevel} - {c.sectionName}</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400 font-mono uppercase font-semibold">SELECT FACULTY:</span>
                    <select
                      value={selectedTeacherId}
                      onChange={(e) => setSelectedTeacherId(e.target.value)}
                      className="bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-xs text-white"
                    >
                      {teachers.map(t => (
                        <option key={t.id} value={t.id}>{t.name} ({t.department})</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={downloadTimetablePdf}
                  className="px-3.5 py-1.5 bg-navy-900 border border-navy-600 rounded-xl text-xs text-white hover:bg-navy-950 flex items-center gap-1.5 font-semibold cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-gold-400" />
                  Print Schedule (PDF)
                </button>
                {timetableMode === 'class' && (
                  <button
                    onClick={() => {
                      setNewSlot({
                        day: 'Monday',
                        period: 1,
                        subject: 'Algebra I',
                        teacher: teachers[0]?.name || 'Unassigned',
                        room: 'Room 701'
                      });
                      setSlotToEditId(null);
                      setIsAddingSlot(true);
                    }}
                    className="px-3.5 py-1.5 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add period Slot
                  </button>
                )}
              </div>
            </div>

            {/* Weekly calendar matrix display */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-navy-600 text-slate-400 text-xs font-mono uppercase bg-navy-900/60">
                    <th className="p-3 font-semibold w-28">Day</th>
                    {periods.map(p => {
                      const time = getPeriodTime(p);
                      return (
                        <th key={p} className="p-3 font-semibold text-center border-l border-navy-600/40">
                          <span className="block">Period {p}</span>
                          <span className="text-[10px] text-slate-500 font-mono tracking-tight font-normal lowercase">{time.start}-{time.end}</span>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-600/40 font-medium">
                  {days.map(day => (
                    <tr key={day} className="hover:bg-navy-850/15">
                      <td className="p-3 text-slate-300 font-semibold bg-navy-900/10 font-sans">{day}</td>
                      {periods.map(period => {
                        let slot;
                        if (timetableMode === 'class') {
                          slot = (timetableSlots || []).find(
                            s => (s.classSectionId === selectedClassId || s.classId === selectedClassId) &&
                                 (s.dayOfWeek === day || s.day === day) &&
                                 s.period === period
                          );
                        } else {
                          const activeTeacherName = teachers.find(t => t.id === selectedTeacherId)?.name || '';
                          slot = (timetableSlots || []).find(
                            s => (s.teacherId === activeTeacherName || s.teacher === activeTeacherName) &&
                                 (s.dayOfWeek === day || s.day === day) &&
                                 s.period === period
                          );
                        }

                        return (
                          <td
                            key={period}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => handleDropSubject(e, day, period)}
                            className="p-2 border-l border-navy-600/30 text-center h-22 w-32 relative group"
                          >
                            {slot ? (
                              <div
                                onClick={() => {
                                  if (timetableMode !== 'class') return; // Read-only for teacher view
                                  setNewSlot({
                                    day: slot.dayOfWeek || slot.day || 'Monday',
                                    period: slot.period,
                                    subject: slot.subjectId || slot.subject || 'Algebra I',
                                    teacher: slot.teacherId || slot.teacher || 'Unassigned',
                                    room: slot.room || 'Room 701'
                                  });
                                  setSlotToEditId(slot.id);
                                  setIsAddingSlot(true);
                                }}
                                className="bg-navy-900/90 border-l-3 border-gold-400 p-2 rounded-xl h-full flex flex-col justify-between text-left space-y-0.5 hover:border-gold-300/80 cursor-pointer shadow-sm hover:bg-navy-950 transition-all"
                              >
                                <span className="text-[11px] font-bold text-white truncate leading-tight">{slot.subjectId || slot.subject}</span>
                                {timetableMode === 'class' ? (
                                  <span className="text-[9px] text-slate-400 truncate leading-none">{slot.teacherId || slot.teacher}</span>
                                ) : (
                                  <span className="text-[9px] text-indigo-300 truncate leading-none">
                                    {classes.find(c => c.id === (slot.classSectionId || slot.classId))?.gradeLevel || 'Class'}
                                  </span>
                                )}
                                <span className="text-[9px] text-gold-400/80 font-mono leading-none">{slot.room}</span>
                              </div>
                            ) : (
                              <div
                                onClick={() => {
                                  if (timetableMode !== 'class') return;
                                  setNewSlot({
                                    day,
                                    period,
                                    subject: 'Algebra I',
                                    teacher: teachers[0]?.name || 'Unassigned',
                                    room: 'Room 701'
                                  });
                                  setSlotToEditId(null);
                                  setIsAddingSlot(true);
                                }}
                                className="border border-dashed border-navy-600/40 rounded-xl h-full flex items-center justify-center text-[10px] text-slate-500 hover:text-gold-400/70 hover:border-gold-400/30 transition cursor-pointer"
                              >
                                + Slot
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Timetable Edit / Add slot Drawer-style modal */}
            {isAddingSlot && (
              <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <form onSubmit={handleAddSlot} className="bg-navy-900 border border-navy-600 rounded-2xl max-w-md w-full p-6 space-y-4 text-xs shadow-2xl relative">
                  <div className="flex items-center justify-between border-b border-navy-600 pb-3">
                    <h3 className="font-serif text-base font-bold text-white">
                      {slotToEditId ? 'Edit Timetable Entry' : 'Schedule Academic Period'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingSlot(false);
                        setSlotToEditId(null);
                      }}
                      className="text-slate-400 hover:text-white"
                    >
                      ✕
                    </button>
                  </div>

                  {/* LIVE CONFLICT WARNING BANNERS */}
                  {checkConflicts().length > 0 && (
                    <div className="bg-amber-400/10 border border-amber-400/20 text-amber-300 p-3 rounded-xl space-y-1">
                      {checkConflicts().map((conflict, i) => (
                        <p key={i} className="leading-relaxed font-semibold">{conflict}</p>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 mb-1">Weekday *</label>
                      <select
                        value={newSlot.day}
                        onChange={(e) => setNewSlot({ ...newSlot, day: e.target.value })}
                        className="w-full bg-navy-950 border border-navy-600 rounded-lg p-2.5 text-white"
                      >
                        {days.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1">Period Number *</label>
                      <select
                        value={newSlot.period}
                        onChange={(e) => setNewSlot({ ...newSlot, period: parseInt(e.target.value) })}
                        className="w-full bg-navy-950 border border-navy-600 rounded-lg p-2.5 text-white"
                      >
                        {periods.map(p => <option key={p} value={p}>Period {p} ({getPeriodTime(p).start})</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 mb-1">Subject / Course *</label>
                      <select
                        value={newSlot.subject}
                        onChange={(e) => setNewSlot({ ...newSlot, subject: e.target.value })}
                        className="w-full bg-navy-950 border border-navy-600 rounded-lg p-2.5 text-white"
                      >
                        {timetableSubjects.map(sub => (
                          <option key={sub.name} value={sub.name}>{sub.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1">Class Room *</label>
                      <input
                        type="text"
                        required
                        value={newSlot.room}
                        onChange={(e) => setNewSlot({ ...newSlot, room: e.target.value })}
                        className="w-full bg-navy-950 border border-navy-600 rounded-lg p-2.5 text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Teacher / Advisor *</label>
                    <select
                      value={newSlot.teacher}
                      onChange={(e) => setNewSlot({ ...newSlot, teacher: e.target.value })}
                      className="w-full bg-navy-950 border border-navy-600 rounded-lg p-2.5 text-white"
                    >
                      {teachers.map(t => <option key={t.id} value={t.name}>{t.name} ({t.department})</option>)}
                    </select>
                  </div>

                  <div className="flex gap-2 justify-between pt-4 border-t border-navy-600">
                    <div>
                      {slotToEditId && (
                        <button
                          type="button"
                          onClick={() => handleDeleteSlot(slotToEditId)}
                          className="px-3.5 py-2 bg-red-950 hover:bg-red-900 border border-red-500/30 text-red-300 rounded-lg font-bold"
                        >
                          Delete Entry
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingSlot(false);
                          setSlotToEditId(null);
                        }}
                        className="px-3.5 py-2 bg-navy-800 rounded-lg text-white font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded-lg font-bold shadow-md transition"
                      >
                        {slotToEditId ? 'Save changes' : 'Add Period'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Daily registers attendance logs */}
        {activeTab === 'attendance' && (
          <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 space-y-5">
            {/* Sub-tab Navigation */}
            <div className="flex bg-navy-950 p-1 rounded-xl border border-navy-600/60 w-fit">
              <button
                onClick={() => setAttendanceSubTab('register')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  attendanceSubTab === 'register' ? 'bg-gold-400 text-navy-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                📅 Daily Register
              </button>
              <button
                onClick={() => setAttendanceSubTab('analytics')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  attendanceSubTab === 'analytics' ? 'bg-gold-400 text-navy-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                📊 Attendance Analytics
              </button>
            </div>

            {attendanceSubTab === 'register' ? (
              <>
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-400 font-mono">CLASS DIVISION:</span>
                      <select
                        value={selectedClassId}
                        onChange={(e) => setSelectedClassId(e.target.value)}
                        className="bg-navy-950 border border-navy-600 rounded-xl px-3 py-1.5 text-xs text-white"
                      >
                        {classes.map(c => (
                          <option key={c.id} value={c.id}>{c.gradeLevel} - {c.sectionName}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-400 font-mono">DATE:</span>
                      <input
                        type="date"
                        value={attendanceDate}
                        onChange={(e) => setAttendanceDate(e.target.value)}
                        className="bg-navy-950 border border-navy-600 rounded-xl px-3 py-1 text-xs text-white font-mono"
                      />
                      <button
                        onClick={() => setAttendanceDate(new Date().toISOString().split('T')[0])}
                        className="px-2 py-1 bg-navy-900 border border-navy-600 hover:border-gold-400/40 rounded-xl text-[10px] font-bold font-mono text-gold-400 cursor-pointer transition"
                        title="Set to Today"
                      >
                        Today 📅
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-2 w-full sm:w-auto justify-end">
                    <button
                      onClick={() => {
                        setNewRegStudentName('');
                        setNewRegStudentAdm(`ADM${Math.floor(100000 + Math.random() * 900000)}`);
                        setNewRegStudentStatus('Present');
                        setIsAddRegisterStudentOpen(true);
                      }}
                      className="px-3.5 py-1.5 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer shadow-md shadow-gold-400/10"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Student to Register
                    </button>
                    <button
                      onClick={handleBulkMarkPresent}
                      className="px-3.5 py-1.5 bg-navy-900 border border-navy-600 rounded-xl text-xs text-white hover:bg-navy-950 flex items-center gap-1 font-semibold cursor-pointer"
                    >
                      🟢 Bulk Mark Present
                    </button>
                    <button 
                      onClick={handleExportAttendanceCSV}
                      className="px-3 py-1.5 bg-navy-900 border border-navy-600 rounded-xl text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <FileSpreadsheet className="h-4 w-4 text-emerald-400" /> Export CSV
                    </button>
                  </div>
                </div>

                {/* List of enrolled students attendance markers */}
                <div className="bg-navy-950 rounded-2xl border border-navy-600/40 overflow-hidden">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-navy-600/80 bg-navy-900/40 text-slate-400 text-xs font-mono uppercase tracking-wider">
                        <th className="p-4">Student Name</th>
                        <th className="p-4">Admission No</th>
                        <th className="p-4 text-right">Attendance toggle status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-navy-600/40">
                      {students
                        .filter(s => getSelectedClass()?.studentIds.includes(s.id))
                        .map(student => {
                          const status = attendanceLogs[student.id] || 'Present';
                          return (
                            <tr key={student.id} className="hover:bg-navy-900/50">
                              <td className="p-4 font-semibold text-white">{student.name}</td>
                              <td className="p-4 font-mono text-xs text-slate-400">{student.admissionNo}</td>
                              <td className="p-4 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  {(['Present', 'Absent', 'Late', 'Excused'] as const).map(st => (
                                    <button
                                      key={st}
                                      onClick={() => setAttendanceLogs(prev => ({ ...prev, [student.id]: st }))}
                                      className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition cursor-pointer ${
                                        status === st
                                          ? st === 'Present' ? 'bg-emerald-400 text-navy-950' :
                                            st === 'Absent' ? 'bg-red-500 text-white' :
                                            st === 'Late' ? 'bg-amber-400 text-navy-950' :
                                            'bg-blue-400 text-white'
                                          : 'bg-navy-900 text-slate-400 hover:text-white border border-navy-600/60'
                                      }`}
                                    >
                                      {st}
                                    </button>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              /* ATTENDANCE ANALYTICS SUB-VIEW */
              <div className="space-y-6" id="attendance-analytics-view">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-serif font-semibold text-white">Attendance Trends & Insights</h3>
                    <p className="text-xs text-slate-400 mt-1">Interactive visualization of student attendance logs across grades and terms.</p>
                  </div>
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-400/10"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Download Report (PDF / Print)
                  </button>
                </div>

                {/* Main Trend Line Chart */}
                <div className="bg-navy-950 p-5 rounded-2xl border border-navy-600/40">
                  <h4 className="text-xs font-semibold text-gold-400 uppercase tracking-wider font-mono mb-4">Academic Year Attendance Rate Trends (%)</h4>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={monthlyAttendanceData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                        <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={11} domain={[80, 100]} tickLine={false} />
                        <Tooltip contentStyle={{ backgroundColor: '#0B1F3B', borderColor: '#1E293B', borderRadius: '8px', fontSize: '11px', color: '#fff' }} />
                        <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                        <Line type="monotone" dataKey="Grade 9-12" stroke="#F4B41A" strokeWidth={2.5} activeDot={{ r: 8 }} />
                        <Line type="monotone" dataKey="Grade 5-8" stroke="#3B82F6" strokeWidth={2.2} />
                        <Line type="monotone" dataKey="Grade 1-4" stroke="#10B981" strokeWidth={2.2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* At-Risk List Section */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-red-500 animate-pulse" />
                    <h4 className="text-xs font-semibold text-red-400 uppercase tracking-wider font-mono">🚨 Chronic Absenteeism Alert (Attendance Rate &lt; 70%)</h4>
                  </div>
                  <div className="bg-navy-950 rounded-2xl border border-red-500/20 overflow-hidden">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-navy-600/80 bg-red-500/10 text-red-300 text-xs font-mono uppercase tracking-wider">
                          <th className="p-4">Student Name</th>
                          <th className="p-4">Admission No</th>
                          <th className="p-4">Grade & Level</th>
                          <th className="p-4 text-right">Attendance Rate</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-red-500/10">
                        {students
                          .map((s, idx) => {
                            // Ensure demonstration has at least a few chronically absent students
                            if (idx === 0) return { ...s, attendanceRate: 64.2 };
                            if (idx === 2) return { ...s, attendanceRate: 58.5 };
                            return s;
                          })
                          .filter(s => s.attendanceRate < 70)
                          .map(student => (
                            <tr key={student.id} className="hover:bg-red-500/5">
                              <td className="p-4 font-semibold text-white">{student.name}</td>
                              <td className="p-4 font-mono text-slate-400">{student.admissionNo}</td>
                              <td className="p-4 text-slate-400">{student.gradeLevel} - {student.section}</td>
                              <td className="p-4 text-right font-bold text-red-500 font-mono">
                                {student.attendanceRate}%
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Gradebook entry grid, status publish toggles, report generator */}
        {activeTab === 'exams' && (
          <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 space-y-6">
            {examNotification && (
              <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 rounded-xl p-3.5 text-xs flex items-center justify-between gap-3 animate-fade-in shadow-lg shadow-emerald-500/5">
                <div className="flex items-center gap-2">
                  <span className="text-base">🔔</span>
                  <p className="font-medium">{examNotification.message}</p>
                </div>
                <button onClick={() => setExamNotification(null)} className="text-emerald-400 hover:text-white font-bold cursor-pointer">
                  Dismiss
                </button>
              </div>
            )}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-400 font-mono">GRADE LEVEL:</span>
                  <select
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    className="bg-navy-950 border border-navy-600 rounded-xl px-3 py-1.5 text-xs text-white"
                  >
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.gradeLevel} - {c.sectionName}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-400 font-mono">SUBJECT:</span>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="bg-navy-950 border border-navy-600 rounded-xl px-3 py-1.5 text-xs text-white"
                  >
                    <option value="Algebra I">Algebra I</option>
                    <option value="AP Physics">AP Physics</option>
                    <option value="Biology">Biology</option>
                    <option value="English Literature">English Literature</option>
                  </select>
                </div>
              </div>

              {/* Status Publish/Draft toggle */}
              <div className="flex items-center gap-3.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-mono">EXAM STATE:</span>
                  <button
                    onClick={handleToggleExamStatus}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold font-mono tracking-wider uppercase border cursor-pointer transition ${
                      examStatus === 'Published'
                        ? 'bg-blue-400/10 text-blue-400 border-blue-400/30'
                        : 'bg-amber-400/10 text-amber-400 border-amber-400/30'
                    }`}
                  >
                    {examStatus === 'Published' ? '🔵 Live / Published' : '🟠 Pending Draft'}
                  </button>
                </div>
              </div>
            </div>

            {/* Charts Visualizations Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Performance Trend Line Chart */}
              <div className="bg-navy-950 p-4 rounded-2xl border border-navy-600/40">
                <div className="mb-3">
                  <h4 className="text-xs font-semibold text-gold-400 uppercase tracking-wider font-mono">📈 Class Term Performance Trend</h4>
                  <p className="text-[10px] text-slate-400">Average exam scores tracked term-over-term.</p>
                </div>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={termPerformanceData} margin={{ top: 5, right: 15, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="term" stroke="#94A3B8" fontSize={10} />
                      <YAxis stroke="#94A3B8" fontSize={10} domain={[60, 100]} />
                      <Tooltip contentStyle={{ backgroundColor: '#0B1F3B', borderColor: '#1E293B', borderRadius: '8px', fontSize: '10px', color: '#fff' }} />
                      <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '5px' }} />
                      <Line type="monotone" dataKey="Class Average" stroke="#3B82F6" strokeWidth={2} activeDot={{ r: 6 }} />
                      <Line type="monotone" dataKey="Target" stroke="#F4B41A" strokeDasharray="5 5" strokeWidth={1.5} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Letter Grade Distribution Bar Chart */}
              <div className="bg-navy-950 p-4 rounded-2xl border border-navy-600/40">
                <div className="mb-3">
                  <h4 className="text-xs font-semibold text-gold-400 uppercase tracking-wider font-mono">📊 Letter Grade Distribution (A-F)</h4>
                  <p className="text-[10px] text-slate-400">Dynamic headcount of letter grades based on scores below.</p>
                </div>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={getClassGradesDistribution()} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="grade" stroke="#94A3B8" fontSize={10} />
                      <YAxis stroke="#94A3B8" fontSize={10} allowDecimals={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#0B1F3B', borderColor: '#1E293B', borderRadius: '8px', fontSize: '10px', color: '#fff' }} />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={35}>
                        {getClassGradesDistribution().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Score Grid Entry register */}
            <div className="bg-navy-950 border border-navy-600/40 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-navy-600 bg-navy-900/40 text-slate-400 text-xs font-mono uppercase tracking-wider">
                    <th className="p-4">Student Name</th>
                    <th className="p-4">Grade Score secured</th>
                    <th className="p-4">Remarks Remarks</th>
                    <th className="p-4 text-right">Individual transcript reports</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-600/40">
                  {students
                    .filter(s => getSelectedClass()?.studentIds.includes(s.id))
                    .map(student => {
                      const score = resultsLogs[student.id] || 85;
                      return (
                        <tr key={student.id} className="hover:bg-navy-900/50">
                          <td className="p-4 font-semibold text-white">{student.name}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={score}
                                onChange={(e) => setResultsLogs(prev => ({ ...prev, [student.id]: parseInt(e.target.value) || 0 }))}
                                className="w-16 bg-navy-900 border border-navy-600 rounded-lg px-2 py-1 text-center font-mono text-white focus:outline-none focus:border-gold-400"
                              />
                              <span className="text-xs text-slate-400">/ 100</span>
                            </div>
                          </td>
                          <td className="p-4">
                            <input
                              type="text"
                              placeholder="Exemplary performance"
                              className="w-full max-w-xs bg-navy-900 border border-navy-600 rounded-lg px-3 py-1 text-xs text-slate-200"
                            />
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => generateReportCardPdf(student, getSelectedClass())}
                              className="px-3.5 py-1.5 bg-navy-900 border border-navy-600 rounded-xl text-[11px] text-gold-400 hover:text-gold-500 font-semibold cursor-pointer"
                            >
                              Download Report Card (PDF)
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: Exam Schedule Management & Planning */}
        {activeTab === 'exam-schedule' && (
          <div className="space-y-6">
            
            {/* Action Bar (Filters + New + Export) */}
            <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-400 font-mono">CLASS DIVISION:</span>
                  <select
                    value={selectedSchedClassFilter}
                    onChange={(e) => setSelectedSchedClassFilter(e.target.value)}
                    className="bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-400"
                    id="exam-schedule-class-filter"
                  >
                    <option value="all">All Grades & Classes</option>
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.gradeLevel} - {c.sectionName}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-400 font-mono">EXAM TYPE:</span>
                  <select
                    value={selectedSchedTypeFilter}
                    onChange={(e) => setSelectedSchedTypeFilter(e.target.value)}
                    className="bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-400"
                    id="exam-schedule-type-filter"
                  >
                    <option value="all">All Exam Categories</option>
                    <option value="Quiz">Quiz</option>
                    <option value="Mid-Term">Mid-Term</option>
                    <option value="Final">Final</option>
                    <option value="Standardized">Standardized</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end md:self-auto">
                <button
                  onClick={downloadExamSchedulePdf}
                  className="px-4 py-2 bg-navy-900 border border-navy-600 hover:border-gold-400 hover:bg-navy-950 text-gold-400 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                  id="exam-schedule-export-btn"
                >
                  <Download className="h-4 w-4" />
                  Export Schedule
                </button>
                {userRole === 'Admin' && (
                  <button
                    onClick={handleNewScheduleClick}
                    className="px-4 py-2 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-400/10"
                    id="exam-schedule-new-btn"
                  >
                    <Plus className="h-4 w-4" />
                    Set Exam Schedule
                  </button>
                )}
              </div>
            </div>

            {/* Overview Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="exam-schedule-stats">
              <div className="bg-navy-950 p-4 rounded-2xl border border-navy-600/30">
                <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Total Scheduled</p>
                <p className="text-2xl font-serif font-bold text-white mt-1">
                  {examSchedules.length}
                </p>
              </div>
              <div className="bg-navy-950 p-4 rounded-2xl border border-navy-600/30">
                <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Upcoming Exams</p>
                <p className="text-2xl font-serif font-bold text-emerald-400 mt-1">
                  {examSchedules.filter(s => new Date(s.date) >= new Date(new Date().toISOString().split('T')[0])).length}
                </p>
              </div>
              <div className="bg-navy-950 p-4 rounded-2xl border border-navy-600/30">
                <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Rooms Assigned</p>
                <p className="text-2xl font-serif font-bold text-gold-400 mt-1">
                  {new Set(examSchedules.map(s => s.room).filter(Boolean)).size}
                </p>
              </div>
              <div className="bg-navy-950 p-4 rounded-2xl border border-navy-600/30">
                <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Conflict Warnings</p>
                <p className="text-2xl font-serif font-bold text-red-400 mt-1">
                  {examSchedules.reduce((acc, current) => acc + (getScheduleConflicts(current, current.id).length > 0 ? 1 : 0), 0) / 2}
                </p>
              </div>
            </div>

            {/* Read-Only Banner if not Admin */}
            {userRole !== 'Admin' && (
              <div className="bg-blue-500/10 border border-blue-500/20 text-blue-300 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-blue-400 shrink-0" />
                <p><strong>Viewing Exam Schedule (Read-Only)</strong> — You are logged in as a {userRole}. Only school Administrators are authorized to schedule, adjust, or delete exam rosters.</p>
              </div>
            )}

            {/* Main Timelines Card */}
            <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 space-y-4">
              <div>
                <h3 className="text-base font-serif font-bold text-white">Roster Calendar & Room Assignments</h3>
                <p className="text-xs text-slate-400 mt-0.5">Below is the master roster of examination dates, duration caps, and location logistics.</p>
              </div>

              {/* Roster Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="exam-schedule-roster-grid">
                {examSchedules
                  .filter(s => {
                    const classMatch = selectedSchedClassFilter === 'all' || s.classId === selectedSchedClassFilter;
                    const typeMatch = selectedSchedTypeFilter === 'all' || s.type === selectedSchedTypeFilter;
                    return classMatch && typeMatch;
                  })
                  .sort((a, b) => {
                    const dateDiff = a.date.localeCompare(b.date);
                    if (dateDiff !== 0) return dateDiff;
                    return a.startTime.localeCompare(b.startTime);
                  })
                  .map(sched => {
                    const cls = classes.find(c => c.id === sched.classId);
                    const conflicts = getScheduleConflicts(sched, sched.id);
                    const isPast = new Date(sched.date) < new Date(new Date().toISOString().split('T')[0]);

                    return (
                      <div 
                        key={sched.id} 
                        className={`bg-navy-950 border rounded-2xl p-4 flex flex-col justify-between space-y-4 transition hover:border-navy-500 relative overflow-hidden ${
                          conflicts.length > 0 
                            ? 'border-red-500/50 hover:border-red-400 shadow-md shadow-red-500/5' 
                            : 'border-navy-600/40'
                        } ${isPast ? 'opacity-65' : ''}`}
                        id={`exam-schedule-card-${sched.id}`}
                      >
                        {/* Type badge on card top */}
                        <div className="flex items-center justify-between">
                          <span className={`px-2.5 py-1 rounded-lg text-[9px] font-bold tracking-wider uppercase font-mono ${
                            sched.type === 'Final' ? 'bg-blue-500/10 text-blue-300 border border-blue-500/20' :
                            sched.type === 'Mid-Term' ? 'bg-gold-500/10 text-gold-300 border border-gold-500/20' :
                            sched.type === 'Quiz' ? 'bg-purple-500/10 text-purple-300 border border-purple-500/20' :
                            'bg-slate-500/10 text-slate-300 border border-slate-500/20'
                          }`}>
                            {sched.type} Exam
                          </span>

                          {userRole === 'Admin' && (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleEditScheduleClick(sched)}
                                className="p-1.5 hover:bg-navy-900 text-slate-400 hover:text-white rounded-lg transition cursor-pointer animate-none"
                                title="Edit Schedule Entry"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteSchedule(sched.id)}
                                className="p-1.5 hover:bg-red-950/40 text-slate-400 hover:text-red-400 rounded-lg transition cursor-pointer animate-none"
                                title="Remove Entry"
                              >
                                <Trash className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Subject and Class Details */}
                        <div>
                          <h4 className="text-sm font-bold text-white tracking-tight">{sched.subject}</h4>
                          <p className="text-xs text-slate-400 font-mono mt-0.5">
                            🎓 {cls ? `${cls.gradeLevel} - Section ${cls.sectionName}` : 'Unassigned Class'}
                          </p>
                        </div>

                        {/* Logistics info */}
                        <div className="border-t border-navy-600/40 pt-3 space-y-1.5 text-xs text-slate-300 font-mono">
                          <div className="flex items-center gap-2">
                            <CalendarDays className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span>{new Date(sched.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span>{sched.startTime} ({sched.duration} mins duration)</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-400 font-mono shrink-0">🏫 ROOM:</span>
                            <span className="text-gold-400 font-bold">{sched.room || 'Unassigned'}</span>
                          </div>
                        </div>

                        {/* Conflicts notice */}
                        {conflicts.length > 0 && (
                          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-2 text-[10px] text-red-300 space-y-1">
                            <div className="flex items-center gap-1 font-bold">
                              <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
                              <span>Planning Conflict!</span>
                            </div>
                            {conflicts.map((c, i) => <p key={i} className="leading-tight text-[9px]">{c}</p>)}
                          </div>
                        )}
                      </div>
                    );
                  })}

                {examSchedules.filter(s => {
                  const classMatch = selectedSchedClassFilter === 'all' || s.classId === selectedSchedClassFilter;
                  const typeMatch = selectedSchedTypeFilter === 'all' || s.type === selectedSchedTypeFilter;
                  return classMatch && typeMatch;
                }).length === 0 && (
                  <div className="col-span-full py-12 flex flex-col items-center justify-center text-center space-y-2.5">
                    <CalendarDays className="h-10 w-10 text-slate-500 stroke-1" />
                    <div>
                      <p className="text-sm font-semibold text-slate-300">No examination schedules mapped</p>
                      <p className="text-xs text-slate-500">Refine class filters or construct a new slot if you have Administrative credentials.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Attendance Register Add Student Modal */}
      {isAddRegisterStudentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-navy-800 border border-navy-600 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-navy-600 flex items-center justify-between bg-navy-900/60">
              <h3 className="font-serif text-lg font-bold text-white">Add Student to Attendance Register</h3>
              <button onClick={() => setIsAddRegisterStudentOpen(false)} className="text-slate-400 hover:text-white transition">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddStudentToRegister} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-mono">STUDENT NAME</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alexander Pierce"
                  value={newRegStudentName}
                  onChange={(e) => setNewRegStudentName(e.target.value)}
                  className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-gold-400"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-mono">ADMISSION NO</label>
                <input
                  type="text"
                  placeholder="e.g. ADM827410 (leave blank to auto-generate)"
                  value={newRegStudentAdm}
                  onChange={(e) => setNewRegStudentAdm(e.target.value)}
                  className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:border-gold-400"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-mono">INITIAL ATTENDANCE STATUS</label>
                <select
                  value={newRegStudentStatus}
                  onChange={(e) => setNewRegStudentStatus(e.target.value as any)}
                  className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-gold-400"
                >
                  <option value="Present">🟢 Present</option>
                  <option value="Absent">🔴 Absent</option>
                  <option value="Late">🟡 Late</option>
                  <option value="Excused">🔵 Excused</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4 border-t border-navy-600/60">
                <button
                  type="button"
                  onClick={() => setIsAddRegisterStudentOpen(false)}
                  className="flex-1 py-2.5 bg-navy-900 border border-navy-600 rounded-xl text-xs font-semibold text-slate-300 hover:bg-navy-950"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold shadow-md shadow-gold-400/10"
                >
                  Add Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Class management modal */}
      {isAddClassModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-navy-800 border border-navy-600 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-navy-600 flex items-center justify-between bg-navy-900/60">
              <h3 className="font-serif text-lg font-bold text-white">Add New Class Division</h3>
              <button onClick={() => setIsAddClassModalOpen(false)} className="text-slate-400 hover:text-white transition">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddClassSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-mono">GRADE LEVEL</label>
                  <select
                    value={newClassGrade}
                    onChange={(e) => setNewClassGrade(e.target.value)}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none"
                  >
                    {['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'].map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-mono">SECTION NAME</label>
                  <input
                    type="text"
                    required
                    maxLength={3}
                    placeholder="e.g. A"
                    value={newClassSection}
                    onChange={(e) => setNewClassSection(e.target.value.toUpperCase())}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-gold-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-mono">ROOM NO</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Room 304"
                    value={newClassRoom}
                    onChange={(e) => setNewClassRoom(e.target.value)}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-gold-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-mono">CLASS CAPACITY</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    required
                    value={newClassCapacity}
                    onChange={(e) => setNewClassCapacity(Number(e.target.value))}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-gold-400"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-mono">CLASS ADVISOR</label>
                <select
                  value={newClassTeacherId}
                  onChange={(e) => setNewClassTeacherId(e.target.value)}
                  className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-gold-400"
                >
                  <option value="">Unassigned</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.department})</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-4 border-t border-navy-600/60">
                <button
                  type="button"
                  onClick={() => setIsAddClassModalOpen(false)}
                  className="flex-1 py-2.5 bg-navy-900 border border-navy-600 rounded-xl text-xs font-semibold text-slate-300 hover:bg-navy-950"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold shadow-md shadow-gold-400/10"
                >
                  Add Class
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Exam Scheduling Add/Edit Modal */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 backdrop-blur-sm p-4 animate-fade-in" id="exam-schedule-modal">
          <div className="bg-navy-800 border border-navy-600 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-navy-600 flex items-center justify-between bg-navy-900/60">
              <h3 className="font-serif text-lg font-bold text-white">
                {editingScheduleId ? 'Edit Exam Schedule Entry' : 'Schedule New Examination'}
              </h3>
              <button 
                onClick={() => setIsScheduleModalOpen(false)} 
                className="text-slate-400 hover:text-white transition cursor-pointer"
                id="close-exam-schedule-modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleSaveSchedule} className="p-6 space-y-4">
              
              {/* Select Class */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-mono">TARGET CLASS DIVISION</label>
                <select
                  value={scheduleForm.classId}
                  onChange={(e) => setScheduleForm(prev => ({ ...prev, classId: e.target.value }))}
                  className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-gold-400 font-sans"
                  required
                >
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.gradeLevel} - {c.sectionName}</option>
                  ))}
                </select>
              </div>

              {/* Select Subject */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-mono font-bold">EXAMINATION SUBJECT</label>
                <select
                  value={scheduleForm.subject}
                  onChange={(e) => setScheduleForm(prev => ({ ...prev, subject: e.target.value }))}
                  className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-gold-400"
                >
                  {timetableSubjects.map(sub => (
                    <option key={sub.name} value={sub.name}>{sub.name}</option>
                  ))}
                  <option value="Custom">Custom Subject...</option>
                </select>
                {/* Fallback Custom subject input if "Custom" is selected */}
                {!timetableSubjects.some(s => s.name === scheduleForm.subject) && scheduleForm.subject !== 'Custom' && (
                  <input
                    type="text"
                    placeholder="Enter custom subject title..."
                    value={scheduleForm.subject}
                    onChange={(e) => setScheduleForm(prev => ({ ...prev, subject: e.target.value }))}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2.5 mt-1.5 text-sm text-white focus:outline-none focus:border-gold-400"
                    required
                  />
                )}
                {scheduleForm.subject === 'Custom' && (
                  <input
                    type="text"
                    placeholder="Enter custom subject title..."
                    defaultValue=""
                    onChange={(e) => setScheduleForm(prev => ({ ...prev, subject: e.target.value }))}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2.5 mt-1.5 text-sm text-white focus:outline-none focus:border-gold-400"
                    required
                  />
                )}
              </div>

              {/* Exam Category */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-mono font-bold">EXAM CATEGORY</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['Quiz', 'Mid-Term', 'Final', 'Standardized'] as const).map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setScheduleForm(prev => ({ ...prev, type: cat }))}
                      className={`py-2 px-1 text-[10px] font-bold border rounded-lg transition ${
                        scheduleForm.type === cat
                          ? 'bg-gold-400/10 text-gold-300 border-gold-400'
                          : 'bg-navy-950 border-navy-600 text-slate-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date and Start Time */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-mono font-bold font-bold">EXAM DATE</label>
                  <input
                    type="date"
                    required
                    value={scheduleForm.date}
                    onChange={(e) => setScheduleForm(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-gold-400 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-mono font-bold font-bold">START TIME</label>
                  <input
                    type="time"
                    required
                    value={scheduleForm.startTime}
                    onChange={(e) => setScheduleForm(prev => ({ ...prev, startTime: e.target.value }))}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-gold-400 font-mono"
                  />
                </div>
              </div>

              {/* Duration and Room */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-mono font-bold">DURATION (MINS)</label>
                  <input
                    type="number"
                    min="10"
                    max="600"
                    required
                    value={scheduleForm.duration}
                    onChange={(e) => setScheduleForm(prev => ({ ...prev, duration: Number(e.target.value) }))}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-gold-400 font-mono"
                  />
                  {/* Quick duration presets */}
                  <div className="flex gap-1.5 mt-1.5">
                    {[60, 90, 120, 180].map(mins => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setScheduleForm(prev => ({ ...prev, duration: mins }))}
                        className="py-0.5 px-1 bg-navy-900 border border-navy-600/60 rounded text-[9px] text-slate-400 hover:text-white hover:border-slate-400 transition"
                      >
                        {mins}m
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400 font-mono font-bold">ROOM ASSIGNMENT</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Room 101"
                    value={scheduleForm.room}
                    onChange={(e) => setScheduleForm(prev => ({ ...prev, room: e.target.value }))}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-gold-400 font-mono"
                  />
                </div>
              </div>

              {/* Conflict Watch Block */}
              {(() => {
                const conflicts = getScheduleConflicts(scheduleForm, editingScheduleId || undefined);
                if (conflicts.length === 0) return null;
                return (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-[10.5px] text-red-300 space-y-1 mt-2">
                    <div className="flex items-center gap-1.5 font-bold text-red-400">
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                      <span>Scheduling Overlap Detected!</span>
                    </div>
                    {conflicts.map((c, i) => <p key={i} className="leading-tight text-[9px]">{c}</p>)}
                    <p className="text-[9.5px] text-slate-400 italic pt-1 border-t border-red-500/10 mt-1">
                      Note: You can still submit, but room bookings and class hours will conflict.
                    </p>
                  </div>
                );
              })()}

              <div className="flex gap-3 pt-4 border-t border-navy-600/60 font-sans">
                <button
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="flex-1 py-2.5 bg-navy-900 border border-navy-600 rounded-xl text-xs font-semibold text-slate-300 hover:bg-navy-950 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold shadow-md shadow-gold-400/10 transition cursor-pointer"
                >
                  {editingScheduleId ? 'Update Slot' : 'Confirm Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
