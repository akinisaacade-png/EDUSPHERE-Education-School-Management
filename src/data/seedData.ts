import {
  Student,
  Teacher,
  ClassSection,
  FeeInvoice,
  Event,
  Message,
  AuditLog,
  Transcript,
  AttendanceRecord,
  Exam,
  ExamResult,
  FeeStructure,
  School
} from '../types';

export const seedSchool: School = {
  id: 'school-1',
  name: 'EduSphere Academy',
  logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?q=80&w=200&auto=format&fit=crop',
  address: '100 University Ave, Tech City, TC 94016',
  academicYear: '2026–2027',
  gradingScale: [
    { grade: 'A', minScore: 90, gpa: 4.0 },
    { grade: 'B', minScore: 80, gpa: 3.0 },
    { grade: 'C', minScore: 70, gpa: 2.0 },
    { grade: 'D', minScore: 60, gpa: 1.0 },
    { grade: 'F', minScore: 0, gpa: 0.0 }
  ],
  termDates: [
    { term: 'Term 1', startDate: '2026-09-01', endDate: '2026-12-18' },
    { term: 'Term 2', startDate: '2027-01-05', endDate: '2027-03-26' },
    { term: 'Term 3', startDate: '2027-04-12', endDate: '2027-06-25' }
  ]
};

export const seedTeachers: Teacher[] = [
  {
    id: 't-1',
    userId: 'u-t1',
    name: 'Dr. Sarah Connor',
    email: 'sconnor@edusphere.edu',
    phone: '+1 (555) 019-2831',
    employeeNo: 'EMP-2022-004',
    department: 'Mathematics',
    subjects: ['Algebra I', 'Calculus AB', 'Geometry'],
    classIds: ['c-grade12', 'c-grade10'],
    qualifications: ['PhD in Mathematics (Stanford)', 'M.Ed in Curriculum Design'],
    employmentStatus: 'Full-Time',
    hireDate: '2022-08-15',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop'
  },
  {
    id: 't-2',
    userId: 'u-t2',
    name: 'Mr. Johnathan Vance',
    email: 'jvance@edusphere.edu',
    phone: '+1 (555) 014-9922',
    employeeNo: 'EMP-2018-102',
    department: 'Science',
    subjects: ['Biology', 'Chemistry', 'Physics'],
    classIds: ['c-grade11', 'c-grade9'],
    qualifications: ['M.S. in Biology (UCSF)', 'State Teaching Credential'],
    employmentStatus: 'Full-Time',
    hireDate: '2018-09-01',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=150&auto=format&fit=crop'
  },
  {
    id: 't-3',
    userId: 'u-t3',
    name: 'Mrs. Emily Sterling',
    email: 'esterling@edusphere.edu',
    phone: '+1 (555) 012-4411',
    employeeNo: 'EMP-2020-052',
    department: 'Humanities & English',
    subjects: ['English Literature', 'Creative Writing', 'World History'],
    classIds: ['c-grade8', 'c-grade12'],
    qualifications: ['M.A. in English Lit (Columbia)', 'B.A. in History'],
    employmentStatus: 'Full-Time',
    hireDate: '2020-01-20',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop'
  },
  {
    id: 't-4',
    userId: 'u-t4',
    name: 'Mr. Carlos Santana',
    email: 'csantana@edusphere.edu',
    phone: '+1 (555) 016-8833',
    employeeNo: 'EMP-2023-011',
    department: 'Arts & Music',
    subjects: ['Studio Art', 'Music Theory', 'School Band'],
    classIds: ['c-grade6', 'c-grade7'],
    qualifications: ['BFA in Fine Arts (CalArts)'],
    employmentStatus: 'Part-Time',
    hireDate: '2023-08-01',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop'
  },
  {
    id: 't-5',
    userId: 'u-t5',
    name: 'Miss Clara Oswald',
    email: 'coswald@edusphere.edu',
    phone: '+1 (555) 015-7766',
    employeeNo: 'EMP-2021-081',
    department: 'Languages',
    subjects: ['French I', 'French II', 'Spanish I'],
    classIds: ['c-grade10', 'c-grade11'],
    qualifications: ['B.A. in Modern Languages (Oxford)', 'CELTA'],
    employmentStatus: 'Full-Time',
    hireDate: '2021-08-20',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop'
  },
  {
    id: 't-6',
    userId: 'u-t6',
    name: 'Dr. Bruce Banner',
    email: 'bbanner@edusphere.edu',
    phone: '+1 (555) 011-2299',
    employeeNo: 'EMP-2015-001',
    department: 'Science',
    subjects: ['Advanced Physics', 'Quantum Mechanics'],
    classIds: ['c-grade12'],
    qualifications: ['PhD in Nuclear Physics (MIT)'],
    employmentStatus: 'Full-Time',
    hireDate: '2015-02-14',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop'
  }
];

export const seedStudents: Student[] = [
  // Grade 12
  {
    id: 's-1',
    userId: 'u-s1',
    name: 'Alexander Mercer',
    email: 'amercer@student.edusphere.edu',
    phone: '+1 (555) 123-0001',
    admissionNo: 'ADM-2014-045',
    gradeLevel: 'Grade 12',
    section: 'A',
    dob: '2009-04-12',
    enrollDate: '2014-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-1'],
    documents: [
      { id: 'doc-1', name: 'Birth_Certificate.pdf', url: '#', uploadedAt: '2014-08-15' },
      { id: 'doc-2', name: 'Immunization_Record.pdf', url: '#', uploadedAt: '2014-08-15' }
    ],
    attendanceRate: 98.4,
    feeStatus: 'Paid'
  },
  {
    id: 's-2',
    userId: 'u-s2',
    name: 'Samantha Rogers',
    email: 'srogers@student.edusphere.edu',
    phone: '+1 (555) 123-0002',
    admissionNo: 'ADM-2014-052',
    gradeLevel: 'Grade 12',
    section: 'A',
    dob: '2009-08-25',
    enrollDate: '2014-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-2'],
    documents: [
      { id: 'doc-3', name: 'Birth_Certificate.pdf', url: '#', uploadedAt: '2014-08-18' }
    ],
    attendanceRate: 94.1,
    feeStatus: 'Partial'
  },
  {
    id: 's-3',
    userId: 'u-s3',
    name: 'Marcus Brody',
    email: 'mbrody@student.edusphere.edu',
    phone: '+1 (555) 123-0003',
    admissionNo: 'ADM-2015-098',
    gradeLevel: 'Grade 12',
    section: 'B',
    dob: '2009-11-03',
    enrollDate: '2015-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-3'],
    documents: [],
    attendanceRate: 88.5,
    feeStatus: 'Overdue'
  },
  // Grade 11
  {
    id: 's-4',
    userId: 'u-s4',
    name: 'Elena Gilbert',
    email: 'egilbert@student.edusphere.edu',
    phone: '+1 (555) 123-0004',
    admissionNo: 'ADM-2016-112',
    gradeLevel: 'Grade 11',
    section: 'A',
    dob: '2010-02-15',
    enrollDate: '2016-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-4'],
    documents: [],
    attendanceRate: 96.0,
    feeStatus: 'Paid'
  },
  {
    id: 's-5',
    userId: 'u-s5',
    name: 'Tyler Lockwood',
    email: 'tlockwood@student.edusphere.edu',
    phone: '+1 (555) 123-0005',
    admissionNo: 'ADM-2016-115',
    gradeLevel: 'Grade 11',
    section: 'A',
    dob: '2010-07-22',
    enrollDate: '2016-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1500048993953-d23a436266cf?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-5'],
    documents: [],
    attendanceRate: 91.2,
    feeStatus: 'Paid'
  },
  // Grade 10
  {
    id: 's-6',
    userId: 'u-s6',
    name: 'Lucas Sinclair',
    email: 'lsinclair@student.edusphere.edu',
    phone: '+1 (555) 123-0006',
    admissionNo: 'ADM-2017-024',
    gradeLevel: 'Grade 10',
    section: 'A',
    dob: '2011-03-09',
    enrollDate: '2017-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1542206395-9feb3edaa68d?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-6'],
    documents: [],
    attendanceRate: 95.5,
    feeStatus: 'Paid'
  },
  {
    id: 's-7',
    userId: 'u-s7',
    name: 'Maxine Mayfield',
    email: 'mmayfield@student.edusphere.edu',
    phone: '+1 (555) 123-0007',
    admissionNo: 'ADM-2017-029',
    gradeLevel: 'Grade 10',
    section: 'A',
    dob: '2011-05-18',
    enrollDate: '2017-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-7'],
    documents: [],
    attendanceRate: 93.8,
    feeStatus: 'Overdue'
  },
  // Grade 9
  {
    id: 's-8',
    userId: 'u-s8',
    name: 'Dustin Henderson',
    email: 'dhenderson@student.edusphere.edu',
    phone: '+1 (555) 123-0008',
    admissionNo: 'ADM-2018-011',
    gradeLevel: 'Grade 9',
    section: 'A',
    dob: '2012-10-10',
    enrollDate: '2018-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-8'],
    documents: [],
    attendanceRate: 99.1,
    feeStatus: 'Paid'
  },
  {
    id: 's-9',
    userId: 'u-s9',
    name: 'Jane Ives',
    email: 'jives@student.edusphere.edu',
    phone: '+1 (555) 123-0009',
    admissionNo: 'ADM-2018-002',
    gradeLevel: 'Grade 9',
    section: 'A',
    dob: '2012-01-11',
    enrollDate: '2018-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-9'],
    documents: [],
    attendanceRate: 90.5,
    feeStatus: 'Paid'
  },
  // Grade 8
  {
    id: 's-10',
    userId: 'u-s10',
    name: 'William Byers',
    email: 'wbyers@student.edusphere.edu',
    phone: '+1 (555) 123-0010',
    admissionNo: 'ADM-2019-034',
    gradeLevel: 'Grade 8',
    section: 'A',
    dob: '2013-03-22',
    enrollDate: '2019-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-10'],
    documents: [],
    attendanceRate: 92.4,
    feeStatus: 'Paid'
  },
  {
    id: 's-11',
    userId: 'u-s11',
    name: 'Michael Wheeler',
    email: 'mwheeler@student.edusphere.edu',
    phone: '+1 (555) 123-0011',
    admissionNo: 'ADM-2019-036',
    gradeLevel: 'Grade 8',
    section: 'A',
    dob: '2013-04-07',
    enrollDate: '2019-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-11'],
    documents: [],
    attendanceRate: 95.0,
    feeStatus: 'Partial'
  },
  // Adding more students to cover Grades 1-7, Pre-K, and custom levels
  {
    id: 's-12',
    userId: 'u-s12',
    name: 'Peter Parker',
    email: 'pparker@student.edusphere.edu',
    phone: '+1 (555) 123-0012',
    admissionNo: 'ADM-2020-055',
    gradeLevel: 'Grade 7',
    section: 'A',
    dob: '2014-08-10',
    enrollDate: '2020-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-12'],
    documents: [],
    attendanceRate: 98.1,
    feeStatus: 'Paid'
  },
  {
    id: 's-13',
    userId: 'u-s13',
    name: 'Gwen Stacy',
    email: 'gstacy@student.edusphere.edu',
    phone: '+1 (555) 123-0013',
    admissionNo: 'ADM-2020-058',
    gradeLevel: 'Grade 7',
    section: 'A',
    dob: '2014-09-15',
    enrollDate: '2020-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1541647376583-d184dfb439d9?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-12'],
    documents: [],
    attendanceRate: 97.5,
    feeStatus: 'Paid'
  },
  {
    id: 's-14',
    userId: 'u-s14',
    name: 'Miles Morales',
    email: 'mmorales@student.edusphere.edu',
    phone: '+1 (555) 123-0014',
    admissionNo: 'ADM-2021-002',
    gradeLevel: 'Grade 6',
    section: 'A',
    dob: '2015-11-20',
    enrollDate: '2021-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1552058544-f2b08422138a?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-13'],
    documents: [],
    attendanceRate: 99.0,
    feeStatus: 'Paid'
  },
  {
    id: 's-15',
    userId: 'u-s15',
    name: 'Nelly Furtado',
    email: 'nfurtado@student.edusphere.edu',
    phone: '+1 (555) 123-0015',
    admissionNo: 'ADM-2021-042',
    gradeLevel: 'Grade 6',
    section: 'A',
    dob: '2015-12-02',
    enrollDate: '2021-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-14'],
    documents: [],
    attendanceRate: 91.0,
    feeStatus: 'Overdue'
  },
  {
    id: 's-16',
    userId: 'u-s16',
    name: 'Harry Potter',
    email: 'hpotter@student.edusphere.edu',
    phone: '+1 (555) 123-0016',
    admissionNo: 'ADM-2022-012',
    gradeLevel: 'Grade 5',
    section: 'A',
    dob: '2016-07-31',
    enrollDate: '2022-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-15'],
    documents: [],
    attendanceRate: 94.6,
    feeStatus: 'Paid'
  },
  {
    id: 's-17',
    userId: 'u-s17',
    name: 'Hermione Granger',
    email: 'hgranger@student.edusphere.edu',
    phone: '+1 (555) 123-0017',
    admissionNo: 'ADM-2022-014',
    gradeLevel: 'Grade 5',
    section: 'A',
    dob: '2016-09-19',
    enrollDate: '2022-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-15'],
    documents: [],
    attendanceRate: 100.0,
    feeStatus: 'Paid'
  },
  {
    id: 's-18',
    userId: 'u-s18',
    name: 'Ronald Weasley',
    email: 'rweasley@student.edusphere.edu',
    phone: '+1 (555) 123-0018',
    admissionNo: 'ADM-2022-015',
    gradeLevel: 'Grade 5',
    section: 'B',
    dob: '2016-03-01',
    enrollDate: '2022-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1504257400765-188b125f2b84?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-15'],
    documents: [],
    attendanceRate: 85.2,
    feeStatus: 'Overdue'
  },
  {
    id: 's-19',
    userId: 'u-s19',
    name: 'Luna Lovegood',
    email: 'llovegood@student.edusphere.edu',
    phone: '+1 (555) 123-0019',
    admissionNo: 'ADM-2022-029',
    gradeLevel: 'Grade 4',
    section: 'A',
    dob: '2017-02-13',
    enrollDate: '2022-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-16'],
    documents: [],
    attendanceRate: 93.3,
    feeStatus: 'Paid'
  },
  {
    id: 's-20',
    userId: 'u-s20',
    name: 'Draco Malfoy',
    email: 'dmalfoy@student.edusphere.edu',
    phone: '+1 (555) 123-0020',
    admissionNo: 'ADM-2022-001',
    gradeLevel: 'Grade 4',
    section: 'B',
    dob: '2017-06-05',
    enrollDate: '2022-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1513956589380-bad6acb9b9d4?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-17'],
    documents: [],
    attendanceRate: 96.4,
    feeStatus: 'Paid'
  },
  {
    id: 's-21',
    userId: 'u-s21',
    name: 'Percy Jackson',
    email: 'pjackson@student.edusphere.edu',
    phone: '+1 (555) 123-0021',
    admissionNo: 'ADM-2023-014',
    gradeLevel: 'Grade 3',
    section: 'A',
    dob: '2018-08-18',
    enrollDate: '2023-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-18'],
    documents: [],
    attendanceRate: 94.0,
    feeStatus: 'Paid'
  },
  {
    id: 's-22',
    userId: 'u-s22',
    name: 'Annabeth Chase',
    email: 'achase@student.edusphere.edu',
    phone: '+1 (555) 123-0022',
    admissionNo: 'ADM-2023-018',
    gradeLevel: 'Grade 3',
    section: 'A',
    dob: '2018-07-12',
    enrollDate: '2023-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-18'],
    documents: [],
    attendanceRate: 98.7,
    feeStatus: 'Paid'
  },
  {
    id: 's-23',
    userId: 'u-s23',
    name: 'Grover Underwood',
    email: 'gunderwood@student.edusphere.edu',
    phone: '+1 (555) 123-0023',
    admissionNo: 'ADM-2023-024',
    gradeLevel: 'Grade 3',
    section: 'B',
    dob: '2018-05-05',
    enrollDate: '2023-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1503443207922-dff7d543fd0e?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-19'],
    documents: [],
    attendanceRate: 90.1,
    feeStatus: 'Partial'
  },
  {
    id: 's-24',
    userId: 'u-s24',
    name: 'Luke Castellan',
    email: 'lcastellan@student.edusphere.edu',
    phone: '+1 (555) 123-0024',
    admissionNo: 'ADM-2023-003',
    gradeLevel: 'Grade 2',
    section: 'A',
    dob: '2019-10-14',
    enrollDate: '2023-09-01',
    status: 'Suspended',
    photoUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-20'],
    documents: [],
    attendanceRate: 75.0,
    feeStatus: 'Overdue'
  },
  {
    id: 's-25',
    userId: 'u-s25',
    name: 'Thalia Grace',
    email: 'tgrace@student.edusphere.edu',
    phone: '+1 (555) 123-0025',
    admissionNo: 'ADM-2023-089',
    gradeLevel: 'Grade 2',
    section: 'A',
    dob: '2019-12-22',
    enrollDate: '2023-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1521119989659-a83eee488004?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-20'],
    documents: [],
    attendanceRate: 94.2,
    feeStatus: 'Paid'
  },
  {
    id: 's-26',
    userId: 'u-s26',
    name: 'Katniss Everdeen',
    email: 'keverdeen@student.edusphere.edu',
    phone: '+1 (555) 123-0026',
    admissionNo: 'ADM-2024-001',
    gradeLevel: 'Grade 1',
    section: 'A',
    dob: '2020-05-08',
    enrollDate: '2024-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-21'],
    documents: [],
    attendanceRate: 97.4,
    feeStatus: 'Paid'
  },
  {
    id: 's-27',
    userId: 'u-s27',
    name: 'Peeta Mellark',
    email: 'pmellark@student.edusphere.edu',
    phone: '+1 (555) 123-0027',
    admissionNo: 'ADM-2024-002',
    gradeLevel: 'Grade 1',
    section: 'A',
    dob: '2020-10-12',
    enrollDate: '2024-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1504257400765-188b125f2b84?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-21'],
    documents: [],
    attendanceRate: 95.9,
    feeStatus: 'Paid'
  },
  {
    id: 's-28',
    userId: 'u-s28',
    name: 'Primrose Everdeen',
    email: 'peverdeen@student.edusphere.edu',
    phone: '+1 (555) 123-0028',
    admissionNo: 'ADM-2024-012',
    gradeLevel: 'Kindergarten',
    section: 'A',
    dob: '2021-03-22',
    enrollDate: '2024-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-21'],
    documents: [],
    attendanceRate: 98.0,
    feeStatus: 'Paid'
  },
  {
    id: 's-29',
    userId: 'u-s29',
    name: 'Gale Hawthorne',
    email: 'ghawthorne@student.edusphere.edu',
    phone: '+1 (555) 123-0029',
    admissionNo: 'ADM-2024-014',
    gradeLevel: 'Pre-K',
    section: 'A',
    dob: '2022-01-18',
    enrollDate: '2024-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-22'],
    documents: [],
    attendanceRate: 92.5,
    feeStatus: 'Paid'
  },
  {
    id: 's-30',
    userId: 'u-s30',
    name: 'Bruce Wayne',
    email: 'bwayne@student.edusphere.edu',
    phone: '+1 (555) 123-0030',
    admissionNo: 'ADM-2024-100',
    gradeLevel: 'Pre-K',
    section: 'A',
    dob: '2022-02-19',
    enrollDate: '2024-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-23'],
    documents: [],
    attendanceRate: 99.4,
    feeStatus: 'Paid'
  },
  {
    id: 's-31',
    userId: 'u-s31',
    name: 'Clark Kent',
    email: 'ckent@student.edusphere.edu',
    phone: '+1 (555) 123-0031',
    admissionNo: 'ADM-2024-101',
    gradeLevel: 'Kindergarten',
    section: 'A',
    dob: '2021-06-18',
    enrollDate: '2024-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-24'],
    documents: [],
    attendanceRate: 100.0,
    feeStatus: 'Paid'
  },
  {
    id: 's-32',
    userId: 'u-s32',
    name: 'Diana Prince',
    email: 'dprince@student.edusphere.edu',
    phone: '+1 (555) 123-0032',
    admissionNo: 'ADM-2024-102',
    gradeLevel: 'Grade 1',
    section: 'A',
    dob: '2020-11-20',
    enrollDate: '2024-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-24'],
    documents: [],
    attendanceRate: 99.1,
    feeStatus: 'Paid'
  },
  {
    id: 's-33',
    userId: 'u-s33',
    name: 'Barry Allen',
    email: 'ballen@student.edusphere.edu',
    phone: '+1 (555) 123-0033',
    admissionNo: 'ADM-2024-103',
    gradeLevel: 'Grade 2',
    section: 'A',
    dob: '2019-09-30',
    enrollDate: '2024-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-25'],
    documents: [],
    attendanceRate: 98.2,
    feeStatus: 'Paid'
  },
  {
    id: 's-34',
    userId: 'u-s34',
    name: 'Hal Jordan',
    email: 'hjordan@student.edusphere.edu',
    phone: '+1 (555) 123-0034',
    admissionNo: 'ADM-2024-104',
    gradeLevel: 'Grade 3',
    section: 'A',
    dob: '2018-02-18',
    enrollDate: '2024-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-25'],
    documents: [],
    attendanceRate: 94.0,
    feeStatus: 'Paid'
  },
  {
    id: 's-35',
    userId: 'u-s35',
    name: 'Arthur Curry',
    email: 'acurry@student.edusphere.edu',
    phone: '+1 (555) 123-0035',
    admissionNo: 'ADM-2024-105',
    gradeLevel: 'Grade 4',
    section: 'A',
    dob: '2017-01-29',
    enrollDate: '2024-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-26'],
    documents: [],
    attendanceRate: 91.5,
    feeStatus: 'Overdue'
  },
  {
    id: 's-36',
    userId: 'u-s36',
    name: 'Victor Stone',
    email: 'vstone@student.edusphere.edu',
    phone: '+1 (555) 123-0036',
    admissionNo: 'ADM-2024-106',
    gradeLevel: 'Grade 5',
    section: 'A',
    dob: '2016-12-12',
    enrollDate: '2024-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1552058544-f2b08422138a?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-26'],
    documents: [],
    attendanceRate: 96.0,
    feeStatus: 'Paid'
  },
  {
    id: 's-37',
    userId: 'u-s37',
    name: 'Wally West',
    email: 'wwest@student.edusphere.edu',
    phone: '+1 (555) 123-0037',
    admissionNo: 'ADM-2024-107',
    gradeLevel: 'Grade 6',
    section: 'A',
    dob: '2015-11-11',
    enrollDate: '2024-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1513956589380-bad6acb9b9d4?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-27'],
    documents: [],
    attendanceRate: 95.4,
    feeStatus: 'Paid'
  },
  {
    id: 's-38',
    userId: 'u-s38',
    name: 'Dick Grayson',
    email: 'dgrayson@student.edusphere.edu',
    phone: '+1 (555) 123-0038',
    admissionNo: 'ADM-2024-108',
    gradeLevel: 'Grade 7',
    section: 'A',
    dob: '2014-03-21',
    enrollDate: '2024-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1504257400765-188b125f2b84?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-23'],
    documents: [],
    attendanceRate: 98.6,
    feeStatus: 'Paid'
  },
  {
    id: 's-39',
    userId: 'u-s39',
    name: 'Oliver Queen',
    email: 'oqueen@student.edusphere.edu',
    phone: '+1 (555) 123-0039',
    admissionNo: 'ADM-2024-109',
    gradeLevel: 'Grade 8',
    section: 'A',
    dob: '2013-05-16',
    enrollDate: '2024-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-28'],
    documents: [],
    attendanceRate: 94.2,
    feeStatus: 'Partial'
  },
  {
    id: 's-40',
    userId: 'u-s40',
    name: 'Roy Harper',
    email: 'rharper@student.edusphere.edu',
    phone: '+1 (555) 123-0040',
    admissionNo: 'ADM-2024-110',
    gradeLevel: 'Grade 9',
    section: 'A',
    dob: '2012-08-08',
    enrollDate: '2024-09-01',
    status: 'Active',
    photoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=150&auto=format&fit=crop',
    guardianIds: ['g-28'],
    documents: [],
    attendanceRate: 92.0,
    feeStatus: 'Paid'
  }
];

export const seedClassSections: ClassSection[] = [
  { id: 'c-prek', gradeLevel: 'Pre-K', sectionName: 'A', academicYear: '2026–2027', classTeacherId: 't-4', roomNo: 'Room 101', capacity: 20, studentIds: ['s-29', 's-30'] },
  { id: 'c-k', gradeLevel: 'Kindergarten', sectionName: 'A', academicYear: '2026–2027', classTeacherId: 't-4', roomNo: 'Room 102', capacity: 20, studentIds: ['s-28', 's-31'] },
  { id: 'c-grade1', gradeLevel: 'Grade 1', sectionName: 'A', academicYear: '2026–2027', classTeacherId: 't-3', roomNo: 'Room 201', capacity: 25, studentIds: ['s-26', 's-27', 's-32'] },
  { id: 'c-grade2', gradeLevel: 'Grade 2', sectionName: 'A', academicYear: '2026–2027', classTeacherId: 't-3', roomNo: 'Room 202', capacity: 25, studentIds: ['s-24', 's-25', 's-33'] },
  { id: 'c-grade3', gradeLevel: 'Grade 3', sectionName: 'A', academicYear: '2026–2027', classTeacherId: 't-4', roomNo: 'Room 203', capacity: 25, studentIds: ['s-21', 's-22', 's-23', 's-34'] },
  { id: 'c-grade4', gradeLevel: 'Grade 4', sectionName: 'A', academicYear: '2026–2027', classTeacherId: 't-3', roomNo: 'Room 301', capacity: 25, studentIds: ['s-19', 's-20', 's-35'] },
  { id: 'c-grade5', gradeLevel: 'Grade 5', sectionName: 'A', academicYear: '2026–2027', classTeacherId: 't-1', roomNo: 'Room 302', capacity: 25, studentIds: ['s-16', 's-17', 's-18', 's-36'] },
  { id: 'c-grade6', gradeLevel: 'Grade 6', sectionName: 'A', academicYear: '2026–2027', classTeacherId: 't-1', roomNo: 'Room 401', capacity: 30, studentIds: ['s-14', 's-15', 's-37'] },
  { id: 'c-grade7', gradeLevel: 'Grade 7', sectionName: 'A', academicYear: '2026–2027', classTeacherId: 't-2', roomNo: 'Room 402', capacity: 30, studentIds: ['s-12', 's-13', 's-38'] },
  { id: 'c-grade8', gradeLevel: 'Grade 8', sectionName: 'A', academicYear: '2026–2027', classTeacherId: 't-3', roomNo: 'Room 501', capacity: 30, studentIds: ['s-10', 's-11', 's-39'] },
  { id: 'c-grade9', gradeLevel: 'Grade 9', sectionName: 'A', academicYear: '2026–2027', classTeacherId: 't-2', roomNo: 'Room 502', capacity: 30, studentIds: ['s-8', 's-9', 's-40'] },
  { id: 'c-grade10', gradeLevel: 'Grade 10', sectionName: 'A', academicYear: '2026–2027', classTeacherId: 't-5', roomNo: 'Room 601', capacity: 30, studentIds: ['s-6', 's-7'] },
  { id: 'c-grade11', gradeLevel: 'Grade 11', sectionName: 'A', academicYear: '2026–2027', classTeacherId: 't-2', roomNo: 'Room 602', capacity: 30, studentIds: ['s-4', 's-5'] },
  { id: 'c-grade12', gradeLevel: 'Grade 12', sectionName: 'A', academicYear: '2026–2027', classTeacherId: 't-6', roomNo: 'Room 701', capacity: 30, studentIds: ['s-1', 's-2', 's-3'] }
];

export const seedFeeStructures: FeeStructure[] = [
  {
    id: 'f-high',
    gradeLevel: 'Grade 12',
    academicYear: '2026–2027',
    items: [
      { label: 'Tuition Fee', amount: 5000 },
      { label: 'Science Lab Fee', amount: 350 },
      { label: 'Technology & Library Fee', amount: 200 },
      { label: 'Sports & Extracurriculars', amount: 150 }
    ],
    dueDate: '2026-10-01'
  },
  {
    id: 'f-mid',
    gradeLevel: 'Grade 8',
    academicYear: '2026–2027',
    items: [
      { label: 'Tuition Fee', amount: 4200 },
      { label: 'Technology & Library Fee', amount: 200 },
      { label: 'Arts & Music Equipment', amount: 150 },
      { label: 'Sports Fee', amount: 100 }
    ],
    dueDate: '2026-10-01'
  },
  {
    id: 'f-primary',
    gradeLevel: 'Grade 1',
    academicYear: '2026–2027',
    items: [
      { label: 'Tuition Fee', amount: 3500 },
      { label: 'Classroom Materials', amount: 150 },
      { label: 'School Lunch & Snacks', amount: 450 },
      { label: 'Activities Fee', amount: 100 }
    ],
    dueDate: '2026-10-01'
  }
];

export const seedFeeInvoices: FeeInvoice[] = [
  {
    id: 'inv-1',
    studentId: 's-1',
    studentName: 'Alexander Mercer',
    gradeLevel: 'Grade 12',
    items: [
      { label: 'Tuition Fee', amount: 5000 },
      { label: 'Science Lab Fee', amount: 350 },
      { label: 'Technology & Library Fee', amount: 200 },
      { label: 'Sports & Extracurriculars', amount: 150 }
    ],
    totalAmount: 5700,
    amountPaid: 5700,
    balance: 0,
    status: 'Paid',
    dueDate: '2026-10-01'
  },
  {
    id: 'inv-2',
    studentId: 's-2',
    studentName: 'Samantha Rogers',
    gradeLevel: 'Grade 12',
    items: [
      { label: 'Tuition Fee', amount: 5000 },
      { label: 'Science Lab Fee', amount: 350 },
      { label: 'Technology & Library Fee', amount: 200 },
      { label: 'Sports & Extracurriculars', amount: 150 }
    ],
    totalAmount: 5700,
    amountPaid: 2500,
    balance: 3200,
    status: 'Partial',
    dueDate: '2026-10-01'
  },
  {
    id: 'inv-3',
    studentId: 's-3',
    studentName: 'Marcus Brody',
    gradeLevel: 'Grade 12',
    items: [
      { label: 'Tuition Fee', amount: 5000 },
      { label: 'Science Lab Fee', amount: 350 },
      { label: 'Technology & Library Fee', amount: 200 },
      { label: 'Sports & Extracurriculars', amount: 150 }
    ],
    totalAmount: 5700,
    amountPaid: 0,
    balance: 5700,
    status: 'Overdue',
    dueDate: '2026-10-01'
  },
  {
    id: 'inv-4',
    studentId: 's-10',
    studentName: 'William Byers',
    gradeLevel: 'Grade 8',
    items: [
      { label: 'Tuition Fee', amount: 4200 },
      { label: 'Technology & Library Fee', amount: 200 },
      { label: 'Arts & Music Equipment', amount: 150 },
      { label: 'Sports Fee', amount: 100 }
    ],
    totalAmount: 4650,
    amountPaid: 4650,
    balance: 0,
    status: 'Paid',
    dueDate: '2026-10-01'
  },
  {
    id: 'inv-5',
    studentId: 's-11',
    studentName: 'Michael Wheeler',
    gradeLevel: 'Grade 8',
    items: [
      { label: 'Tuition Fee', amount: 4200 },
      { label: 'Technology & Library Fee', amount: 200 },
      { label: 'Arts & Music Equipment', amount: 150 },
      { label: 'Sports Fee', amount: 100 }
    ],
    totalAmount: 4650,
    amountPaid: 2000,
    balance: 2650,
    status: 'Partial',
    dueDate: '2026-10-01'
  },
  {
    id: 'inv-6',
    studentId: 's-15',
    studentName: 'Nelly Furtado',
    gradeLevel: 'Grade 6',
    items: [
      { label: 'Tuition Fee', amount: 4200 },
      { label: 'Technology & Library Fee', amount: 200 },
      { label: 'Arts & Music Equipment', amount: 150 },
      { label: 'Sports Fee', amount: 100 }
    ],
    totalAmount: 4650,
    amountPaid: 0,
    balance: 4650,
    status: 'Overdue',
    dueDate: '2026-10-01'
  },
  {
    id: 'inv-7',
    studentId: 's-18',
    studentName: 'Ronald Weasley',
    gradeLevel: 'Grade 5',
    items: [
      { label: 'Tuition Fee', amount: 3500 },
      { label: 'Classroom Materials', amount: 150 },
      { label: 'School Lunch & Snacks', amount: 450 },
      { label: 'Activities Fee', amount: 100 }
    ],
    totalAmount: 4200,
    amountPaid: 0,
    balance: 4200,
    status: 'Overdue',
    dueDate: '2026-10-01'
  },
  {
    id: 'inv-8',
    studentId: 's-26',
    studentName: 'Katniss Everdeen',
    gradeLevel: 'Grade 1',
    items: [
      { label: 'Tuition Fee', amount: 3500 },
      { label: 'Classroom Materials', amount: 150 },
      { label: 'School Lunch & Snacks', amount: 450 },
      { label: 'Activities Fee', amount: 100 }
    ],
    totalAmount: 4200,
    amountPaid: 4200,
    balance: 0,
    status: 'Paid',
    dueDate: '2026-10-01'
  }
];

export const seedEvents: Event[] = [
  {
    id: 'ev-1',
    title: 'PTA General Assembly Meeting',
    category: 'PTA',
    date: '2026-09-12',
    startTime: '18:00',
    endTime: '20:00',
    location: 'School Auditorium',
    audience: ['All', 'Parents'],
    recurring: false
  },
  {
    id: 'ev-2',
    title: 'Mid-Term Examinations Term 1',
    category: 'Exam',
    date: '2026-10-15',
    startTime: '08:30',
    endTime: '15:30',
    location: 'Assigned Classrooms',
    audience: ['Grade 12', 'Grade 11', 'Grade 10', 'Grade 9', 'Grade 8'],
    recurring: false
  },
  {
    id: 'ev-3',
    title: 'Annual Sports Festival',
    category: 'Sports',
    date: '2026-11-20',
    startTime: '09:00',
    endTime: '17:00',
    location: 'Main Sports Stadium',
    audience: ['All'],
    recurring: false
  },
  {
    id: 'ev-4',
    title: 'Thanksgiving Break',
    category: 'Holiday',
    date: '2026-11-26',
    startTime: '00:00',
    endTime: '23:59',
    location: 'Campus Closed',
    audience: ['All'],
    recurring: false
  },
  {
    id: 'ev-5',
    title: 'Science Fair & Exhibition',
    category: 'Meeting',
    date: '2026-12-10',
    startTime: '10:00',
    endTime: '16:00',
    location: 'Exhibition Hall',
    audience: ['All', 'Parents', 'Teachers'],
    recurring: false
  },
  {
    id: 'ev-6',
    title: 'Staff Professional Development Day',
    category: 'Meeting',
    date: '2027-01-04',
    startTime: '09:00',
    endTime: '16:00',
    location: 'Conference Room A',
    audience: ['Teachers'],
    recurring: false
  }
];

export const seedMessages: Message[] = [
  {
    id: 'msg-1',
    threadId: 'th-1',
    senderId: 't-1',
    senderName: 'Dr. Sarah Connor',
    recipientGroup: 'All Parents',
    subject: 'Math Olympiad Prep Sessions Starting',
    body: 'Dear Parents,\n\nWe will be commencing our preparation sessions for the State Math Olympiad starting next Tuesday. These sessions are highly recommended for advanced mathematics students in Grades 10-12.\n\nWarm regards,\nDr. Connor',
    attachments: [],
    sentAt: '2026-07-08T14:30:00Z',
    readBy: ['g-1', 'g-2']
  },
  {
    id: 'msg-2',
    threadId: 'th-2',
    senderId: 'admin-1',
    senderName: 'Principal\'s Office',
    recipientGroup: 'All Staff',
    subject: 'Safety Audit Protocol Update',
    body: 'Team, please review the attached updated emergency drill safety plan. We will practice the active fire drill on September 15th.',
    attachments: [{ name: 'Emergency_Protocol_v2.pdf', size: '1.2 MB' }],
    sentAt: '2026-07-09T08:15:00Z',
    readBy: ['t-1', 't-2', 't-3']
  }
];

export const seedAuditLogs: AuditLog[] = [
  { id: 'log-1', userId: 'u-admin', userName: 'Admin User', action: 'CREATE', entity: 'Student', entityId: 's-40', timestamp: '2026-07-09T09:30:15Z' },
  { id: 'log-2', userId: 'u-admin', userName: 'Admin User', action: 'UPDATE', entity: 'FeeStructure', entityId: 'f-high', timestamp: '2026-07-09T09:42:00Z' },
  { id: 'log-3', userId: 'u-t1', userName: 'Dr. Sarah Connor', action: 'MARK_ATTENDANCE', entity: 'ClassSection', entityId: 'c-grade12', timestamp: '2026-07-09T10:00:11Z' }
];

export const seedTranscripts: Transcript[] = [
  {
    id: 'tr-1',
    title: 'Grade 12 Physics Lecture: Quantum Superposition',
    recordedBy: 'Dr. Bruce Banner',
    date: '2026-07-05',
    duration: '04:12',
    originalLanguage: 'English',
    englishText: '[00:00] Dr. Banner: Welcome back everyone. Today we are exploring quantum superposition. A system remains in all possible states until it is observed.\n[01:10] Alexander: Is that like Schrödinger\'s cat, being both alive and dead?\n[02:30] Dr. Banner: Exactly, Alexander! Until the box is opened, the wave function has not collapsed, and the system exists in a linear combination of states.',
    frenchText: '[00:00] Dr. Banner: Bienvenue à tous. Aujourd\'hui, nous explorons la superposition quantique. Un système reste dans tous les états possibles jusqu\'à ce qu\'il soit observé.\n[01:10] Alexander: Est-ce comme le chat de Schrödinger, à la fois vivant et mort ?\n[02:30] Dr. Banner: Exactement, Alexander ! Jusqu\'à l\'ouverture de la boîte, la fonction d\'onde ne s\'est pas effondrée.',
    spanishText: '[00:00] Dr. Banner: Bienvenidos de nuevo a todos. Hoy estamos explorando la superposición cuántica. Un sistema permanece en todos los estados posibles hasta que se observa.\n[01:10] Alexander: ¿Es eso como el gato de Schrödinger, que está vivo y muerto a la vez?\n[02:30] Dr. Banner: ¡Exactamente, Alexander! Hasta que se abre la caja, la función de onda no ha colapsado.',
    translations: [
      {
        language: 'English',
        title: 'Physics Lecture: Quantum Superposition (EN)',
        text: 'Welcome back everyone. Today we are exploring quantum superposition...',
        segments: [
          { id: 'seg-1-1', speaker: 'Dr. Banner', timestamp: '00:00', text: 'Welcome back everyone. Today we are exploring quantum superposition. A system remains in all possible states until it is observed.' },
          { id: 'seg-1-2', speaker: 'Alexander', timestamp: '01:10', text: 'Is that like Schrödinger\'s cat, being both alive and dead?' },
          { id: 'seg-1-3', speaker: 'Dr. Banner', timestamp: '02:30', text: 'Exactly, Alexander! Until the box is opened, the wave function has not collapsed, and the system exists in a linear combination of states.' }
        ]
      },
      {
        language: 'Français',
        title: 'Cours de physique : Superposition quantique (FR)',
        text: 'Bienvenue à tous. Aujourd\'hui, nous explorons la superposition quantique...',
        segments: [
          { id: 'seg-2-1', speaker: 'Dr. Banner', timestamp: '00:00', text: 'Bienvenue à tous. Aujourd\'hui, nous explorons la superposition quantique. Un système reste dans tous les états possibles jusqu\'à ce qu\'il soit observé.' },
          { id: 'seg-2-2', speaker: 'Alexander', timestamp: '01:10', text: 'Est-ce comme le chat de Schrödinger, à la fois vivant et mort ?' },
          { id: 'seg-2-3', speaker: 'Dr. Banner', timestamp: '02:30', text: 'Exactement, Alexander ! Jusqu\'à l\'ouverture de la boîte, la fonction d\'onde ne s\'est pas effondrée.' }
        ]
      },
      {
        language: 'Español',
        title: 'Clase de Física: Superposición Cuántica (ES)',
        text: 'Bienvenidos de nuevo a todos. Hoy estamos explorando la superposición cuántica...',
        segments: [
          { id: 'seg-3-1', speaker: 'Dr. Banner', timestamp: '00:00', text: 'Bienvenidos de nuevo a todos. Hoy estamos explorando la superposición cuántica. Un sistema permanece en todos los estados posibles hasta que se observa.' },
          { id: 'seg-3-2', speaker: 'Alexander', timestamp: '01:10', text: '¿Es eso como el gato de Schrödinger, que está vivo y muerto a la vez?' },
          { id: 'seg-3-3', speaker: 'Dr. Banner', timestamp: '02:30', text: '¡Exactamente, Alexander! Hasta que se abre la caja, la función de onda no ha colapsado.' }
        ]
      }
    ]
  },
  {
    id: 'tr-2',
    title: 'Staff Meeting: French Exchange Program Planning',
    recordedBy: 'Miss Clara Oswald',
    date: '2026-07-06',
    duration: '02:15',
    originalLanguage: 'Français',
    englishText: '[00:00] Clara: We need to finalize the list of students for the Paris exchange program.\n[00:50] Emily: Yes, we have received 12 applications from Grades 10 and 11.\n[01:40] Clara: Great. Let\'s schedule the parent orientation session for next month.',
    frenchText: '[00:00] Clara: Nous devons finaliser la liste des élèves pour le programme d\'échange à Paris.\n[00:50] Emily: Oui, nous avons reçu 12 candidatures des classes de 10e et 11e.\n[01:40] Clara: Super. Planifions la séance d\'orientation des parents pour le mois prochain.',
    spanishText: '[00:00] Clara: Necesitamos finalizar la lista de estudiantes para el programa de intercambio de París.\n[00:50] Emily: Sí, hemos recibido 12 solicitudes de los grados 10 y 11.\n[01:40] Clara: Excelente. Programemos la sesión de orientación para padres el próximo mes.',
    translations: [
      {
        language: 'English',
        title: 'Staff Meeting: Paris Exchange Program (EN)',
        text: 'We need to finalize the list of students...',
        segments: [
          { id: 'seg-4-1', speaker: 'Clara', timestamp: '00:00', text: 'We need to finalize the list of students for the Paris exchange program.' },
          { id: 'seg-4-2', speaker: 'Emily', timestamp: '00:50', text: 'Yes, we have received 12 applications from Grades 10 and 11.' },
          { id: 'seg-4-3', speaker: 'Clara', timestamp: '01:40', text: 'Great. Let\'s schedule the parent orientation session for next month.' }
        ]
      },
      {
        language: 'Français',
        title: 'Réunion d\'équipe : Programme d\'échange Paris (FR)',
        text: 'Nous devons finaliser la liste des élèves...',
        segments: [
          { id: 'seg-5-1', speaker: 'Clara', timestamp: '00:00', text: 'Nous devons finaliser la liste des élèves pour le programme d\'échange à Paris.' },
          { id: 'seg-5-2', speaker: 'Emily', timestamp: '00:50', text: 'Oui, nous avons reçu 12 candidatures des classes de 10e et 11e.' },
          { id: 'seg-5-3', speaker: 'Clara', timestamp: '01:40', text: 'Super. Planifions la séance d\'orientation des parents pour le mois prochain.' }
        ]
      },
      {
        language: 'Español',
        title: 'Reunión de Personal: Intercambio París (ES)',
        text: 'Necesitamos finalizar la lista de estudiantes...',
        segments: [
          { id: 'seg-6-1', speaker: 'Clara', timestamp: '00:00', text: 'Necesitamos finalizar la lista de estudiantes para el programa de intercambio de París.' },
          { id: 'seg-6-2', speaker: 'Emily', timestamp: '00:50', text: 'Sí, hemos recibido 12 solicitudes de los grados 10 y 11.' },
          { id: 'seg-6-3', speaker: 'Clara', timestamp: '01:40', text: 'Excelente. Programemos la sesión de orientación para padres el próximo mes.' }
        ]
      }
    ]
  }
];

import { SchoolProfile, Announcement, SecureMessage, Guardian, CalendarItem } from '../types';

export const initialSchoolProfile: SchoolProfile = {
  ...seedSchool,
  principal: 'Dr. Albus Dumbledore',
  email: 'office@edusphere.edu',
  phone: '+1 (555) 019-9000',
  website: 'www.edusphere-academy.edu',
  accreditationCode: 'ACCRED-K12-2026-X99',
  events: seedEvents,
  gradeLevels: ['Kindergarten', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12', 'College'],
  termStructure: 'Trimester',
  departments: [
    { id: 'dept-sci', name: 'Science', subjects: ['Biology', 'Chemistry', 'Physics', 'Environmental Science'] },
    { id: 'dept-math', name: 'Mathematics', subjects: ['Algebra I', 'Calculus AB', 'Geometry', 'Statistics'] },
    { id: 'dept-arts', name: 'Arts & Music', subjects: ['Studio Art', 'Music Theory', 'School Band', 'Drama'] },
    { id: 'dept-lang', name: 'Languages & Humanities', subjects: ['English Literature', 'Creative Writing', 'World History', 'French Exchange'] }
  ],
  policies: [
    { id: 'pol-handbook', name: 'School Handbook 2026', uploadedAt: '2026-06-01', fileSize: '1.2 MB', content: 'EduSphere Academy School Handbook:\nWelcome to the academic year 2026-2027. This handbook outlines our academic standards, dress code, attendance policies, and campus guidelines. We expect all students to exhibit integrity and excellence.' },
    { id: 'pol-conduct', name: 'Code of Conduct', uploadedAt: '2026-06-05', fileSize: '450 KB', content: 'EduSphere Code of Conduct:\nStudents are expected to respect teachers, peers, and property. Any form of academic dishonesty, bullying, or harassment is strictly prohibited and subject to immediate disciplinary actions.' },
    { id: 'pol-fee', name: 'Fee Policy Guidelines', uploadedAt: '2026-06-10', fileSize: '320 KB', content: 'Fee Payment & Overdue Policy:\nTuition fees must be paid in full or installment plans secured before the start of each term. Overdue invoices will incur a 1.5% late fee per month. Student portal access may be restricted for unresolved bills.' }
  ]
};

const defaultBadgesList = [
  { id: 'b-top', name: 'Top Performer', icon: '🏆', description: 'Awarded for maintaining exemplary academic marks.', awardedAt: '2026-06-15' },
  { id: 'b-att', name: 'Perfect Attendance', icon: '📅', description: 'Maintained an outstanding attendance rate above 98%.', awardedAt: '2026-06-15' },
  { id: 'b-part', name: 'Participation Star', icon: '⭐', description: 'Actively participated and contributed in class discussions.', awardedAt: '2026-06-15' },
  { id: 'b-spark', name: 'Creative Spark', icon: '🎨', description: 'Exhibited extraordinary creativity in arts or music.', awardedAt: '2026-06-15' },
  { id: 'b-stem', name: 'STEM Explorer', icon: '🔬', description: 'Demonstrated exceptional curiosity and skill in STEM courses.', awardedAt: '2026-06-15' }
];

export const initialStudents = seedStudents.map((student, idx) => {
  const basePoints = Math.round(student.attendanceRate * 4) + (idx % 3 === 0 ? 150 : idx % 2 === 0 ? 80 : 40);
  const earnedBadges = [];
  
  if (student.attendanceRate >= 98) {
    earnedBadges.push(defaultBadgesList[1]); // Perfect Attendance
  }
  if (basePoints >= 450) {
    earnedBadges.push(defaultBadgesList[0]); // Top Performer
  }
  if (idx % 4 === 0) {
    earnedBadges.push(defaultBadgesList[2]); // Participation Star
  }
  if (idx % 5 === 1) {
    earnedBadges.push(defaultBadgesList[3]); // Creative Spark
  }
  if (idx % 6 === 2) {
    earnedBadges.push(defaultBadgesList[4]); // STEM Explorer
  }
  
  if (earnedBadges.length === 0) {
    earnedBadges.push(defaultBadgesList[idx % defaultBadgesList.length]);
  }

  return {
    ...student,
    points: basePoints + (earnedBadges.length * 50),
    badges: earnedBadges
  };
});

export const initialTeachers = seedTeachers;
export const initialClasses = seedClassSections;

export const initialGuardians: Guardian[] = [
  {
    id: 'g-1',
    userId: 'u-g1',
    name: 'Arthur Mercer Sr.',
    email: 'amercer.sr@mail.com',
    phone: '+1 (555) 441-2093',
    relationship: 'Father',
    contactInfo: 'Primary residence',
    studentIds: ['s-1'],
    emergencyContact: true
  },
  {
    id: 'g-2',
    userId: 'u-g2',
    name: 'Eleanor Rogers',
    email: 'erogers@mail.com',
    phone: '+1 (555) 331-2901',
    relationship: 'Mother',
    contactInfo: 'Primary residence',
    studentIds: ['s-2'],
    emergencyContact: true
  }
];

export const initialInvoices = seedFeeInvoices;

export const initialAnnouncements: Announcement[] = [
  {
    id: 'ann-1',
    title: 'Back-to-School Orientation PTA Night',
    content: 'We welcome all parents to join us for our annual PTA meet-and-greet in the central gymnasium.',
    category: 'Urgent',
    targetAudience: 'Parents',
    postedBy: 'Head Principal Office',
    date: '2026-09-10'
  },
  {
    id: 'ann-2',
    title: 'Science Olympiad Registration Open',
    content: 'Registrations are officially open for this term\'s annual Science & Engineering Fair. Contact Dr. Banner in Room 701.',
    category: 'Academic',
    targetAudience: 'Students',
    postedBy: 'Science Faculty',
    date: '2026-09-11'
  }
];

export const initialMessages: SecureMessage[] = seedMessages.map((m) => ({
  id: m.id,
  senderId: m.senderId,
  senderName: m.senderName,
  senderRole: m.senderId.startsWith('t-') ? 'Teacher' : 'Admin',
  recipientId: 'parent-id',
  recipientName: 'Guardian Member',
  subject: m.subject,
  body: m.body,
  timestamp: m.sentAt,
  status: 'Sent'
}));

export const initialAuditLogs = seedAuditLogs;

export const initialCalendarItems: CalendarItem[] = [
  {
    id: "cal-1",
    type: "PTA Assembly",
    title: "PTA General Assembly Meeting",
    description: "Welcome address, annual budget review, parent representative elections, and Q&A session.",
    start: "2026-09-12T18:00",
    end: "2026-09-12T20:00",
    location: "School Auditorium",
    gradeId: "All"
  },
  {
    id: "cal-2",
    type: "Exam",
    title: "Mid-Term Examinations Term 1",
    description: "Mathematics, Sciences, and Humanities mid-term evaluations. Check personal schedules for block assignments.",
    start: "2026-10-15T08:30",
    end: "2026-10-15T15:30",
    location: "Assigned Classrooms",
    gradeId: "Grade 12",
    classId: "c-grade12"
  },
  {
    id: "cal-3",
    type: "Sports Event",
    title: "Annual Sports Festival",
    description: "Track & field events, inter-house soccer matches, basketball tournaments, and awards ceremonies.",
    start: "2026-11-20T09:00",
    end: "2026-11-20T17:00",
    location: "Main Sports Stadium"
  },
  {
    id: "cal-4",
    type: "Public Holiday",
    title: "Thanksgiving Break",
    description: "School closed for national Thanksgiving holiday. Dormitories remain open with limited staff.",
    start: "2026-11-26T00:00",
    end: "2026-11-26T23:59",
    location: "Campus Closed"
  }
];
