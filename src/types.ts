/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TermDate {
  term: string;
  startDate: string;
  endDate: string;
}

export interface School {
  id: string;
  name: string;
  logoUrl: string;
  address: string;
  academicYear: string;
  gradingScale: {
    grade: string;
    minScore: number;
    gpa: number;
  }[];
  termDates: TermDate[];
}

export interface SchoolDepartment {
  id: string;
  name: string;
  subjects: string[];
}

export interface SchoolPolicy {
  id: string;
  name: string;
  uploadedAt: string;
  fileSize: string;
  content: string;
}

export interface SchoolProfile {
  id: string;
  name: string;
  logoUrl: string;
  address: string;
  academicYear: string;
  principal: string;
  email: string;
  phone: string;
  website: string;
  accreditationCode: string;
  events: Event[];
  gradeLevels?: string[];
  termStructure?: 'Trimester' | 'Semester' | 'Yearly';
  departments?: SchoolDepartment[];
  policies?: SchoolPolicy[];
  termDates?: TermDate[];
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'Urgent' | 'General' | 'Academic' | 'Athletics' | 'Event';
  targetAudience: string;
  postedBy: string;
  date: string;
}

export interface SecureMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'Admin' | 'Teacher' | 'Parent' | 'Student';
  recipientId: string;
  recipientName: string;
  subject: string;
  body: string;
  timestamp: string;
  status: 'Sent' | 'Read' | 'Replied';
}

export interface User {
  id: string;
  role: 'Admin' | 'Teacher' | 'Parent' | 'Student';
  name: string;
  email: string;
  phone: string;
  avatarUrl: string;
  permissions?: string[];
}

export interface Student {
  id: string;
  userId: string;
  name: string; // denormalized for search & ease of access
  email: string;
  phone: string;
  admissionNo: string;
  gradeLevel: string; // Pre-K, Kindergarten, Grade 1 ... Grade 12
  section: string; // A, B, C
  dob: string;
  enrollDate: string;
  status: 'Active' | 'Inactive' | 'Graduated' | 'Suspended';
  photoUrl: string;
  guardianIds: string[];
  documents: {
    id: string;
    name: string;
    url: string;
    uploadedAt: string;
  }[];
  attendanceRate: number; // calculated helper
  feeStatus: 'Paid' | 'Partial' | 'Overdue'; // calculated helper
  points?: number;
  badges?: {
    id: string;
    name: string;
    icon: string; // emoji or lucide icon name
    description: string;
    awardedAt: string;
  }[];
  tags?: string[];
}

export interface Guardian {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  studentIds: string[];
  relationship: string;
  contactInfo: string;
  emergencyContact: boolean;
}

export interface Teacher {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  employeeNo: string;
  department: string;
  subjects: string[];
  classIds: string[]; // Classes taught
  qualifications: string[];
  employmentStatus: 'Full-Time' | 'Part-Time' | 'Contract';
  hireDate: string;
  avatarUrl: string;
}

export interface ClassSection {
  id: string;
  gradeLevel: string;
  sectionName: string;
  academicYear: string;
  classTeacherId: string; // Teacher.id
  roomNo: string;
  capacity: number;
  studentIds: string[];
}

export interface Subject {
  id: string;
  name: string;
  gradeLevels: string[];
  department: string;
}

export interface TimetableSlot {
  id: string;
  classSectionId: string;
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  period: number; // 1 to 6
  subjectId: string;
  teacherId: string;
  room: string;
  startTime: string;
  endTime: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: 'Present' | 'Absent' | 'Late' | 'Excused';
  markedBy: string; // user id
}

export interface Exam {
  id: string;
  name: string;
  type: 'Quiz' | 'Mid-Term' | 'Final' | 'Standardized';
  academicYear: string;
  term: string;
  gradeLevel: string;
  subjectId: string;
  maxScore: number;
  status: 'Draft' | 'Live' | 'Published';
}

export interface ExamResult {
  id: string;
  examId: string;
  studentId: string;
  score: number;
  grade: string;
  remarks: string;
}

export interface FeeStructure {
  id: string;
  gradeLevel: string;
  academicYear: string;
  items: {
    label: string;
    amount: number;
  }[];
  dueDate: string;
}

export interface FeeInvoice {
  id: string;
  studentId: string;
  studentName: string; // Helper
  gradeLevel: string; // Helper
  items: {
    label: string;
    amount: number;
  }[];
  totalAmount: number;
  amountPaid: number;
  balance: number;
  status: 'Paid' | 'Partial' | 'Overdue';
  dueDate: string;
  amount?: number;
  paidAmount?: number;
  term?: string;
}

export interface Payment {
  id: string;
  invoiceId: string;
  amount: number;
  method: 'Cash' | 'Bank Transfer' | 'Credit Card' | 'Cheque';
  date: string;
  referenceNo: string;
  recordedBy: string;
}

export interface Event {
  id: string;
  title: string;
  category: 'PTA' | 'Exam' | 'Sports' | 'Holiday' | 'Meeting';
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  location: string;
  audience: ('All' | 'Parents' | 'Teachers' | 'Grade 6' | string)[];
  recurring: boolean;
}

export interface CalendarItem {
  id: string;
  type: 'Exam' | 'Sports Event' | 'Public Holiday' | 'PTA Assembly';
  title: string;
  description: string;
  start: string; // YYYY-MM-DDTHH:mm
  end: string;   // YYYY-MM-DDTHH:mm
  location?: string;
  gradeId?: string;
  classId?: string;
}

export interface Message {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  recipientGroup: 'All Parents' | 'Teachers' | 'All Staff' | 'Specific Grade' | 'Direct';
  recipientName?: string;
  subject: string;
  body: string;
  attachments: {
    name: string;
    size: string;
  }[];
  sentAt: string;
  readBy: string[];
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  entity: string;
  entityId: string;
  timestamp: string;
}

// Multilingual Transcription Models
export interface TranscriptSegment {
  id: string;
  speaker: string;
  timestamp: string; // e.g. "00:12"
  text: string;
}

export interface TranscriptTranslation {
  language: 'English' | 'Français' | 'Español';
  title: string;
  text: string;
  segments: TranscriptSegment[];
}

export interface Transcript {
  id: string;
  title: string;
  recordedBy: string; // user name
  date: string;
  duration: string;
  originalLanguage: 'English' | 'Français' | 'Español';
  englishText: string;
  frenchText: string;
  spanishText: string;
  translations: TranscriptTranslation[];
}

export interface CustomSection {
  id: string;
  viewId: 'school-profile' | 'admin-view' | 'teacher-view' | 'parent-view' | 'student-view';
  title: string;
  content: string;
  category?: string;
  icon?: string;
  createdAt: string;
}

