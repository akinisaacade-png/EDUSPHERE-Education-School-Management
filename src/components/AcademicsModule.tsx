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
  X
} from 'lucide-react';
import { ClassSection, Teacher, Student, ExamResult } from '../types';
import { jsPDF } from 'jspdf';

interface AcademicsModuleProps {
  classes: ClassSection[];
  teachers: Teacher[];
  students: Student[];
  onAddClass: (classSection: Omit<ClassSection, 'id' | 'studentIds'>) => void;
  onDeleteClass: (id: string) => void;
}

export default function AcademicsModule({
  classes,
  teachers,
  students,
  onAddClass,
  onDeleteClass
}: AcademicsModuleProps) {
  const [activeTab, setActiveTab] = useState<'classes' | 'timetable' | 'attendance' | 'exams'>('classes');
  
  // Expanded Class items state
  const [expandedClassId, setExpandedClassId] = useState<string | null>(null);

  // Selected Class details for timetable/register/gradebook
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || '');

  // Timetable editor states
  const [timetableSlots, setTimetableSlots] = useState<any[]>([
    { day: 'Monday', period: 1, subject: 'Algebra I', teacher: 'Dr. Sarah Connor', room: 'Room 701' },
    { day: 'Monday', period: 2, subject: 'Advanced Physics', teacher: 'Dr. Bruce Banner', room: 'Room 701' },
    { day: 'Tuesday', period: 1, subject: 'Calculus AB', teacher: 'Dr. Sarah Connor', room: 'Room 701' },
    { day: 'Wednesday', period: 3, subject: 'Biology', teacher: 'Mr. Johnathan Vance', room: 'Room 701' },
    { day: 'Thursday', period: 4, subject: 'English Literature', teacher: 'Mrs. Emily Sterling', room: 'Room 701' }
  ]);
  const [isAddingSlot, setIsAddingSlot] = useState(false);
  const [newSlot, setNewSlot] = useState({
    day: 'Monday',
    period: 1,
    subject: 'Algebra I',
    teacher: 'Dr. Sarah Connor',
    room: 'Room 701'
  });

  // Daily attendance state
  const [attendanceDate, setAttendanceDate] = useState('2026-07-09');
  const [attendanceLogs, setAttendanceLogs] = useState<Record<string, 'Present' | 'Absent' | 'Late' | 'Excused'>>({});

  // Exams states
  const [selectedSubject, setSelectedSubject] = useState('Algebra I');
  const [resultsLogs, setResultsLogs] = useState<Record<string, number>>({});
  const [examStatus, setExamStatus] = useState<'Draft' | 'Published'>('Draft');

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const periods = [1, 2, 3, 4, 5, 6];

  // Helper getters
  const getTeacherName = (id: string) => teachers.find(t => t.id === id)?.name || 'Unassigned';
  const getSelectedClass = () => classes.find(c => c.id === selectedClassId) || classes[0];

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
    setTimetableSlots([...timetableSlots, newSlot]);
    setIsAddingSlot(false);
  };

  const downloadTimetablePdf = () => {
    const doc = new jsPDF();
    doc.setFillColor(10, 19, 48);
    doc.rect(0, 0, 210, 30, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.text('CLASS TIMETABLE', 15, 18);
    doc.setFontSize(8);
    doc.text(`Academic Division Schedule for Class: ${getSelectedClass()?.gradeLevel}`, 15, 25);

    doc.setTextColor(10, 19, 48);
    doc.rect(15, 40, 180, 120);
    
    // Draw grid layout mock
    doc.setFontSize(10);
    doc.text('Monday', 20, 50);
    doc.text('Calculus AB - 08:30', 20, 58);
    
    doc.text('Tuesday', 80, 50);
    doc.text('Biology - 09:30', 80, 58);

    doc.text('Wednesday', 140, 50);
    doc.text('English Lit - 10:30', 140, 58);

    doc.save(`Timetable_${getSelectedClass()?.gradeLevel}.pdf`);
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
      </div>

      {/* Main Tab Panels */}
      <div className="space-y-4">
        
        {/* TAB 1: Classes grid expandable list */}
        {activeTab === 'classes' && (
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
        )}

        {/* TAB 2: Timetable week grid view */}
        {activeTab === 'timetable' && (
          <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400 font-mono uppercase font-semibold">VIEW DIVISION:</span>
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

              <div className="flex items-center gap-2">
                <button
                  onClick={downloadTimetablePdf}
                  className="px-3.5 py-1.5 bg-navy-900 border border-navy-600 rounded-xl text-xs text-white hover:bg-navy-950 flex items-center gap-1.5 font-semibold cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-gold-400" />
                  Download Timetable PDF
                </button>
                <button
                  onClick={() => setIsAddingSlot(true)}
                  className="px-3.5 py-1.5 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Period Slot
                </button>
              </div>
            </div>

            {/* Weekly calendar matrix display */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-navy-600 text-slate-400 text-xs font-mono uppercase bg-navy-900/60">
                    <th className="p-3 font-semibold w-24">Day</th>
                    {periods.map(p => (
                      <th key={p} className="p-3 font-semibold text-center">Period {p}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-600/40 font-medium">
                  {days.map(day => (
                    <tr key={day} className="hover:bg-navy-850/10">
                      <td className="p-3 text-slate-300 font-semibold">{day}</td>
                      {periods.map(period => {
                        const slot = timetableSlots.find(s => s.day === day && s.period === period);
                        return (
                          <td key={period} className="p-2 text-center h-20">
                            {slot ? (
                              <div className="bg-navy-900/80 border-l-3 border-gold-400 p-2.5 rounded-xl h-full flex flex-col justify-between text-left space-y-1">
                                <span className="text-[11px] font-bold text-white truncate leading-none">{slot.subject}</span>
                                <span className="text-[9px] text-slate-400 truncate leading-none">{slot.teacher}</span>
                                <span className="text-[9px] text-gold-400/80 font-mono leading-none">{slot.room}</span>
                              </div>
                            ) : (
                              <div className="border border-dashed border-navy-600/40 rounded-xl h-full flex items-center justify-center text-[10px] text-slate-500 hover:text-white hover:border-gold-400/30 transition cursor-pointer">
                                + Empty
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

            {/* Timetable edit modal slot */}
            {isAddingSlot && (
              <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm z-50 flex items-center justify-center">
                <form onSubmit={handleAddSlot} className="bg-navy-900 border border-navy-600 rounded-2xl max-w-sm w-full p-6 space-y-4 text-xs">
                  <div className="flex items-center justify-between border-b border-navy-600 pb-2">
                    <h3 className="font-serif text-base font-bold text-white">Add Timetable slot period</h3>
                    <button type="button" onClick={() => setIsAddingSlot(false)} className="text-slate-400 hover:text-white">✕</button>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Weekday *</label>
                    <select
                      value={newSlot.day}
                      onChange={(e) => setNewSlot({ ...newSlot, day: e.target.value })}
                      className="w-full bg-navy-950 border border-navy-600 rounded-lg p-2 text-white"
                    >
                      {days.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 mb-1">Period number *</label>
                      <select
                        value={newSlot.period}
                        onChange={(e) => setNewSlot({ ...newSlot, period: parseInt(e.target.value) })}
                        className="w-full bg-navy-950 border border-navy-600 rounded-lg p-2 text-white"
                      >
                        {periods.map(p => <option key={p} value={p}>Period {p}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1">Class Room *</label>
                      <input
                        type="text"
                        required
                        value={newSlot.room}
                        onChange={(e) => setNewSlot({ ...newSlot, room: e.target.value })}
                        className="w-full bg-navy-950 border border-navy-600 rounded-lg p-2 text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Subject Course *</label>
                    <input
                      type="text"
                      required
                      value={newSlot.subject}
                      onChange={(e) => setNewSlot({ ...newSlot, subject: e.target.value })}
                      placeholder="e.g. Quantum Physics"
                      className="w-full bg-navy-950 border border-navy-600 rounded-lg p-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Teacher / Advisor *</label>
                    <select
                      value={newSlot.teacher}
                      onChange={(e) => setNewSlot({ ...newSlot, teacher: e.target.value })}
                      className="w-full bg-navy-950 border border-navy-600 rounded-lg p-2 text-white"
                    >
                      {teachers.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                    </select>
                  </div>

                  <div className="flex gap-2 justify-end pt-3 border-t border-navy-600">
                    <button type="button" onClick={() => setIsAddingSlot(false)} className="px-3 py-1.5 bg-navy-800 rounded-lg text-white">Cancel</button>
                    <button type="submit" className="px-3.5 py-1.5 bg-gold-400 text-navy-950 rounded-lg font-bold">Add Period</button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Daily registers attendance logs */}
        {activeTab === 'attendance' && (
          <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 space-y-5">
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
                </div>
              </div>

              <div className="flex gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={handleBulkMarkPresent}
                  className="px-3.5 py-1.5 bg-navy-900 border border-navy-600 rounded-xl text-xs text-white hover:bg-navy-950 flex items-center gap-1 font-semibold cursor-pointer"
                >
                  🟢 Bulk Mark Present
                </button>
                <button className="px-3 py-1.5 bg-navy-900 border border-navy-600 rounded-xl text-xs text-slate-400 hover:text-white flex items-center gap-1">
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
          </div>
        )}

        {/* TAB 4: Gradebook entry grid, status publish toggles, report generator */}
        {activeTab === 'exams' && (
          <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 space-y-6">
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
                    onClick={() => setExamStatus(examStatus === 'Draft' ? 'Published' : 'Draft')}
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

      </div>
    </div>
  );
}
