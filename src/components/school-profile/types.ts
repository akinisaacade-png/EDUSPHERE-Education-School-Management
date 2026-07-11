/**
 * Data Models for the School Profile Module
 */

export interface GradeLevel {
  id: string;
  name: string;
  order: number;
  category: 'Kindergarten' | 'Grade 1-12' | 'College' | 'Custom';
}

export type TermStructure = 'Trimester' | 'Semester' | 'Yearly';

export interface Term {
  id: string;
  name: string; // e.g. "Term 1", "Semester 1"
  startDate: string;
  endDate: string;
}

export interface AcademicYearConfig {
  id: string;
  name: string; // e.g. "2026-2027"
  startDate: string;
  endDate: string;
  termStructure: TermStructure;
  terms: Term[];
}

export interface Department {
  id: string;
  name: string;
  description?: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  departmentId: string;
  gradeLevels: string[]; // e.g., ["Grade 9", "Grade 10"]
  terms: string[]; // e.g., ["Term 1", "Term 2"]
}

export interface PolicyDocument {
  id: string;
  title: string;
  category: 'School Handbook' | 'Code of Conduct' | 'Fee Policy' | 'Exam Policy' | 'Attendance Policy' | string;
  uploadDate: string;
  uploaderName: string;
  fileSize: string;
  fileType: string; // e.g. "pdf", "docx", "png"
  content: string; // Store policy body text directly
}

export interface CustomField {
  id: string;
  sectionId: string;
  label: string;
  type: 'Text' | 'Number' | 'Dropdown' | 'Date' | 'File Upload' | 'Checkbox';
  options?: string[]; // for Dropdown type
  required: boolean;
}

export interface CustomSection {
  id: string;
  title: string;
  order: number;
  fields: CustomField[];
  values: Record<string, any>; // Saved values per section (field.id -> actual value)
  createdAt: string;
}
