import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  deleteDoc, 
  writeBatch, 
  onSnapshot 
} from "firebase/firestore";
import { db } from "./firebase";
import { 
  initialSchoolProfile, 
  initialStudents, 
  initialTeachers, 
  initialClasses, 
  initialGuardians, 
  initialInvoices, 
  initialAnnouncements, 
  initialMessages, 
  initialAuditLogs 
} from "../data/seedData";
import { 
  SchoolProfile as SchoolProfileType, 
  Student, 
  Teacher, 
  ClassSection, 
  Guardian, 
  FeeInvoice, 
  Announcement, 
  SecureMessage, 
  AuditLog,
  CustomSection
} from "../types";

const initialCustomSections: CustomSection[] = [
  {
    id: "cs-school-galadin",
    viewId: "school-profile",
    title: "✨ Annual Gala Dinner & Fundraiser",
    content: "EduSphere is hosting its Annual Gala on October 18, 2026. All faculty, board members, and parents are invited to register at the main office. Dress code is formal.",
    category: "Announcements",
    icon: "Sparkles",
    createdAt: "2026-07-01"
  },
  {
    id: "cs-admin-oversight",
    viewId: "admin-view",
    title: "📋 FY2026 Budget Oversight Checklist",
    content: "1. Finalize Q2 departmental budgets\n2. Submit facility expansion approval requests\n3. Review overdue student tuition balances with Finance Module\n4. Sign off on the teaching staff salary rollover.",
    category: "Oversight",
    icon: "Clipboard",
    createdAt: "2026-07-02"
  },
  {
    id: "cs-teacher-curriculum",
    viewId: "teacher-view",
    title: "📖 Standard Curriculum Alignment Guidelines",
    content: "Please ensure all weekly lesson plans and subject slot assignments are fully aligned with the Ministry standards. Complete lesson logs must be uploaded by Friday 5:00 PM.",
    category: "Compliance",
    icon: "BookOpen",
    createdAt: "2026-07-03"
  },
  {
    id: "cs-parent-lunchbox",
    viewId: "parent-view",
    title: "🥗 Healthy Nut-Free Lunchbox Ideas",
    content: "Due to several acute allergies, please guarantee all snacks and lunches sent to school are completely nut-free. Recommended: whole wheat wraps, fruit slices, and carrot sticks.",
    category: "Safety",
    icon: "Check",
    createdAt: "2026-07-04"
  },
  {
    id: "cs-student-nomination",
    viewId: "student-view",
    title: "🗳️ Student Leadership Council Nominations",
    content: "Nominations for Grade 7 to 12 Student leadership roles are officially open. Submit a letter of intent and two teacher recommendations to the Student Affairs counselor.",
    category: "Elections",
    icon: "User",
    createdAt: "2026-07-05"
  }
];

// Helper to seed Firestore if empty
export async function seedFirestoreIfEmpty() {
  try {
    // 1. School Profile
    const profileRef = doc(db, "settings", "schoolProfile");
    const profileSnap = await getDoc(profileRef);
    if (!profileSnap.exists()) {
      await setDoc(profileRef, initialSchoolProfile);
      console.log("Seeded school profile to Firestore.");
    }

    // Helper function to seed collection if empty
    const seedCollection = async (colName: string, initialData: any[]) => {
      const colRef = collection(db, colName);
      const snapshot = await getDocs(colRef);
      if (snapshot.empty) {
        console.log(`Seeding ${colName} to Firestore (${initialData.length} items)...`);
        const batch = writeBatch(db);
        initialData.forEach((item) => {
          const docRef = doc(db, colName, item.id);
          batch.set(docRef, item);
        });
        await batch.commit();
        console.log(`Successfully seeded ${colName}.`);
      }
    };

    await seedCollection("students", initialStudents);
    await seedCollection("teachers", initialTeachers);
    await seedCollection("classes", initialClasses);
    await seedCollection("guardians", initialGuardians);
    await seedCollection("invoices", initialInvoices);
    await seedCollection("announcements", initialAnnouncements);
    await seedCollection("messages", initialMessages);
    await seedCollection("auditLogs", initialAuditLogs);
    await seedCollection("custom_sections", initialCustomSections);

    // Initial seed timetable slots
    const initialTimetableSlots = [
      { id: 'slot-1', classSectionId: 'c-grade12', dayOfWeek: 'Monday', period: 1, subjectId: 'Algebra I', teacherId: 't-1', room: 'Room 701', startTime: '08:30 AM', endTime: '09:25 AM' },
      { id: 'slot-2', classSectionId: 'c-grade12', dayOfWeek: 'Monday', period: 2, subjectId: 'Advanced Physics', teacherId: 't-6', room: 'Room 701', startTime: '09:30 AM', endTime: '10:25 AM' },
      { id: 'slot-3', classSectionId: 'c-grade12', dayOfWeek: 'Tuesday', period: 1, subjectId: 'Calculus AB', teacherId: 't-1', room: 'Room 701', startTime: '08:30 AM', endTime: '09:25 AM' },
      { id: 'slot-4', classSectionId: 'c-grade12', dayOfWeek: 'Wednesday', period: 3, subjectId: 'Biology', teacherId: 't-2', room: 'Room 701', startTime: '10:30 AM', endTime: '11:25 AM' },
      { id: 'slot-5', classSectionId: 'c-grade12', dayOfWeek: 'Thursday', period: 4, subjectId: 'English Literature', teacherId: 't-3', room: 'Room 701', startTime: '11:30 AM', endTime: '12:25 PM' },
      { id: 'slot-6', classSectionId: 'c-grade10', dayOfWeek: 'Monday', period: 1, subjectId: 'Calculus AB', teacherId: 't-1', room: 'Room 505', startTime: '08:30 AM', endTime: '09:25 AM' },
      { id: 'slot-7', classSectionId: 'c-grade10', dayOfWeek: 'Tuesday', period: 2, subjectId: 'French I', teacherId: 't-5', room: 'Room 505', startTime: '09:30 AM', endTime: '10:25 AM' }
    ];
    await seedCollection("timetable_slots", initialTimetableSlots);

  } catch (error) {
    console.error("Error seeding Firestore:", error);
  }
}

// Subscriptions / Listeners for real-time synchronization
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
  };
}

import { auth } from "./firebase";

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function subscribeSchoolProfile(callback: (profile: SchoolProfileType) => void) {
  const pathForProfile = "settings/schoolProfile";
  return onSnapshot(doc(db, "settings", "schoolProfile"), (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data() as SchoolProfileType);
    }
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, pathForProfile);
  });
}

export function subscribeCollection<T extends { id: string }>(
  colName: string, 
  callback: (data: T[]) => void
) {
  return onSnapshot(collection(db, colName), (snapshot) => {
    const list: T[] = [];
    snapshot.forEach((docSnap) => {
      list.push({ ...docSnap.data(), id: docSnap.id } as T);
    });
    callback(list);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, colName);
  });
}

// Direct Mutators for Cloud Storage
export async function saveSchoolProfile(profile: SchoolProfileType) {
  const pathForProfile = "settings/schoolProfile";
  try {
    await setDoc(doc(db, "settings", "schoolProfile"), profile);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, pathForProfile);
  }
}

export async function addOrUpdateDocument(colName: string, id: string, data: any) {
  const pathForDoc = `${colName}/${id}`;
  try {
    await setDoc(doc(db, colName, id), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, pathForDoc);
  }
}

export async function deleteDocument(colName: string, id: string) {
  const pathForDoc = `${colName}/${id}`;
  try {
    await deleteDoc(doc(db, colName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, pathForDoc);
  }
}

export async function deleteMultipleDocuments(colName: string, ids: string[]) {
  try {
    const batch = writeBatch(db);
    ids.forEach((id) => {
      batch.delete(doc(db, colName, id));
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, colName);
  }
}
