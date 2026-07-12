import React, { useState } from 'react';
import {
  Search,
  Filter,
  UserPlus,
  Trash2,
  MoreVertical,
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit2,
  Trash,
  Upload,
  FileText,
  CreditCard,
  CheckCircle,
  X,
  Plus,
  Award,
  Shield,
  Star,
  Sparkles,
  Brain,
  HelpCircle,
  Send,
  PlayCircle,
  BookOpen,
  Mic,
  MicOff
} from 'lucide-react';
import { Student, Guardian, FeeInvoice } from '../types';
import { jsPDF } from 'jspdf';

const defaultBadgesList = [
  { id: 'b-top', name: 'Top Performer', icon: '🏆', description: 'Awarded for maintaining exemplary academic marks.', awardedAt: '2026-06-15' },
  { id: 'b-att', name: 'Perfect Attendance', icon: '📅', description: 'Maintained an outstanding attendance rate above 98%.', awardedAt: '2026-06-15' },
  { id: 'b-part', name: 'Participation Star', icon: '⭐', description: 'Actively participated and contributed in class discussions.', awardedAt: '2026-06-15' },
  { id: 'b-spark', name: 'Creative Spark', icon: '🎨', description: 'Exhibited extraordinary creativity in arts or music.', awardedAt: '2026-06-15' },
  { id: 'b-stem', name: 'STEM Explorer', icon: '🔬', description: 'Demonstrated exceptional curiosity and skill in STEM courses.', awardedAt: '2026-06-15' }
];

interface StudentModuleProps {
  students: Student[];
  guardians: Guardian[];
  invoices: FeeInvoice[];
  onAddStudent: (student: any) => void;
  onEditStudent: (student: Student) => void;
  onDeleteStudent: (id: string) => void;
  onDeleteMultipleStudents: (ids: string[]) => void;
  userRole?: 'Admin' | 'Teacher' | 'Parent' | 'Student';
}

export default function StudentModule({
  students,
  guardians,
  invoices,
  onAddStudent,
  onEditStudent,
  onDeleteStudent,
  onDeleteMultipleStudents,
  userRole = 'Admin'
}: StudentModuleProps) {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [activeProfileTab, setActiveProfileTab] = useState<'overview' | 'attendance' | 'fees' | 'exams' | 'documents' | 'gamification' | 'learning_path'>('overview');

  // Search & Filtering States
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState('All');
  const [sectionFilter, setSectionFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name');

  // Drawer / Form States
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [formStudent, setFormStudent] = useState<any>({
    name: '',
    email: '',
    phone: '',
    gradeLevel: 'Grade 12',
    section: 'A',
    dob: '2009-01-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150&auto=format&fit=crop',
    guardianName: '',
    guardianEmail: '',
    guardianPhone: '',
    guardianRelationship: 'Father'
  });

  // Selection / Deletion states
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // Gamification & AI Learning Path States
  const [localStudents, setLocalStudents] = useState<Student[]>(students);
  const [aiLearningPaths, setAiLearningPaths] = useState<Record<string, any>>({});
  const [isGeneratingPath, setIsGeneratingPath] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Forms for awarding points/badges inside profile
  const [pointsToAward, setPointsToAward] = useState(50);
  const [pointsReason, setPointsReason] = useState('Perfect Attendance');
  const [badgeToAward, setBadgeToAward] = useState('b-part');

  // Interactive Quiz states inside learning path
  const [quizAnswerSelected, setQuizAnswerSelected] = useState<string | null>(null);
  const [quizChecked, setQuizChecked] = useState(false);
  const [quizCorrect, setQuizCorrect] = useState(false);
  const [quizScoreAwarded, setQuizScoreAwarded] = useState(false);

  // Voice Memo / Progress Dictation state
  const [isDictating, setIsDictating] = useState(false);
  const [dictationText, setDictationText] = useState('');
  const [dictationUnsupported, setDictationUnsupported] = useState(false);
  const [voiceNotes, setVoiceNotes] = useState<Record<string, { id: string; text: string; date: string; category: string }[]>>({
    'std-1': [
      { id: 'v1', text: 'Shows exceptional focus and participation in math class today.', date: '2026-07-09', category: 'Academic' },
      { id: 'v2', text: 'Helped a classmate clean up the biology workstation after the practical experiment.', date: '2026-07-10', category: 'Behavioral' }
    ],
    'std-2': [
      { id: 'v3', text: 'Struggled a bit with reading comprehension questions. Recommended extra tutoring practice.', date: '2026-07-10', category: 'Academic' }
    ]
  });
  const [noteCategory, setNoteCategory] = useState<'Academic' | 'Behavioral' | 'Progress' | 'Other'>('Academic');

  const startDictation = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setDictationUnsupported(true);
      setIsDictating(true);
      // Simulate dictation transcript delivery as a safe fallback inside iframes
      setTimeout(() => {
        setDictationText(prev => prev + (prev ? " " : "") + "The student displayed great academic focus and proactively helped coordinate the group lab activity.");
        setIsDictating(false);
      }, 1500);
      return;
    }
    
    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      
      recognition.onstart = () => {
        setIsDictating(true);
      };
      
      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsDictating(false);
      };
      
      recognition.onend = () => {
        setIsDictating(false);
      };
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setDictationText(prev => prev + (prev ? " " : "") + transcript);
      };
      
      recognition.start();
    } catch (err) {
      console.error(err);
      setIsDictating(false);
    }
  };

  const handleSaveVoiceNote = (studentId: string) => {
    if (!dictationText.trim()) return;
    const newNote = {
      id: `vn-${Date.now()}`,
      text: dictationText.trim(),
      date: new Date().toISOString().split('T')[0],
      category: noteCategory
    };
    setVoiceNotes(prev => ({
      ...prev,
      [studentId]: [newNote, ...(prev[studentId] || [])]
    }));
    setDictationText('');
  };

  const handleDeleteVoiceNote = (studentId: string, noteId: string) => {
    setVoiceNotes(prev => ({
      ...prev,
      [studentId]: (prev[studentId] || []).filter(n => n.id !== noteId)
    }));
  };

  const handleToggleTag = (studentId: string, tag: string) => {
    const studentToUpdate = localStudents.find(s => s.id === studentId);
    if (!studentToUpdate) return;

    const currentTags = studentToUpdate.tags || [];
    const nextTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag)
      : [...currentTags, tag];

    const updatedStudent: Student = {
      ...studentToUpdate,
      tags: nextTags
    };

    // Propagate up to parent (which syncs with Firestore)
    onEditStudent(updatedStudent);

    // Update state locally
    setLocalStudents(prev => prev.map(s => s.id === studentId ? updatedStudent : s));
    if (selectedStudent && selectedStudent.id === studentId) {
      setSelectedStudent(updatedStudent);
    }
  };

  // Synchronize prop students with local students
  React.useEffect(() => {
    setLocalStudents(students);
  }, [students]);

  // Helper to generate consistent student grades
  const getStudentGrades = (student: Student) => {
    const hash = student.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return [
      { subject: 'Mathematics & Algebra', score: Math.max(45, Math.min(100, 65 + (hash % 31))) },
      { subject: 'Biology & Natural Science', score: Math.max(45, Math.min(100, 70 + (hash % 26))) },
      { subject: 'English Literature & Composition', score: Math.max(45, Math.min(100, 60 + (hash % 36))) },
      { subject: 'Studio Art & Creativity', score: Math.max(45, Math.min(100, 75 + (hash % 21))) },
      { subject: 'World History & Civilizations', score: Math.max(45, Math.min(100, 65 + (hash % 31))) }
    ];
  };

  // Bulk CSV & Export States/Functions
  const [showImportModal, setShowImportModal] = useState(false);
  // csvPreviewList will hold elements like: { student: any, errors: { field: string; message: string }[] }
  const [csvPreviewList, setCsvPreviewList] = useState<{ student: any; errors: { field: string; message: string }[] }[]>([]);

  // Robust line-by-line CSV parser handling double quotes & embedded commas
  const parseCSVLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  };

  const handleCSVImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (!text) return;
      
      const lines = text.split(/\r?\n/);
      if (lines.length === 0) return;
      
      // Find first non-empty line as header
      let headerIndex = -1;
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].trim()) {
          headerIndex = i;
          break;
        }
      }
      if (headerIndex === -1) return;
      
      const rawHeaders = parseCSVLine(lines[headerIndex]);
      const headers = rawHeaders.map(h => h.toLowerCase().replace(/["']/g, '').trim());
      
      const importedRows: { student: any; errors: { field: string; message: string }[] }[] = [];
      
      for (let i = headerIndex + 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        const cols = parseCSVLine(line);
        if (cols.length === 0 || (cols.length === 1 && !cols[0])) continue;
        
        // Map headers to fields
        const rowObj: any = {};
        cols.forEach((val, idx) => {
          const cleanVal = val.replace(/^["']|["']$/g, '').trim();
          const headerName = headers[idx] || `col_${idx}`;
          rowObj[headerName] = cleanVal;
        });

        // Resolve mapped fields with case insensitivity
        const keys = Object.keys(rowObj);
        const getVal = (possibleKeys: string[], defaultVal = '') => {
          const foundKey = keys.find(k => possibleKeys.includes(k.toLowerCase().replace(/[\s_-]/g, '')));
          return foundKey ? rowObj[foundKey] : defaultVal;
        };

        const name = getVal(['name', 'fullname', 'studentname', 'nameoncard', 'studentfullname']);
        const email = getVal(['email', 'emailaddress', 'mail', 'studentemail']);
        const phone = getVal(['phone', 'phonenumber', 'telephone', 'mobile', 'cellphone']);
        let gradeLevel = getVal(['grade', 'gradelevel', 'classlevel', 'year']);
        let section = getVal(['section', 'division', 'class', 'group', 'room']);
        const dob = getVal(['dob', 'birthdate', 'dateofbirth', 'birth']);
        const status = getVal(['status', 'enrollmentstatus', 'state']);

        // Format sanitizations
        if (gradeLevel && !gradeLevel.toLowerCase().startsWith('grade')) {
          if (/^\d+$/.test(gradeLevel)) {
            gradeLevel = `Grade ${gradeLevel}`;
          }
        }

        const studentData = {
          name: name || '',
          email: email || '',
          phone: phone || '',
          gradeLevel: gradeLevel || 'Grade 10',
          section: (section || 'A').toUpperCase(),
          dob: dob || '',
          status: status || 'Active',
          admissionNo: `ADM${Math.floor(100000 + Math.random() * 900000)}`,
          enrollDate: new Date().toISOString().split('T')[0]
        };

        // Run thorough validation checks
        const errors: { field: string; message: string }[] = [];
        
        // Name Validation
        if (!studentData.name.trim()) {
          errors.push({ field: 'name', message: 'Name is required' });
        } else if (studentData.name.trim().length < 2) {
          errors.push({ field: 'name', message: 'Name must be at least 2 characters' });
        } else if (/[0-9]/.test(studentData.name)) {
          errors.push({ field: 'name', message: 'Name cannot contain numeric digits' });
        }

        // Email Validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!studentData.email.trim()) {
          errors.push({ field: 'email', message: 'Email address is required' });
        } else if (!emailRegex.test(studentData.email.trim())) {
          errors.push({ field: 'email', message: 'Invalid email address format' });
        } else {
          const isDuplicate = localStudents.some(
            exist => exist.email.toLowerCase() === studentData.email.trim().toLowerCase()
          );
          if (isDuplicate) {
            errors.push({ field: 'email', message: 'Email matches an existing student record' });
          }
        }

        // Phone Validation
        if (studentData.phone.trim() && studentData.phone.replace(/\D/g, '').length < 5) {
          errors.push({ field: 'phone', message: 'Phone number must have at least 5 digits' });
        }

        // Grade Level Validation
        const validGrades = [
          'Pre-K', 'Kindergarten', 'Grade 1', 'Grade 2', 'Grade 3', 
          'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 
          'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'
        ];
        if (!studentData.gradeLevel.trim()) {
          errors.push({ field: 'gradeLevel', message: 'Grade Level is required' });
        } else if (!validGrades.includes(studentData.gradeLevel)) {
          errors.push({ field: 'gradeLevel', message: 'Invalid Grade (e.g., use "Grade 1" to "Grade 12")' });
        }

        // Section Validation
        if (!studentData.section.trim()) {
          errors.push({ field: 'section', message: 'Section is required' });
        } else if (studentData.section.length > 3) {
          errors.push({ field: 'section', message: 'Section/Class cannot exceed 3 characters' });
        }

        // Date of Birth Validation
        if (!studentData.dob.trim()) {
          errors.push({ field: 'dob', message: 'Date of birth is required' });
        } else {
          const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
          if (!dateRegex.test(studentData.dob)) {
            errors.push({ field: 'dob', message: 'Date of birth must use YYYY-MM-DD format' });
          } else {
            const parsedDate = Date.parse(studentData.dob);
            if (isNaN(parsedDate)) {
              errors.push({ field: 'dob', message: 'Invalid calendar date' });
            } else {
              const dateObj = new Date(studentData.dob);
              const today = new Date();
              if (dateObj >= today) {
                errors.push({ field: 'dob', message: 'Date of birth must be in the past' });
              } else {
                const age = today.getFullYear() - dateObj.getFullYear();
                if (age < 3 || age > 25) {
                  errors.push({ field: 'dob', message: `Age (${age}) lies outside school boundaries (3-25)` });
                }
              }
            }
          }
        }

        // Status Validation
        const validStatuses = ['Active', 'Inactive', 'Graduated', 'Suspended'];
        if (studentData.status && !validStatuses.includes(studentData.status)) {
          errors.push({ field: 'status', message: 'Status must be Active, Inactive, Graduated, or Suspended' });
        }

        importedRows.push({
          student: studentData,
          errors
        });
      }

      if (importedRows.length > 0) {
        setCsvPreviewList(importedRows);
        setShowImportModal(true);
      } else {
        alert("No valid student records found in the provided file. Please verify formatting.");
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const downloadCSVTemplate = () => {
    const headers = 'Name,Email,Phone,Grade Level,Section,DOB,Status';
    const sampleRows = [
      'Jean Grey,jgrey@student.edu,555-0101,Grade 12,A,2009-01-01,Active',
      'Scott Summers,ssummers@student.edu,555-0102,Grade 12,B,2008-11-20,Active',
      'Ororo Munroe,omunroe@student.edu,555-0103,Grade 11,C,2009-05-15,Active'
    ].join('\n');
    const csvContent = "data:text/csv;charset=utf-8," + [headers, sampleRows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "edusphere_bulk_students_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToExcel = () => {
    // Generate CSV content
    const headers = ['Student ID', 'Name', 'Email', 'Phone', 'Grade', 'Class', 'Enrollment Date', 'Status', 'Attendance Rate', 'Fee Status'];
    const rows = filteredStudents.map(s => [
      s.admissionNo,
      s.name,
      s.email,
      s.phone,
      s.gradeLevel,
      s.section,
      s.enrollDate,
      s.status,
      `${s.attendanceRate}%`,
      s.feeStatus
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(","))].join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `student_directory_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    
    doc.setFillColor(10, 19, 48);
    doc.rect(0, 0, 210, 25, 'F');
    doc.setFillColor(244, 194, 76);
    doc.rect(0, 25, 210, 2, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('EDUSPHERE ACADEMY - STUDENT DIRECTORY', 15, 15);
    doc.setFontSize(8);
    doc.setFont('Helvetica', 'normal');
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 15, 21);

    // Headers
    doc.setFillColor(240, 244, 248);
    doc.rect(10, 35, 190, 8, 'F');
    
    doc.setTextColor(10, 19, 48);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('Student ID', 12, 40);
    doc.text('Name', 35, 40);
    doc.text('Grade & Class', 75, 40);
    doc.text('Enroll Date', 105, 40);
    doc.text('Guardian', 130, 40);
    doc.text('Fee Status', 165, 40);
    doc.text('Attend %', 188, 40);

    let currentY = 47;
    doc.setFont('Helvetica', 'normal');
    filteredStudents.slice(0, 25).forEach((s, idx) => {
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(10, currentY - 4, 190, 6, 'F');
      }
      const parent = guardians.find(g => g.studentIds.includes(s.id));
      const guardianName = parent ? parent.name : 'N/A';

      doc.text(s.admissionNo, 12, currentY);
      doc.text(s.name.substring(0, 20), 35, currentY);
      doc.text(`${s.gradeLevel} - ${s.section}`, 75, currentY);
      doc.text(s.enrollDate, 105, currentY);
      doc.text(guardianName.substring(0, 18), 130, currentY);
      doc.text(s.feeStatus, 165, currentY);
      doc.text(`${s.attendanceRate}%`, 188, currentY);
      
      currentY += 6;
    });

    if (filteredStudents.length > 25) {
      doc.setFont('Helvetica', 'italic');
      doc.setFontSize(7);
      doc.text(`... and ${filteredStudents.length - 25} more students filtered.`, 15, currentY);
    }

    doc.save(`student_directory_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const handlePrint = () => {
    window.print();
  };

  const generateReportCardPdf = (student: Student) => {
    const doc = new jsPDF();
    
    doc.setFillColor(10, 19, 48);
    doc.rect(0, 0, 210, 35, 'F');
    doc.setFillColor(244, 194, 76);
    doc.rect(0, 35, 210, 2.5, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('EDUSPHERE ACADEMY REPORT CARD', 15, 16);
    doc.setFontSize(8);
    doc.setFont('Helvetica', 'normal');
    doc.text('OFFICIAL ACADEMIC ACHIEVEMENT RECORD', 15, 24);

    // Info panel
    doc.setFillColor(245, 247, 250);
    doc.rect(15, 45, 180, 28, 'F');
    doc.setTextColor(10, 19, 48);
    doc.setFontSize(9);
    doc.setFont('Helvetica', 'bold');
    doc.text('Student Name:', 20, 51);
    doc.setFont('Helvetica', 'normal');
    doc.text(student.name, 50, 51);

    doc.setFont('Helvetica', 'bold');
    doc.text('Admission No:', 20, 59);
    doc.setFont('Helvetica', 'normal');
    doc.text(student.admissionNo, 50, 59);

    doc.setFont('Helvetica', 'bold');
    doc.text('Grade & Division:', 20, 67);
    doc.setFont('Helvetica', 'normal');
    doc.text(`${student.gradeLevel} - Section ${student.section}`, 50, 67);

    doc.setFont('Helvetica', 'bold');
    doc.text('Term Evaluation:', 115, 51);
    doc.setFont('Helvetica', 'normal');
    doc.text('Final Semester Grade', 145, 51);

    doc.setFont('Helvetica', 'bold');
    doc.text('Date Issued:', 115, 59);
    doc.setFont('Helvetica', 'normal');
    doc.text(new Date().toISOString().split('T')[0], 145, 59);

    doc.setFont('Helvetica', 'bold');
    doc.text('Attendance Rate:', 115, 67);
    doc.setFont('Helvetica', 'normal');
    doc.text(`${student.attendanceRate}%`, 145, 67);

    // Table
    doc.setFontSize(11);
    doc.setFont('Helvetica', 'bold');
    doc.text('Course Grades & Assessments', 15, 85);

    doc.setFillColor(10, 19, 48);
    doc.rect(15, 90, 180, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.text('Subject', 20, 95);
    doc.text('Marks', 120, 95);
    doc.text('Status', 145, 95);
    doc.text('Grade letter', 170, 95);

    const grades = getStudentGrades(student);
    let currY = 98;
    doc.setTextColor(10, 19, 48);
    grades.forEach((g, idx) => {
      if (idx % 2 === 1) {
        doc.setFillColor(245, 247, 250);
        doc.rect(15, currY, 180, 8, 'F');
      }
      doc.setFont('Helvetica', 'normal');
      doc.text(g.subject, 20, currY + 5);
      doc.text(`${g.score}`, 120, currY + 5);
      doc.text('Pass', 145, currY + 5);
      const l = g.score >= 90 ? 'A' : g.score >= 80 ? 'B' : g.score >= 70 ? 'C' : 'D';
      doc.setFont('Helvetica', 'bold');
      doc.text(l, 170, currY + 5);
      currY += 8;
    });

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(7);
    doc.text('Principal Signature: _______________________', 15, currY + 25);
    doc.text('Class Teacher Signature: _________________', 115, currY + 25);

    doc.save(`Report_Card_${student.name.replace(/\s+/g, '_')}.pdf`);
  };

  const handleAwardPoints = (studentId: string, pts: number, reason: string) => {
    setLocalStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        return {
          ...s,
          points: (s.points || 0) + pts
        };
      }
      return s;
    }));
    
    if (selectedStudent && selectedStudent.id === studentId) {
      setSelectedStudent(prev => prev ? { ...prev, points: (prev.points || 0) + pts } : null);
    }
  };

  const handleAwardBadge = (studentId: string, badgeId: string) => {
    const badgeObj = defaultBadgesList.find(b => b.id === badgeId);
    if (!badgeObj) return;

    setLocalStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        const currentBadges = s.badges || [];
        if (currentBadges.some(b => b.id === badgeId)) return s;
        return {
          ...s,
          badges: [...currentBadges, { ...badgeObj, awardedAt: new Date().toISOString().split('T')[0] }]
        };
      }
      return s;
    }));

    if (selectedStudent && selectedStudent.id === studentId) {
      setSelectedStudent(prev => {
        if (!prev) return null;
        const currentBadges = prev.badges || [];
        if (currentBadges.some(b => b.id === badgeId)) return prev;
        return {
          ...prev,
          badges: [...currentBadges, { ...badgeObj, awardedAt: new Date().toISOString().split('T')[0] }]
        };
      });
    }
  };

  const generateAILearningPath = async (student: Student) => {
    setIsGeneratingPath(true);
    setAiError(null);
    setQuizAnswerSelected(null);
    setQuizChecked(false);
    setQuizCorrect(false);
    setQuizScoreAwarded(false);

    try {
      const grades = getStudentGrades(student);
      const res = await fetch('/api/learning-path', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: student.name,
          gradeLevel: student.gradeLevel,
          subjectGrades: grades
        })
      });

      if (!res.ok) {
        throw new Error('Failed to generate path from server API');
      }

      const data = await res.json();
      setAiLearningPaths(prev => ({
        ...prev,
        [student.id]: data
      }));
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'Error occurred while contacting EduSphere AI services.');
    } finally {
      setIsGeneratingPath(false);
    }
  };

  // Row operations popup
  const [activeRowMenu, setActiveRowMenu] = useState<string | null>(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Grade lists for filters
  const grades = [
    'Pre-K', 'Kindergarten', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4',
    'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10',
    'Grade 11', 'Grade 12'
  ];

  // PDF Generators (Highly robust and beautiful using jsPDF)
  const generateStudentIdCard = (student: Student) => {
    const doc = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: [54, 86] // Standard credit card size CR80
    });

    // Front of the ID Card
    // Navy Background Header
    doc.setFillColor(10, 19, 48); // #0A1330 Navy 900
    doc.rect(0, 0, 54, 25, 'F');

    // Header Gold Stripe
    doc.setFillColor(244, 194, 76); // #F4C24C Gold 400
    doc.rect(0, 25, 54, 1.5, 'F');

    // School Title
    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('EDUSPHERE ACADEMY', 27, 10, { align: 'center' });
    doc.setFontSize(6);
    doc.setFont('Helvetica', 'normal');
    doc.text('STUDENT IDENTIFICATION', 27, 15, { align: 'center' });

    // Draw circular placeholder or text
    doc.setFillColor(230, 230, 230);
    doc.rect(17, 30, 20, 20, 'F');
    doc.setDrawColor(244, 194, 76);
    doc.rect(17, 30, 20, 20, 'D');

    // Photo details
    doc.setTextColor(10, 19, 48);
    doc.setFontSize(8);
    doc.setFont('Helvetica', 'bold');
    doc.text(student.name, 27, 56, { align: 'center' });

    doc.setTextColor(100, 100, 100);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(6);
    doc.text(`ID: ${student.admissionNo}`, 27, 61, { align: 'center' });
    doc.text(`Grade: ${student.gradeLevel} - ${student.section}`, 27, 65, { align: 'center' });

    // Footer contact
    doc.setFillColor(10, 19, 48);
    doc.rect(0, 80, 54, 6, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(5);
    doc.text('Valid for Academic Year 2026–2027', 27, 84, { align: 'center' });

    doc.save(`Student_ID_${student.name.replace(/\s+/g, '_')}.pdf`);
  };

  const generateAcademicTranscript = (student: Student) => {
    const doc = new jsPDF();
    
    // Header Logo/Band
    doc.setFillColor(6, 11, 28); // Deep Navy
    doc.rect(0, 0, 210, 40, 'F');

    doc.setFillColor(244, 194, 76); // Gold line
    doc.rect(0, 40, 210, 3, 'F');

    // School Details
    doc.setTextColor(255, 255, 255);
    doc.setFont('Times', 'italic');
    doc.setFontSize(26);
    doc.text('EduSphere Academy', 15, 20);
    
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.text('100 University Ave, Tech City, TC 94016 | edusphere.edu', 15, 30);
    
    // Certificate Title
    doc.setTextColor(10, 19, 48);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('OFFICIAL ACADEMIC TRANSCRIPT', 105, 58, { align: 'center' });

    // Student Info Panel
    doc.setFillColor(240, 244, 248);
    doc.rect(15, 68, 180, 32, 'F');

    doc.setFontSize(10);
    doc.setTextColor(10, 19, 48);
    doc.setFont('Helvetica', 'bold');
    doc.text('Student Name:', 20, 75);
    doc.setFont('Helvetica', 'normal');
    doc.text(student.name, 50, 75);

    doc.setFont('Helvetica', 'bold');
    doc.text('Admission No:', 20, 83);
    doc.setFont('Helvetica', 'normal');
    doc.text(student.admissionNo, 50, 83);

    doc.setFont('Helvetica', 'bold');
    doc.text('Grade Level:', 20, 91);
    doc.setFont('Helvetica', 'normal');
    doc.text(`${student.gradeLevel} (Section ${student.section})`, 50, 91);

    doc.setFont('Helvetica', 'bold');
    doc.text('Date of Birth:', 115, 75);
    doc.setFont('Helvetica', 'normal');
    doc.text(student.dob, 145, 75);

    doc.setFont('Helvetica', 'bold');
    doc.text('Enroll Date:', 115, 83);
    doc.setFont('Helvetica', 'normal');
    doc.text(student.enrollDate, 145, 83);

    doc.setFont('Helvetica', 'bold');
    doc.text('Attendance Rate:', 115, 91);
    doc.setFont('Helvetica', 'normal');
    doc.text(`${student.attendanceRate}%`, 145, 91);

    // Subject Scores Title
    doc.setFontSize(12);
    doc.setFont('Helvetica', 'bold');
    doc.text('Term Performance Grades', 15, 114);

    // Score Table Header
    doc.setFillColor(10, 19, 48);
    doc.rect(15, 120, 180, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.text('Subject Course Name', 20, 125);
    doc.text('Grade Mark', 120, 125);
    doc.text('Credit Units', 150, 125);
    doc.text('Grade Points (GPA)', 175, 125);

    // Scores Rows
    const subjects = [
      { name: 'Mathematics & Algebra', score: 'A', credits: '4.0', gpa: '4.00' },
      { name: 'Biology & Natural Science', score: 'A', credits: '4.0', gpa: '4.00' },
      { name: 'English Literature & Composition', score: 'B', credits: '3.0', gpa: '3.00' },
      { name: 'Studio Art & Creativity', score: 'A', credits: '2.0', gpa: '4.00' },
      { name: 'World History & Civilizations', score: 'B', credits: '3.0', gpa: '3.00' }
    ];

    let currentY = 128;
    doc.setTextColor(10, 19, 48);
    subjects.forEach((subj, index) => {
      if (index % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(15, currentY, 180, 8, 'F');
      }
      doc.text(subj.name, 20, currentY + 5);
      doc.text(subj.score, 120, currentY + 5);
      doc.text(subj.credits, 150, currentY + 5);
      doc.text(subj.gpa, 175, currentY + 5);
      currentY += 8;
    });

    // Summary Credits box
    doc.setDrawColor(200, 200, 200);
    doc.rect(15, currentY + 5, 180, 16);
    doc.setFont('Helvetica', 'bold');
    doc.text('Cumulative GPA: 3.65', 20, currentY + 12);
    doc.text('Academic Standing: Exemplary', 115, currentY + 12);

    // Signatures
    doc.setFont('Helvetica', 'normal');
    doc.text('Registrar Signature: _______________________', 15, currentY + 38);
    doc.text('Date: 2026-07-09', 145, currentY + 38);

    doc.save(`Academic_Transcript_${student.name.replace(/\s+/g, '_')}.pdf`);
  };

  // Directory handlers
  const handleCheckboxChange = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const shownIds = filteredStudents.map(s => s.id);
      setSelectedIds(shownIds);
    } else {
      setSelectedIds([]);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mappedFeeStatus = 
      formStudent.feePlan === 'Fully Paid' ? 'Paid' :
      formStudent.feePlan === 'Half Payment Plan' ? 'Partial' : 'Overdue';

    onAddStudent({
      name: formStudent.name,
      email: formStudent.email,
      phone: formStudent.phone,
      gradeLevel: formStudent.gradeLevel,
      section: formStudent.section,
      dob: formStudent.dob,
      status: formStudent.status,
      photoUrl: formStudent.photoUrl,
      guardianIds: [], // handles creation internally
      documents: [],
      guardianName: formStudent.guardianName,
      guardianEmail: formStudent.guardianEmail,
      guardianPhone: formStudent.guardianPhone,
      guardianRelationship: formStudent.guardianRelationship,
      feeStatus: mappedFeeStatus
    });
    setIsAddDrawerOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setFormStudent({
      name: '',
      email: '',
      phone: '',
      gradeLevel: 'Grade 12',
      section: 'A',
      dob: '2009-01-01',
      status: 'Active',
      photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150&auto=format&fit=crop',
      guardianName: '',
      guardianEmail: '',
      guardianPhone: '',
      guardianRelationship: 'Father',
      feePlan: 'Deferred Payment Plan'
    });
  };

  const handleBulkDelete = () => {
    if (deleteConfirmText === 'DELETE') {
      onDeleteMultipleStudents(selectedIds);
      setSelectedIds([]);
      setShowConfirmModal(false);
      setDeleteConfirmText('');
    }
  };

  // Searching & Filtering core logic
  const filteredStudents = localStudents.filter(student => {
    const studentGuardians = guardians.filter(g => g.studentIds.includes(student.id));
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          student.admissionNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          studentGuardians.some(g => 
                            g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            g.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            g.phone.toLowerCase().includes(searchQuery.toLowerCase())
                          );
    
    const matchesGrade = gradeFilter === 'All' || student.gradeLevel === gradeFilter;
    const matchesSection = sectionFilter === 'All' || student.section === sectionFilter;
    
    let matchesStatus = true;
    if (statusFilter !== 'All') {
      if (statusFilter === 'Active') matchesStatus = student.status === 'Active';
      else if (statusFilter === 'Alumni') matchesStatus = student.status === 'Graduated';
      else if (statusFilter === 'On Hold') matchesStatus = student.status === 'Inactive' || student.status === 'Suspended';
    }

    return matchesSearch && matchesGrade && matchesSection && matchesStatus;
  }).sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'admissionNo') return a.admissionNo.localeCompare(b.admissionNo);
    if (sortBy === 'attendanceRate') return b.attendanceRate - a.attendanceRate;
    return 0;
  });

  // Paginated List
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="space-y-6" id="student-module-container">
      {/* If a Student Profile is active, show the details view */}
      {selectedStudent ? (
        <div className="bg-navy-800 border border-navy-600 rounded-2xl p-6 relative">
          {/* Back Action Header */}
          <button
            onClick={() => setSelectedStudent(null)}
            className="mb-4 inline-flex items-center gap-1.5 text-xs text-gold-400 hover:text-gold-500 font-semibold cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Directory List
          </button>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-navy-600/60 pb-6 mb-6">
            <div className="flex items-center gap-4">
              <img
                src={selectedStudent.photoUrl}
                alt={selectedStudent.name}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-2xl object-cover border-2 border-gold-400"
              />
              <div>
                <h2 className="font-serif text-2xl font-bold text-white flex flex-wrap items-center gap-2">
                  {selectedStudent.name}
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                    selectedStudent.status === 'Active' ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20' :
                    selectedStudent.status === 'Suspended' ? 'bg-red-400/10 text-red-400 border border-red-400/20' :
                    'bg-slate-400/10 text-slate-400 border border-slate-400/20'
                  }`}>
                    {selectedStudent.status}
                  </span>
                  {selectedStudent.tags && selectedStudent.tags.map(tag => (
                    <span key={tag} className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${
                      tag === 'Gifted' ? 'bg-amber-400/10 text-amber-400 border border-amber-400/25' :
                      tag === 'Needs Improvement' ? 'bg-rose-500/15 text-rose-400 border border-rose-500/25' :
                      tag === 'English Learner' ? 'bg-sky-400/10 text-sky-400 border border-sky-400/25' :
                      'bg-indigo-400/10 text-indigo-400 border border-indigo-400/25'
                    }`}>
                      {tag}
                    </span>
                  ))}
                </h2>
                <p className="text-slate-400 text-xs mt-0.5">
                  ID: {selectedStudent.admissionNo} | Grade: {selectedStudent.gradeLevel} - {selectedStudent.section}
                </p>
              </div>
            </div>

            {/* Quick Actions for Active Student */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => generateStudentIdCard(selectedStudent)}
                className="px-3.5 py-1.5 bg-navy-900 border border-navy-600 rounded-xl text-xs text-white hover:bg-navy-950 flex items-center gap-1.5 font-semibold cursor-pointer"
              >
                <CreditCard className="h-3.5 w-3.5 text-gold-400" />
                Download ID Card
              </button>
              <button
                onClick={() => generateAcademicTranscript(selectedStudent)}
                className="px-3.5 py-1.5 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs flex items-center gap-1.5 font-semibold cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download Transcript (PDF)
              </button>
            </div>
          </div>

          {/* Profile Details Tabs */}
          <div className="flex border-b border-navy-600/40 mb-6 overflow-x-auto scrollbar-hide">
            {(['overview', 'attendance', 'fees', 'exams', 'documents', 'gamification', 'learning_path'] as const).map((tab) => {
              const label = 
                tab === 'overview' ? 'Overview' :
                tab === 'attendance' ? 'Attendance' :
                tab === 'fees' ? 'Fees & Invoices' :
                tab === 'exams' ? 'Exams & Report Cards' :
                tab === 'documents' ? 'Documents' :
                tab === 'gamification' ? 'Gamification' :
                'AI Learning Path';
              
              return (
                <button
                  key={tab}
                  onClick={() => setActiveProfileTab(tab)}
                  className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider border-b-2 cursor-pointer transition whitespace-nowrap ${
                    activeProfileTab === tab
                      ? 'border-gold-400 text-gold-400 font-bold'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Tab Contents */}
          <div className="space-y-4">
            {activeProfileTab === 'overview' && (
              <div className="space-y-6">
                {/* Unified Info & Guardians */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-navy-900/40 p-5 rounded-xl border border-navy-600/40">
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-gold-400 uppercase tracking-wider font-mono">Personal Information</h4>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <span className="text-slate-400">Full Name:</span>
                      <span className="text-white font-medium">{selectedStudent.name}</span>
                      <span className="text-slate-400">Email Address:</span>
                      <span className="text-white font-medium">{selectedStudent.email}</span>
                      <span className="text-slate-400">Contact Phone:</span>
                      <span className="text-white font-medium">{selectedStudent.phone}</span>
                      <span className="text-slate-400">Date of Birth:</span>
                      <span className="text-white font-medium font-mono">{selectedStudent.dob}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-gold-400 uppercase tracking-wider font-mono">Schooling Enrolment</h4>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <span className="text-slate-400">Class Level:</span>
                      <span className="text-white font-medium">{selectedStudent.gradeLevel}</span>
                      <span className="text-slate-400">Class Division:</span>
                      <span className="text-white font-medium">Section {selectedStudent.section}</span>
                      <span className="text-slate-400">Admission No:</span>
                      <span className="text-white font-medium font-mono">{selectedStudent.admissionNo}</span>
                      <span className="text-slate-400">Enrolment Date:</span>
                      <span className="text-white font-medium font-mono">{selectedStudent.enrollDate}</span>
                    </div>
                  </div>
                </div>

                {/* Academic Progress Labels Manager (Teachers/Admins) */}
                <div className="bg-navy-900/40 p-5 rounded-xl border border-navy-600/40 space-y-3 animate-fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-semibold text-gold-400 uppercase tracking-wider font-mono">Academic Progress Labels</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">Tag this student with key indicators to track special academic programs, interventions, and achievements.</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 pt-1">
                    {(['Gifted', 'Needs Improvement', 'English Learner', 'Special Education', 'Honor Roll', 'Tutoring Req.'] as const).map(tag => {
                      const isTagged = (selectedStudent.tags || []).includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => handleToggleTag(selectedStudent.id, tag)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 border ${
                            isTagged
                              ? tag === 'Gifted' ? 'bg-amber-400/20 text-amber-300 border-amber-400/40 hover:bg-amber-400/30' :
                                tag === 'Needs Improvement' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 hover:bg-rose-500/30' :
                                tag === 'English Learner' ? 'bg-sky-400/20 text-sky-300 border-sky-400/40 hover:bg-sky-400/30' :
                                'bg-indigo-400/20 text-indigo-300 border-indigo-400/40 hover:bg-indigo-400/30'
                              : 'bg-navy-950 text-slate-400 border-navy-600/60 hover:text-white hover:border-slate-400'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            tag === 'Gifted' ? 'bg-amber-400' :
                            tag === 'Needs Improvement' ? 'bg-rose-400' :
                            tag === 'English Learner' ? 'bg-sky-400' :
                            'bg-indigo-400'
                          }`} />
                          {tag}
                          {isTagged && <span className="text-[10px] ml-0.5">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono px-1">Linked Guardians / Parents</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {guardians
                      .filter(g => g.studentIds.includes(selectedStudent.id))
                      .map(guardian => (
                        <div key={guardian.id} className="p-4 bg-navy-900/40 rounded-xl border border-navy-600/40">
                          <div className="flex items-center justify-between">
                            <h4 className="font-serif font-semibold text-white">{guardian.name}</h4>
                            <span className="text-[9px] font-bold text-gold-400 px-2 py-0.5 bg-gold-400/10 border border-gold-400/20 rounded uppercase">
                              {guardian.relationship}
                            </span>
                          </div>
                          <div className="space-y-1.5 text-xs text-slate-300 mt-3">
                            <p><strong className="text-slate-400 font-normal">Email:</strong> {guardian.email}</p>
                            <p><strong className="text-slate-400 font-normal">Phone:</strong> {guardian.phone}</p>
                            <p><strong className="text-slate-400 font-normal">Emergency Contact:</strong> {guardian.emergencyContact ? '🟢 Active' : '🔴 No'}</p>
                          </div>
                        </div>
                      ))}
                    {guardians.filter(g => g.studentIds.includes(selectedStudent.id)).length === 0 && (
                      <p className="text-xs text-slate-500 py-2">No linked guardians found.</p>
                    )}
                  </div>
                </div>

                {/* Voice Memos & Dictation Section */}
                <div className="space-y-4 border-t border-navy-600/40 pt-5 mt-4 animate-fade-in" id="voice-memo-section">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono px-1">🎙️ Teacher dictation voice memos & behavior notes</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">Record behavior dictations or academic notes about {selectedStudent.name}.</p>
                    </div>
                  </div>

                  {/* Dictation Box */}
                  <div className="p-4 bg-navy-950 border border-navy-600 rounded-xl space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-600/40 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-400 font-mono">Category:</span>
                        {(['Academic', 'Behavioral', 'Progress', 'Other'] as const).map(cat => (
                          <button
                            key={cat}
                            onClick={() => setNoteCategory(cat)}
                            className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase transition cursor-pointer ${
                              noteCategory === cat
                                ? 'bg-gold-400 text-navy-950'
                                : 'bg-navy-900 text-slate-400 hover:text-white border border-navy-600/60'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={startDictation}
                          disabled={isDictating}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border ${
                            isDictating
                              ? 'bg-red-500/10 text-red-500 border-red-500/30 animate-pulse'
                              : 'bg-gold-400 hover:bg-gold-500 text-navy-950 border-transparent'
                          }`}
                        >
                          {isDictating ? (
                            <>
                              <MicOff className="h-3.5 w-3.5 animate-spin" />
                              Dictating...
                            </>
                          ) : (
                            <>
                              <Mic className="h-3.5 w-3.5" />
                              Start Voice Dictation
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="relative">
                      <textarea
                        value={dictationText}
                        onChange={(e) => setDictationText(e.target.value)}
                        placeholder="Click 'Start Voice Dictation' to record with your microphone, or type your dictation note here directly..."
                        className="w-full h-24 bg-navy-900 border border-navy-600 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-gold-400 transition resize-none"
                      />
                      {isDictating && (
                        <div className="absolute top-2 right-2 flex items-center gap-1 bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded animate-pulse">
                          ● Recording Live
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-slate-400">
                        {dictationUnsupported ? (
                          <span className="text-amber-400 font-mono">⚠️ Sandbox Environment: Simulating dictation transcript text.</span>
                        ) : (
                          <span className="font-mono">🎤 Microphone ready for dictation.</span>
                        )}
                      </span>
                      <div className="flex gap-2">
                        {dictationText && (
                          <button
                            onClick={() => setDictationText('')}
                            className="px-3 py-1.5 bg-navy-900 text-slate-400 hover:text-white rounded-xl text-xs font-semibold cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                        <button
                          onClick={() => handleSaveVoiceNote(selectedStudent.id)}
                          disabled={!dictationText.trim()}
                          className={`px-4 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                            dictationText.trim()
                              ? 'bg-gold-400 hover:bg-gold-500 text-navy-950'
                              : 'bg-navy-900 text-slate-500 border border-navy-600/40 cursor-not-allowed'
                          }`}
                        >
                          Save Dictation Note
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* List of Saved Notes */}
                  <div className="space-y-2">
                    <h5 className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider font-mono">Saved Behavior & Progress Notes</h5>
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {(voiceNotes[selectedStudent.id] || []).length === 0 ? (
                        <p className="text-xs text-slate-500 italic py-2">No progress notes or dictations saved yet for this student.</p>
                      ) : (
                        (voiceNotes[selectedStudent.id] || []).map(note => (
                          <div key={note.id} className="p-3 bg-navy-900/60 border border-navy-600/40 rounded-xl flex items-start justify-between gap-3 hover:border-navy-600 transition">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                                  note.category === 'Academic' ? 'bg-blue-400/10 text-blue-400 border border-blue-400/20' :
                                  note.category === 'Behavioral' ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20' :
                                  note.category === 'Progress' ? 'bg-purple-400/10 text-purple-400 border border-purple-400/20' :
                                  'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20'
                                }`}>
                                  {note.category}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">{note.date}</span>
                              </div>
                              <p className="text-xs text-slate-200">{note.text}</p>
                            </div>
                            <button
                              onClick={() => handleDeleteVoiceNote(selectedStudent.id, note.id)}
                              className="p-1 text-slate-400 hover:text-red-400 transition cursor-pointer"
                              title="Delete note"
                            >
                              <Trash className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeProfileTab === 'attendance' && (
              <div className="space-y-4 bg-navy-900/40 p-4 rounded-xl border border-navy-600/40">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Attendance Track Registry</h4>
                  <span className="text-sm font-bold font-mono text-emerald-400">Attendance Rate: {selectedStudent.attendanceRate}%</span>
                </div>
                <div className="p-3 bg-navy-950 rounded-lg text-xs border border-navy-600/40 flex items-center justify-between">
                  <span>Daily check logs:</span>
                  <span className="text-emerald-400">🟢 Excellent! 100% attendance on last term classes.</span>
                </div>
              </div>
            )}

            {activeProfileTab === 'fees' && (
              <div className="space-y-4">
                <div className="p-4 bg-navy-900/40 rounded-xl border border-navy-600/40">
                  <h4 className="text-xs font-semibold text-gold-400 uppercase tracking-wider font-mono mb-3">Fee Status Overview</h4>
                  <div className="flex items-center justify-between text-xs text-white">
                    <span>Account Balance Status:</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      selectedStudent.feeStatus === 'Paid' ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20' :
                      selectedStudent.feeStatus === 'Partial' ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20' :
                      'bg-red-400/10 text-red-400 border border-red-400/20'
                    }`}>
                      {selectedStudent.feeStatus}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {invoices
                    .filter(inv => inv.studentId === selectedStudent.id)
                    .map(invoice => (
                      <div key={invoice.id} className="p-4 bg-navy-900/40 rounded-xl border border-navy-600/40 flex items-center justify-between">
                        <div>
                          <p className="text-xs text-slate-400 font-mono">Invoice #{invoice.id} - {invoice.items?.[0]?.label || 'Tuition Fee'}</p>
                          <h4 className="text-sm font-bold text-white mt-1">Outstanding Balance: ${invoice.balance.toLocaleString()}</h4>
                          <p className="text-[11px] text-slate-400">Due date: {invoice.dueDate}</p>
                        </div>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase ${
                          invoice.status === 'Paid' ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20' :
                          invoice.status === 'Partial' ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20' :
                          'bg-red-400/10 text-red-400 border border-red-400/20'
                        }`}>
                          {invoice.status}
                        </span>
                      </div>
                    ))}
                  {invoices.filter(inv => inv.studentId === selectedStudent.id).length === 0 && (
                    <div className="p-4 bg-navy-900/20 rounded-xl border border-navy-600/20 text-center text-xs text-slate-400">
                      No invoices recorded for this student.
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeProfileTab === 'exams' && (
              <div className="space-y-5 bg-navy-900/40 p-5 rounded-xl border border-navy-600/40">
                <div className="flex items-center justify-between pb-2 border-b border-navy-600/40">
                  <div>
                    <h4 className="text-xs font-semibold text-gold-400 uppercase tracking-wider font-mono">Exams & Academic Report Cards</h4>
                    <p className="text-[10px] text-slate-400 mt-1">Official scores secured during current term assessments.</p>
                  </div>
                  <button
                    onClick={() => generateReportCardPdf(selectedStudent)}
                    className="px-3.5 py-1.5 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-400/10"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Report Card (PDF)
                  </button>
                </div>

                <div className="space-y-2.5">
                  {getStudentGrades(selectedStudent).map((g, idx) => (
                    <div key={idx} className="p-3 bg-navy-950 rounded-xl border border-navy-600/40 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-[10px] font-mono text-slate-500 uppercase">Course Assessment</span>
                        <h5 className="font-semibold text-white mt-0.5">{g.subject}</h5>
                      </div>
                      <div className="flex items-center gap-4 font-mono">
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 block">SCORE</span>
                          <span className="text-white font-bold">{g.score} / 100</span>
                        </div>
                        <div className="text-center bg-navy-900 px-2.5 py-1 rounded-lg border border-navy-600">
                          <span className="text-[9px] text-slate-500 block">GRADE</span>
                          <span className="text-gold-400 font-bold">{g.score >= 90 ? 'A' : g.score >= 80 ? 'B' : g.score >= 70 ? 'C' : 'D'}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeProfileTab === 'documents' && (
              <div className="space-y-4 bg-navy-900/40 p-4 rounded-xl border border-navy-600/40">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono font-medium">Official Student Documents</h4>
                  <button className="px-3 py-1 bg-navy-800 text-white border border-navy-600 rounded-lg hover:bg-navy-900 transition flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                    <Upload className="h-3.5 w-3.5 text-gold-400" />
                    Upload File
                  </button>
                </div>
                <div className="space-y-2">
                  {/* Default structured official documents */}
                  <div className="p-3 bg-navy-950 rounded-xl border border-navy-600/40 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-rose-400" />
                      <div>
                        <p className="font-semibold text-white">Birth_Certificate.pdf</p>
                        <span className="text-[9px] text-slate-500 font-mono">Verified • Primary Document</span>
                      </div>
                    </div>
                    <button className="text-slate-400 hover:text-white flex items-center gap-1 font-semibold text-[11px] cursor-pointer">
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                  </div>

                  <div className="p-3 bg-navy-950 rounded-xl border border-navy-600/40 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-blue-400" />
                      <div>
                        <p className="font-semibold text-white">National_ID_Passport.pdf</p>
                        <span className="text-[9px] text-slate-500 font-mono">Verified • Government Issued</span>
                      </div>
                    </div>
                    <button className="text-slate-400 hover:text-white flex items-center gap-1 font-semibold text-[11px] cursor-pointer">
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                  </div>

                  <div className="p-3 bg-navy-950 rounded-xl border border-navy-600/40 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-emerald-400" />
                      <div>
                        <p className="font-semibold text-white">Academic_Transcripts_Historical.pdf</p>
                        <span className="text-[9px] text-slate-500 font-mono">Uploaded • Prior Term Transcript</span>
                      </div>
                    </div>
                    <button className="text-slate-400 hover:text-white flex items-center gap-1 font-semibold text-[11px] cursor-pointer">
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                  </div>

                  {selectedStudent.documents.map(doc => (
                    <div key={doc.id} className="p-3 bg-navy-950 rounded-xl border border-navy-600/40 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-gold-400" />
                        <div>
                          <p className="font-semibold text-white">{doc.name}</p>
                          <span className="text-[10px] text-slate-400 font-mono">Uploaded: {doc.uploadedAt}</span>
                        </div>
                      </div>
                      <button className="text-slate-400 hover:text-white flex items-center gap-1 font-semibold text-[11px] cursor-pointer">
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeProfileTab === 'gamification' && (
              <div className="space-y-6">
                {/* Gamification Stats Header */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 bg-gradient-to-br from-navy-900/60 to-navy-800/40 rounded-xl border border-navy-600/40 flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-gold-400/10 flex items-center justify-center border border-gold-400/20">
                      <Shield className="h-6 w-6 text-gold-400" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-mono font-bold text-slate-400">Total Points</span>
                      <h3 className="text-2xl font-bold text-white font-mono">{selectedStudent.points ?? 120} XP</h3>
                    </div>
                  </div>

                  <div className="p-4 bg-gradient-to-br from-navy-900/60 to-navy-800/40 rounded-xl border border-navy-600/40 flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-emerald-400/10 flex items-center justify-center border border-emerald-400/20">
                      <Award className="h-6 w-6 text-emerald-400" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-mono font-bold text-slate-400">Badges Unlocked</span>
                      <h3 className="text-2xl font-bold text-white font-mono">{(selectedStudent.badges ?? []).length} Badges</h3>
                    </div>
                  </div>

                  <div className="p-4 bg-gradient-to-br from-navy-900/60 to-navy-800/40 rounded-xl border border-navy-600/40 flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl bg-cyan-400/10 flex items-center justify-center border border-cyan-400/20">
                      <Star className="h-6 w-6 text-cyan-400" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-mono font-bold text-slate-400">Class Standing</span>
                      <h3 className="text-2xl font-bold text-white font-mono">
                        #{localStudents
                          .filter(s => s.gradeLevel === selectedStudent.gradeLevel)
                          .sort((a, b) => (b.points ?? 0) - (a.points ?? 0))
                          .findIndex(s => s.id === selectedStudent.id) + 1}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Badge Catalog / Current Badges */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="p-5 bg-navy-900/30 rounded-xl border border-navy-600/40">
                      <h3 className="font-serif text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <Award className="h-5 w-5 text-gold-400" /> Earned Badges
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {(selectedStudent.badges ?? []).map((badge) => (
                          <div key={badge.id} className="p-3 bg-navy-950 rounded-xl border border-navy-600/40 flex gap-3 hover:border-gold-400/40 transition duration-200">
                            <span className="text-2xl select-none">{badge.icon}</span>
                            <div>
                              <h4 className="text-xs font-bold text-white">{badge.name}</h4>
                              <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">{badge.description}</p>
                              <span className="text-[9px] text-slate-500 font-mono block mt-1.5">Awarded: {badge.awardedAt}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Class Leaderboard */}
                    <div className="p-5 bg-navy-900/30 rounded-xl border border-navy-600/40">
                      <h3 className="font-serif text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <Shield className="h-5 w-5 text-gold-400" /> {selectedStudent.gradeLevel} Leaderboard
                      </h3>
                      <div className="space-y-2">
                        {localStudents
                          .filter(s => s.gradeLevel === selectedStudent.gradeLevel)
                          .sort((a, b) => (b.points ?? 0) - (a.points ?? 0))
                          .slice(0, 5)
                          .map((student, rankIdx) => {
                            const isCurrent = student.id === selectedStudent.id;
                            const medal = rankIdx === 0 ? '🥇' : rankIdx === 1 ? '🥈' : rankIdx === 2 ? '🥉' : `${rankIdx + 1}`;
                            return (
                              <div
                                key={student.id}
                                className={`p-3 rounded-xl flex items-center justify-between border transition duration-200 ${
                                  isCurrent
                                    ? 'bg-gold-400/10 border-gold-400/40'
                                    : 'bg-navy-950/60 border-navy-600/20'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <span className="w-6 text-center text-xs font-bold text-slate-400">{medal}</span>
                                  <img
                                    src={student.photoUrl}
                                    alt={student.name}
                                    className="h-8 w-8 rounded-full object-cover border border-navy-600"
                                  />
                                  <div>
                                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                                      {student.name}
                                      {isCurrent && <span className="text-[9px] bg-gold-400 text-navy-950 px-1 py-0.5 rounded uppercase font-mono font-black">You</span>}
                                    </h4>
                                    <span className="text-[10px] text-slate-400">Class {student.section}</span>
                                  </div>
                                </div>
                                <span className="text-xs font-mono font-bold text-gold-400">{student.points ?? 0} XP</span>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </div>

                  {/* Teacher Console: Award Points (conditional) */}
                  <div className="lg:col-span-5 space-y-4">
                    {(userRole === 'Teacher' || userRole === 'Admin') ? (
                      <div className="p-5 bg-gradient-to-br from-navy-900/60 to-navy-800/40 rounded-xl border border-gold-400/20 shadow-lg relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5">
                          <Sparkles className="h-24 w-24 text-gold-400" />
                        </div>
                        <h3 className="font-serif text-lg font-bold text-white mb-1 flex items-center gap-2">
                          <Sparkles className="h-5 w-5 text-gold-400 animate-pulse" /> Academy Teacher Console
                        </h3>
                        <p className="text-xs text-slate-400 mb-4 leading-relaxed">Directly award points or certificates of recognition to {selectedStudent.name}.</p>
                        
                        <div className="space-y-3.5">
                          {/* Award Points form */}
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">Award Points Amount</label>
                            <div className="grid grid-cols-4 gap-2">
                              {[20, 50, 100, 150].map((pts) => (
                                <button
                                  key={pts}
                                  type="button"
                                  onClick={() => setPointsToAward(pts)}
                                  className={`py-1.5 rounded-lg border text-xs font-bold font-mono transition cursor-pointer ${
                                    pointsToAward === pts
                                      ? 'bg-gold-400 text-navy-950 border-gold-400'
                                      : 'bg-navy-950 text-slate-300 border-navy-600 hover:border-slate-400'
                                  }`}
                                >
                                  +{pts} XP
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">Achievement Reason</label>
                            <select
                              value={pointsReason}
                              onChange={(e) => setPointsReason(e.target.value)}
                              className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-gold-400 cursor-pointer"
                            >
                              <option value="Perfect Attendance">Perfect Monthly Attendance (+50 XP)</option>
                              <option value="Exemplary Homework Submission">Exemplary Homework Submission (+30 XP)</option>
                              <option value="Outstanding Exam Performance">Outstanding Exam Performance (+100 XP)</option>
                              <option value="Active Class Participation">Active Class Participation (+50 XP)</option>
                              <option value="Peer Mentorship & Assistance">Peer Mentorship & Assistance (+150 XP)</option>
                            </select>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              handleAwardPoints(selectedStudent.id, pointsToAward, pointsReason);
                              alert(`Successfully awarded +${pointsToAward} XP to ${selectedStudent.name} for: "${pointsReason}"`);
                            }}
                            className="w-full py-2.5 bg-gold-400 text-navy-950 font-bold rounded-xl text-xs hover:bg-gold-500 transition duration-150 shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <Sparkles className="h-4 w-4" /> Award Points
                          </button>

                          <div className="border-t border-navy-600/40 my-4 pt-4"></div>

                          {/* Award Badge section */}
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono mb-1.5">Bestow Achievement Badge</label>
                            <div className="space-y-2">
                              {defaultBadgesList.map((badge) => {
                                const alreadyHas = (selectedStudent.badges ?? []).some(b => b.id === badge.id);
                                return (
                                  <button
                                    key={badge.id}
                                    type="button"
                                    disabled={alreadyHas}
                                    onClick={() => {
                                      handleAwardBadge(selectedStudent.id, badge.id);
                                      alert(`Bestowed the "${badge.name}" badge upon ${selectedStudent.name}!`);
                                    }}
                                    className={`w-full p-2 rounded-xl border flex items-center justify-between transition cursor-pointer text-left ${
                                      alreadyHas
                                        ? 'bg-navy-950/20 border-navy-800 text-slate-500 opacity-60 cursor-not-allowed'
                                        : 'bg-navy-950 hover:bg-navy-900 border-navy-600 hover:border-gold-400/40 text-slate-200'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2 text-xs">
                                      <span className="text-xl">{badge.icon}</span>
                                      <div>
                                        <p className="font-bold">{badge.name}</p>
                                        <p className="text-[10px] text-slate-400">{badge.description}</p>
                                      </div>
                                    </div>
                                    <span className="text-[9px] font-mono font-bold tracking-widest text-gold-400">
                                      {alreadyHas ? 'EARNED' : 'BESTOW'}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-5 bg-navy-900/30 rounded-xl border border-navy-600/40 text-center space-y-3">
                        <Shield className="h-10 w-10 text-gold-400 mx-auto opacity-70" />
                        <h4 className="text-sm font-serif font-bold text-white">How to Earn Points</h4>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Students earn Academy Experience Points (XP) and unlocks for maintaining high academic grades, perfect class attendance logs, active participation, and completing personalized AI Learning Paths!
                        </p>
                        <div className="text-[10px] bg-navy-950 rounded-lg p-3 text-left border border-navy-600/40 space-y-1 text-slate-300 font-mono">
                          <p>📌 Perfect Attendance: +50 XP</p>
                          <p>📌 Assignment Homework: +30 XP</p>
                          <p>📌 Exam Top marks: +100 XP</p>
                          <p>📌 Learning Path Complete: +150 XP</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeProfileTab === 'learning_path' && (
              <div className="space-y-6">
                {/* Academic Overview Box */}
                <div className="p-5 bg-gradient-to-r from-navy-950 to-navy-900/60 rounded-xl border border-navy-600/40">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-serif text-lg font-bold text-white mb-1">Subject Grades Analysis</h3>
                      <p className="text-xs text-slate-400">Deterministic current term marks compiled for {selectedStudent.name}.</p>
                    </div>
                    <button
                      type="button"
                      disabled={isGeneratingPath}
                      onClick={() => generateAILearningPath(selectedStudent)}
                      className="px-4 py-2 bg-gold-400 hover:bg-gold-500 text-navy-950 font-bold rounded-xl text-xs transition duration-150 shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Sparkles className="h-4 w-4 text-navy-950 animate-pulse" />
                      {isGeneratingPath ? 'AI Analyzing Performance...' : 'Generate AI Learning Path'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4">
                    {getStudentGrades(selectedStudent).map((grade) => {
                      const isLow = grade.score < 75;
                      return (
                        <div key={grade.subject} className="p-3 bg-navy-950/60 rounded-xl border border-navy-600/40 text-center">
                          <span className="text-[9px] text-slate-400 font-bold font-mono uppercase truncate block">{grade.subject.split(' & ')[0]}</span>
                          <h4 className={`text-xl font-bold font-mono mt-1 ${isLow ? 'text-rose-400' : 'text-emerald-400'}`}>{grade.score}%</h4>
                          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded mt-1 inline-block font-semibold ${
                            grade.score >= 90 ? 'bg-emerald-400/10 text-emerald-400' :
                            grade.score >= 80 ? 'bg-cyan-400/10 text-cyan-400' :
                            grade.score >= 70 ? 'bg-amber-400/10 text-amber-400' :
                            'bg-rose-400/10 text-rose-400'
                          }`}>
                            {grade.score >= 90 ? 'Grade A' : grade.score >= 80 ? 'Grade B' : grade.score >= 70 ? 'Grade C' : 'Focus Needed'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* AI Error */}
                {aiError && (
                  <div className="p-4 bg-rose-400/10 text-rose-400 border border-rose-400/20 rounded-xl text-xs flex items-center gap-2">
                    <X className="h-4 w-4" />
                    {aiError}
                  </div>
                )}

                {/* Generating Loading State */}
                {isGeneratingPath && (
                  <div className="p-8 text-center space-y-4 bg-navy-900/30 rounded-xl border border-navy-600/40 animate-pulse">
                    <Brain className="h-10 w-10 text-gold-400 mx-auto animate-spin" />
                    <h4 className="text-sm font-semibold text-white">EduSphere AI is conducting Deep Diagnostics...</h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      Analyzing exam transcripts, computing academic vectors, identifying core topics of concern, and formulating personalized study resources. This takes only a moment.
                    </p>
                  </div>
                )}

                {/* AI Learning Path Output */}
                {!isGeneratingPath && aiLearningPaths[selectedStudent.id] && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Left Column: Learning Gaps & Resources */}
                    <div className="lg:col-span-8 space-y-6">
                      {/* Identified Learning Gaps */}
                      <div className="p-5 bg-navy-900/30 rounded-xl border border-navy-600/40 space-y-4">
                        <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
                          <Brain className="h-5 w-5 text-gold-400" /> Diagnostics: Identified Learning Gaps
                        </h3>
                        <div className="space-y-3">
                          {aiLearningPaths[selectedStudent.id].gaps.map((gap: any, idx: number) => (
                            <div key={idx} className="p-4 bg-navy-950 rounded-xl border-l-4 border-l-amber-400 border border-navy-600/40">
                              <span className="text-[10px] font-bold text-amber-400 font-mono uppercase">{gap.subject}</span>
                              <h4 className="text-xs font-bold text-white mt-1">Focus Area: {gap.topic}</h4>
                              <p className="text-xs text-slate-400 mt-1 leading-relaxed">{gap.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Tailored Learning Resources */}
                      <div className="p-5 bg-navy-900/30 rounded-xl border border-navy-600/40 space-y-4">
                        <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
                          <BookOpen className="h-5 w-5 text-gold-400" /> Personalized Study Recommendations
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {aiLearningPaths[selectedStudent.id].recommendations.map((rec: any, idx: number) => (
                            <div key={idx} className="p-4 bg-navy-950 rounded-xl border border-navy-600/40 flex flex-col justify-between hover:border-gold-400/40 transition duration-200 animate-fade-in">
                              <div>
                                <div className="flex items-center justify-between mb-2">
                                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded font-mono uppercase ${
                                    rec.type === 'Video' ? 'bg-red-400/10 text-red-400 border border-red-400/20' :
                                    rec.type === 'Article' ? 'bg-cyan-400/10 text-cyan-400 border border-cyan-400/20' :
                                    'bg-purple-400/10 text-purple-400 border border-purple-400/20'
                                  }`}>
                                    {rec.type}
                                  </span>
                                  <span className="text-[10px] text-slate-400 font-mono">{rec.durationOrLength}</span>
                                </div>
                                <h4 className="text-xs font-bold text-white leading-snug">{rec.title}</h4>
                                <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">{rec.description}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => alert(`Launching resource: ${rec.title}`)}
                                className="w-full mt-4 py-1.5 bg-navy-900 hover:bg-navy-800 text-gold-400 hover:text-gold-500 font-bold rounded-lg text-[10px] font-mono border border-navy-600 tracking-wider uppercase cursor-pointer"
                              >
                                {rec.type === 'Video' ? '▶ Watch Video' : '📖 Read Material'}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Teacher Interventions & Quiz Challenge */}
                    <div className="lg:col-span-4 space-y-6">
                      {/* Teacher Focus Areas */}
                      <div className="p-5 bg-navy-900/30 rounded-xl border border-navy-600/40 space-y-4">
                        <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
                          <HelpCircle className="h-5 w-5 text-gold-400" /> Teacher Pedagogical Strategies
                        </h3>
                        <div className="space-y-3">
                          {aiLearningPaths[selectedStudent.id].teacherInterventions.map((inte: any, idx: number) => (
                            <div key={idx} className="space-y-1 text-xs">
                              <span className="text-[10px] font-bold text-gold-400 font-mono uppercase">{inte.subject}</span>
                              <h4 className="font-bold text-white">Target Concept: {inte.focusArea}</h4>
                              <p className="text-slate-400 leading-relaxed text-[11px]">{inte.strategy}</p>
                              {idx < aiLearningPaths[selectedStudent.id].teacherInterventions.length - 1 && <div className="border-t border-navy-600/30 my-3"></div>}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Interactive Learning Quiz Challenge */}
                      <div className="p-5 bg-gradient-to-br from-navy-900 to-navy-800/40 rounded-xl border border-gold-400/20 space-y-4">
                        <h3 className="font-serif text-sm font-bold text-white flex items-center gap-1.5">
                          <Award className="h-4 w-4 text-gold-400" /> Interactive Skill Challenge
                        </h3>
                        <p className="text-[11px] text-slate-300 leading-relaxed">
                          Answer this instant comprehension check derived from diagnostics to claim a bonus <strong className="text-gold-400 font-mono">+50 XP</strong> for {selectedStudent.name}!
                        </p>
                        
                        <div className="p-3 bg-navy-950 rounded-xl border border-navy-600/40 text-xs">
                          <p className="font-bold text-white leading-relaxed">
                            If a triangle has sides of length 5cm, 12cm, and 13cm, which trigonometric identity describes the relationship of the angles?
                          </p>
                          <div className="mt-3 space-y-2">
                            {[
                              { key: 'A', label: 'It is a right triangle (Pythagorean Triple), so sin²θ + cos²θ = 1' },
                              { key: 'B', label: 'It is an equilateral triangle' },
                              { key: 'C', label: 'Angles must sum to 360 degrees' },
                            ].map((opt) => (
                              <button
                                key={opt.key}
                                disabled={quizChecked}
                                onClick={() => setQuizAnswerSelected(opt.key)}
                                className={`w-full p-2.5 rounded-lg text-left text-[11px] transition cursor-pointer ${
                                  quizAnswerSelected === opt.key
                                    ? 'bg-gold-400/20 border-gold-400/60 text-white font-bold'
                                    : 'bg-navy-900 border-navy-700/60 text-slate-300 hover:border-slate-500'
                                }`}
                              >
                                <span className="font-mono font-bold mr-1.5">{opt.key}.</span> {opt.label}
                              </button>
                            ))}
                          </div>

                          {quizAnswerSelected && !quizChecked && (
                            <button
                              type="button"
                              onClick={() => {
                                setQuizChecked(true);
                                const correct = quizAnswerSelected === 'A';
                                setQuizCorrect(correct);
                                if (correct && !quizScoreAwarded) {
                                  handleAwardPoints(selectedStudent.id, 50, 'Learning Path Challenge Complete');
                                  setQuizScoreAwarded(true);
                                }
                              }}
                              className="w-full mt-4 py-2 bg-gold-400 text-navy-950 font-bold rounded-xl text-xs hover:bg-gold-500 transition duration-150 cursor-pointer"
                            >
                              Submit Answer
                            </button>
                          )}

                          {quizChecked && (
                            <div className="mt-4 p-3 rounded-lg text-center font-bold text-xs">
                              {quizCorrect ? (
                                <p className="text-emerald-400">🎉 Correct! +50 XP has been awarded directly to {selectedStudent.name}!</p>
                              ) : (
                                <p className="text-rose-400">❌ Incorrect. Try reviewing the suggested articles above and try again!</p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Initial Blank State for Learning Path */}
                {!isGeneratingPath && !aiLearningPaths[selectedStudent.id] && (
                  <div className="p-8 text-center bg-navy-900/30 rounded-xl border border-navy-600/40 space-y-3">
                    <Brain className="h-10 w-10 text-gold-400 mx-auto opacity-75" />
                    <h4 className="text-sm font-serif font-bold text-white">No Learning Path Diagnostics Generated Yet</h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                      EduSphere AI analyzes student scores across five key courses to diagnose learning obstacles, recommend specific lessons/videos, and suggest pedagogical focus points.
                    </p>
                    <button
                      type="button"
                      onClick={() => generateAILearningPath(selectedStudent)}
                      className="px-4 py-2 bg-gold-400 hover:bg-gold-500 text-navy-950 font-bold rounded-xl text-xs transition duration-150 shadow-md flex items-center justify-center gap-1.5 mx-auto font-sans cursor-pointer mt-2"
                    >
                      <Sparkles className="h-4 w-4" /> Run Diagnosis Now
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        // Standard Students Directory list view
        <div className="space-y-6">
          {/* Filters Bar */}
          <div className="bg-navy-800 border border-navy-600 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between no-print">
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              {/* Search input */}
              <div className="relative w-full md:w-60">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search student directories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-navy-950 border border-navy-600 rounded-xl py-2 pl-9 pr-4 text-xs text-white focus:outline-none focus:border-gold-400"
                />
              </div>

              {/* Grade select filter */}
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-slate-400 font-mono font-medium">GRADE:</span>
                <select
                  value={gradeFilter}
                  onChange={(e) => setGradeFilter(e.target.value)}
                  className="bg-navy-950 border border-navy-600 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-gold-400 cursor-pointer"
                >
                  <option value="All">All Grades</option>
                  {grades.map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              {/* Section select filter */}
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-slate-400 font-mono font-medium">SEC:</span>
                <select
                  value={sectionFilter}
                  onChange={(e) => setSectionFilter(e.target.value)}
                  className="bg-navy-950 border border-navy-600 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none"
                >
                  <option value="All">All</option>
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                </select>
              </div>

              {/* Status select filter */}
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-slate-400 font-mono font-medium">STATUS:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-navy-950 border border-navy-600 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-gold-400"
                >
                  <option value="All">All</option>
                  <option value="Active">Active</option>
                  <option value="Alumni">Alumni</option>
                  <option value="On Hold">On Hold</option>
                </select>
              </div>
            </div>

            {/* Actions: Add Student, Bulk Import, Exports & Bulk Delete */}
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
              {selectedIds.length > 0 && (
                <button
                  onClick={() => setShowConfirmModal(true)}
                  className="px-3 py-1.5 bg-red-400/15 border border-red-400/35 text-red-400 hover:bg-red-400/25 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Selected ({selectedIds.length})
                </button>
              )}

              {/* Bulk Import */}
              <label className="px-3 py-2 bg-navy-900 border border-navy-600 rounded-xl text-xs text-white hover:bg-navy-950 flex items-center gap-1.5 font-semibold cursor-pointer transition">
                <Upload className="h-3.5 w-3.5 text-gold-400" />
                <span>Bulk Import</span>
                <input
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleCSVImport}
                  className="hidden"
                />
              </label>

              {/* Export Dropdown Options */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={exportToPDF}
                  className="px-3 py-2 bg-navy-900 hover:bg-navy-950 border border-navy-600 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                  title="Download student directory PDF"
                >
                  <Download className="h-3.5 w-3.5 text-rose-400" />
                  <span>Download PDF</span>
                </button>

                <div className="flex items-center gap-1 bg-navy-900 border border-navy-600 rounded-xl p-0.5">
                  <button
                    onClick={exportToExcel}
                    className="p-1.5 hover:bg-navy-950 text-slate-300 hover:text-white rounded-lg transition"
                    title="Export to Excel / CSV"
                  >
                    <FileText className="h-3.5 w-3.5 text-emerald-400" />
                  </button>
                  <button
                    onClick={handlePrint}
                    className="p-1.5 hover:bg-navy-950 text-slate-300 hover:text-white rounded-lg transition"
                    title="Print Directory"
                  >
                    <Printer className="h-3.5 w-3.5 text-cyan-400" />
                  </button>
                </div>
              </div>

              <button
                onClick={() => setIsAddDrawerOpen(true)}
                className="px-4 py-2 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-400/10"
              >
                <Plus className="h-4 w-4" />
                Add Student
              </button>
            </div>
          </div>

          {/* Directory Data Table */}
          <div className="bg-navy-800 border border-navy-600 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-navy-600 text-slate-400 text-xs font-mono uppercase tracking-wider bg-navy-900/60">
                    <th className="p-4 w-10">
                      <input
                        type="checkbox"
                        onChange={handleSelectAll}
                        checked={selectedIds.length === filteredStudents.length && filteredStudents.length > 0}
                        className="rounded border-navy-600 text-gold-400 focus:ring-gold-400 cursor-pointer"
                      />
                    </th>
                    <th className="p-4">Photo & Name</th>
                    <th className="p-4">Student ID</th>
                    <th className="p-4">Grade & Sec</th>
                    <th className="p-4">Attendance Rate</th>
                    <th className="p-4">Fee Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-600/40">
                  {paginatedStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-navy-850/20 transition-colors">
                      <td className="p-4">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(student.id)}
                          onChange={() => handleCheckboxChange(student.id)}
                          className="rounded border-navy-600 text-gold-400 focus:ring-gold-400 cursor-pointer"
                        />
                      </td>
                      <td className="p-4">
                        <div 
                          className="flex items-center gap-3 cursor-pointer"
                          onClick={() => setSelectedStudent(student)}
                        >
                          <img
                            src={student.photoUrl}
                            alt={student.name}
                            referrerPolicy="no-referrer"
                            className="h-10 w-10 rounded-xl object-cover border border-navy-600"
                          />
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <p className="font-semibold text-white hover:text-gold-400 transition">{student.name}</p>
                              {student.tags && student.tags.map(tag => (
                                <span key={tag} className={`text-[8px] font-mono tracking-wide font-bold px-1.5 py-0.2 rounded ${
                                  tag === 'Gifted' ? 'bg-amber-400/10 text-amber-300 border border-amber-400/20' :
                                  tag === 'Needs Improvement' ? 'bg-rose-500/15 text-rose-400 border border-rose-500/20' :
                                  tag === 'English Learner' ? 'bg-sky-400/10 text-sky-300 border border-sky-400/20' :
                                  'bg-indigo-400/10 text-indigo-300 border border-indigo-400/20'
                                }`}>
                                  {tag}
                                </span>
                              ))}
                            </div>
                            <span className="text-[10px] text-slate-400 font-mono">{student.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-xs text-slate-400">{student.admissionNo}</td>
                      <td className="p-4">
                        <span className="text-xs text-white font-medium">
                          {student.gradeLevel} - {student.section}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold font-mono ${
                            student.attendanceRate >= 95 ? 'text-emerald-400' :
                            student.attendanceRate >= 90 ? 'text-amber-400' : 'text-red-400'
                          }`}>
                            {student.attendanceRate}%
                          </span>
                          <div className="w-16 bg-navy-950 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className={`h-full ${
                                student.attendanceRate >= 95 ? 'bg-emerald-400' :
                                student.attendanceRate >= 90 ? 'bg-amber-400' : 'bg-red-400'
                              }`}
                              style={{ width: `${student.attendanceRate}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          student.feeStatus === 'Paid' ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20' :
                          student.feeStatus === 'Partial' ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20' :
                          'bg-red-400/10 text-red-400 border border-red-400/20'
                        }`}>
                          {student.feeStatus}
                        </span>
                      </td>
                      <td className="p-4 text-right relative">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedStudent(student)}
                            className="p-1.5 bg-navy-900 border border-navy-600 rounded-lg hover:text-gold-400 text-slate-400 cursor-pointer"
                            title="View Profile"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedStudent(student);
                              setActiveProfileTab('info');
                              setIsEditDrawerOpen(true);
                            }}
                            className="p-1.5 bg-navy-900 border border-navy-600 rounded-lg hover:text-gold-400 text-slate-400 cursor-pointer"
                            title="Edit"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteStudent(student.id)}
                            className="p-1.5 bg-navy-900 border border-navy-600 rounded-lg hover:text-red-400 text-slate-400 cursor-pointer"
                            title="Delete"
                          >
                            <Trash className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredStudents.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400 text-xs">
                        No students matching the criteria were found in directory.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="p-4 bg-navy-900/40 border-t border-navy-600 flex items-center justify-between no-print">
                <span className="text-xs text-slate-400">
                  Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredStudents.length)} of {filteredStudents.length} entries
                </span>
                <div className="flex gap-1.5">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    className="p-1.5 bg-navy-950 border border-navy-600 rounded-lg text-slate-400 hover:text-white disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        currentPage === i + 1 
                          ? 'bg-gold-400 text-navy-950' 
                          : 'bg-navy-950 border border-navy-600 text-slate-300 hover:text-white'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    className="p-1.5 bg-navy-950 border border-navy-600 rounded-lg text-slate-400 hover:text-white disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirmation Delete Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-navy-900 border border-navy-600 rounded-2xl max-w-sm w-full p-6 space-y-4">
            <h3 className="font-serif text-lg font-bold text-white">Confirm Permanent Removal</h3>
            <p className="text-xs text-slate-300">
              This will permanently remove <strong>{selectedIds.length}</strong> selected students from directory registers.
            </p>
            <p className="text-xs text-red-400 font-semibold uppercase font-mono">
              Type DELETE to confirm:
            </p>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="Type DELETE"
              className="w-full bg-navy-950 border border-navy-600 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-red-400 font-mono"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setShowConfirmModal(false);
                  setDeleteConfirmText('');
                }}
                className="px-4 py-2 bg-navy-800 hover:bg-navy-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleBulkDelete}
                disabled={deleteConfirmText !== 'DELETE'}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white disabled:opacity-40 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CSV Import Preview Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm flex items-center justify-center z-50 no-print">
          <div className="bg-navy-900 border border-navy-600 rounded-2xl max-w-4xl w-full p-6 space-y-4 shadow-2xl relative">
            <div className="flex justify-between items-center border-b border-navy-600/60 pb-3">
              <div>
                <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
                  <Upload className="h-5 w-5 text-gold-400" />
                  Preview & Validate Student Bulk Import
                </h3>
                <p className="text-[11px] text-slate-400 mt-1">
                  EduSphere bulk parsing and validation engine. Row errors must be cleared or deleted to enable enrollment.
                </p>
              </div>
              <button 
                onClick={() => { setShowImportModal(false); setCsvPreviewList([]); }}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="flex flex-wrap items-center justify-between gap-3 bg-navy-950/50 p-3 rounded-xl border border-navy-700/60">
              <div className="flex gap-4 text-xs font-mono">
                <div>
                  <span className="text-slate-400">Total Parsed:</span>{' '}
                  <strong className="text-white">{csvPreviewList.length}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Valid:</span>{' '}
                  <strong className="text-emerald-400">
                    {csvPreviewList.filter(r => r.errors.length === 0).length}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400">With Errors:</span>{' '}
                  <strong className="text-rose-400">
                    {csvPreviewList.filter(r => r.errors.length > 0).length}
                  </strong>
                </div>
              </div>

              <button
                onClick={downloadCSVTemplate}
                className="px-3 py-1.5 bg-navy-800 hover:bg-navy-700 text-gold-400 border border-navy-600 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer animate-pulse"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download CSV Sample Template</span>
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto border border-navy-600/40 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-navy-950 text-slate-400 font-mono uppercase tracking-wider border-b border-navy-600">
                    <th className="p-3">Status</th>
                    <th className="p-3">Name</th>
                    <th className="p-3">Email Address</th>
                    <th className="p-3">Grade</th>
                    <th className="p-3">Division</th>
                    <th className="p-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-600/30 text-white">
                  {csvPreviewList.map((row, idx) => {
                    const hasErrors = row.errors.length > 0;
                    return (
                      <tr key={idx} className={`hover:bg-navy-850/40 ${hasErrors ? 'bg-red-950/5' : ''}`}>
                        <td className="p-3">
                          {hasErrors ? (
                            <span className="px-2.5 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-[10px] text-red-400 font-bold font-mono">
                              INVALID
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] text-emerald-400 font-bold font-mono">
                              VALID
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="font-semibold text-slate-200">{row.student.name || <span className="text-red-400 font-mono italic">Missing name</span>}</div>
                          {row.errors.filter(e => e.field === 'name').map((e, errIdx) => (
                            <div key={errIdx} className="text-[10px] text-red-400 mt-0.5">{e.message}</div>
                          ))}
                        </td>
                        <td className="p-3">
                          <div className="font-mono text-slate-300">{row.student.email || <span className="text-red-400 font-mono italic">Missing email</span>}</div>
                          {row.errors.filter(e => e.field === 'email').map((e, errIdx) => (
                            <div key={errIdx} className="text-[10px] text-red-400 mt-0.5">{e.message}</div>
                          ))}
                        </td>
                        <td className="p-3">
                          <div>{row.student.gradeLevel}</div>
                          {row.errors.filter(e => e.field === 'gradeLevel').map((e, errIdx) => (
                            <div key={errIdx} className="text-[10px] text-red-400 mt-0.5">{e.message}</div>
                          ))}
                        </td>
                        <td className="p-3">
                          <div>Section {row.student.section}</div>
                          {row.errors.filter(e => e.field === 'section').map((e, errIdx) => (
                            <div key={errIdx} className="text-[10px] text-red-400 mt-0.5">{e.message}</div>
                          ))}
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => {
                              setCsvPreviewList(prev => prev.filter((_, i) => i !== idx));
                            }}
                            className="p-1.5 hover:bg-navy-800 text-slate-400 hover:text-red-400 rounded-lg transition cursor-pointer"
                            title="Remove from import"
                          >
                            <Trash className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap gap-2 justify-between items-center pt-3 border-t border-navy-600/40">
              <div className="text-[11px] text-slate-400 font-mono">
                {csvPreviewList.filter(r => r.errors.length > 0).length > 0 ? (
                  <span className="text-rose-400 flex items-center gap-1.5">
                    ⚠️ Fix or remove rows with errors before enrollment can be completed.
                  </span>
                ) : (
                  <span className="text-emerald-400 flex items-center gap-1.5">
                    ✨ All student records are valid and ready for official bulk registration!
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setShowImportModal(false);
                    setCsvPreviewList([]);
                  }}
                  className="px-4 py-2 bg-navy-800 hover:bg-navy-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  disabled={csvPreviewList.length === 0 || csvPreviewList.filter(r => r.errors.length > 0).length > 0}
                  onClick={() => {
                    csvPreviewList.forEach(({ student }) => {
                      onAddStudent({
                        ...student,
                        guardianName: 'Imported Guardian',
                        guardianEmail: 'guardian@imported.edu',
                        guardianPhone: '555-0100',
                        guardianRelationship: 'Guardian',
                        feePlan: 'Deferred Payment Plan'
                      });
                    });
                    setShowImportModal(false);
                    const count = csvPreviewList.length;
                    setCsvPreviewList([]);
                    alert(`Successfully enrolled ${count} imported students in EduSphere!`);
                  }}
                  className="px-5 py-2 bg-gold-400 hover:bg-gold-500 text-navy-950 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-xs font-bold cursor-pointer transition shadow-lg shadow-gold-400/15"
                >
                  Confirm Bulk Enrolment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADD STUDENT SLIDE-OVER DRAWER */}
      {isAddDrawerOpen && (
        <div className="fixed inset-0 bg-navy-950/70 backdrop-blur-sm z-40 flex justify-end">
          <div className="w-96 md:w-[480px] bg-navy-900 border-l border-navy-600 h-full p-6 overflow-y-auto flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-navy-600 pb-3">
                <h3 className="font-serif text-lg font-bold text-white">Enroll New Student</h3>
                <button onClick={() => setIsAddDrawerOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Form details */}
              <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Student Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formStudent.name}
                    onChange={(e) => setFormStudent({ ...formStudent, name: e.target.value })}
                    placeholder="e.g. Jean Grey"
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-white text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1.5 font-medium">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={formStudent.email}
                      onChange={(e) => setFormStudent({ ...formStudent, email: e.target.value })}
                      placeholder="jgrey@student.edu"
                      className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1.5 font-medium">Contact Phone *</label>
                    <input
                      type="text"
                      required
                      value={formStudent.phone}
                      onChange={(e) => setFormStudent({ ...formStudent, phone: e.target.value })}
                      placeholder="+1 (555) 123-4567"
                      className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1.5 font-medium">Grade Level *</label>
                    <select
                      value={formStudent.gradeLevel}
                      onChange={(e) => setFormStudent({ ...formStudent, gradeLevel: e.target.value })}
                      className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white"
                    >
                      {grades.map(g => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1.5 font-medium">Section/Division *</label>
                    <select
                      value={formStudent.section}
                      onChange={(e) => setFormStudent({ ...formStudent, section: e.target.value })}
                      className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white"
                    >
                      <option value="A">Section A</option>
                      <option value="B">Section B</option>
                      <option value="C">Section C</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Date of Birth *</label>
                  <input
                    type="date"
                    required
                    value={formStudent.dob}
                    onChange={(e) => setFormStudent({ ...formStudent, dob: e.target.value })}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-white font-mono"
                  />
                </div>

                <div className="border-t border-navy-600/40 pt-4 space-y-3">
                  <h4 className="text-xs font-semibold text-gold-400 uppercase tracking-wider font-mono">Linked Guardian Details</h4>
                  <div>
                    <label className="block text-slate-400 mb-1.5 font-medium">Guardian Name *</label>
                    <input
                      type="text"
                      required
                      value={formStudent.guardianName}
                      onChange={(e) => setFormStudent({ ...formStudent, guardianName: e.target.value })}
                      placeholder="e.g. Charles Xavier"
                      className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Guardian Email *</label>
                      <input
                        type="email"
                        required
                        value={formStudent.guardianEmail}
                        onChange={(e) => setFormStudent({ ...formStudent, guardianEmail: e.target.value })}
                        placeholder="cxavier@xavier.edu"
                        className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Guardian Phone *</label>
                      <input
                        type="text"
                        required
                        value={formStudent.guardianPhone}
                        onChange={(e) => setFormStudent({ ...formStudent, guardianPhone: e.target.value })}
                        placeholder="+1 (555) 999-8888"
                        className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-white"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Relationship *</label>
                      <select
                        value={formStudent.guardianRelationship}
                        onChange={(e) => setFormStudent({ ...formStudent, guardianRelationship: e.target.value })}
                        className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white"
                      >
                        <option value="Father">Father</option>
                        <option value="Mother">Mother</option>
                        <option value="Guardian">Guardian</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Academic Fee Plan *</label>
                      <select
                        value={formStudent.feePlan || 'Deferred Payment Plan'}
                        onChange={(e) => setFormStudent({ ...formStudent, feePlan: e.target.value })}
                        className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-gold-400 font-bold"
                      >
                        <option value="Fully Paid">Fully Paid (Paid)</option>
                        <option value="Half Payment Plan">Half Payment Plan (Partial)</option>
                        <option value="Deferred Payment Plan">Deferred Payment Plan (Overdue)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="border-t border-navy-600/60 pt-4 flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setIsAddDrawerOpen(false)}
                    className="px-4 py-2 bg-navy-800 text-white rounded-xl text-xs font-semibold hover:bg-navy-700 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold transition shadow-md shadow-gold-400/10"
                  >
                    Enroll Student
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
