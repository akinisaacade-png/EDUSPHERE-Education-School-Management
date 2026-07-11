import React, { useState, useEffect } from 'react';
import { 
  School, User, Mail, Phone, MapPin, Globe, Sparkles, Save, Upload, 
  FileText, Calendar, Check, X, Shield, GraduationCap 
} from 'lucide-react';
import { SchoolProfile as SchoolProfileType, SchoolDepartment, SchoolPolicy, CustomSection as AppCustomSection } from '../types';

// Import newly generated sub-components
import SchoolProfileAcademicStructure from './SchoolProfileAcademicStructure';
import SchoolProfileDepartmentsSubjects from './SchoolProfileDepartmentsSubjects';
import SchoolProfilePoliciesDocuments from './SchoolProfilePoliciesDocuments';
import SchoolProfileCustomSections from './SchoolProfileCustomSections';

// Import our shared type declarations
import { 
  GradeLevel, AcademicYearConfig, Term, Department, Subject, PolicyDocument, CustomSection as LocalCustomSection, CustomField 
} from './school-profile/types';

interface SchoolProfileProps {
  profile: SchoolProfileType;
  onUpdateProfile: (updated: SchoolProfileType) => Promise<void>;
  isSubscribed?: boolean;
  customSections?: AppCustomSection[];
  onAddCustomSection?: (section: Omit<AppCustomSection, 'id' | 'createdAt'>) => Promise<void>;
  onEditCustomSection?: (section: AppCustomSection) => Promise<void>;
  onDeleteCustomSection?: (id: string) => Promise<void>;
}

const DEFAULT_GRADE_LEVELS = [
  'Kindergarten', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 
  'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12', 'College'
];

const DEFAULT_DEPARTMENTS: SchoolDepartment[] = [
  { id: 'dept-sci', name: 'Science', subjects: ['Biology', 'Chemistry', 'Physics'] },
  { id: 'dept-math', name: 'Mathematics', subjects: ['Algebra I', 'Calculus AB', 'Geometry'] },
  { id: 'dept-arts', name: 'Arts & Music', subjects: ['Studio Art', 'Music Theory'] },
  { id: 'dept-lang', name: 'Languages', subjects: ['English Literature', 'Spanish'] }
];

const DEFAULT_POLICIES: SchoolPolicy[] = [
  { 
    id: 'pol-handbook', 
    name: 'School Handbook 2026', 
    uploadedAt: '2026-06-01', 
    fileSize: '1.2 MB', 
    content: `EduSphere Academy School Handbook: Welcome to the academic year 2026. This handbook outlines our academic standards, attendance policies, and campus guidelines.` 
  }
];

export default function SchoolProfile({ 
  profile, 
  onUpdateProfile,
  isSubscribed = true,
  customSections = [],
  onAddCustomSection,
  onEditCustomSection,
  onDeleteCustomSection
}: SchoolProfileProps) {
  const [activeTab, setActiveTab] = useState<'info' | 'academics' | 'departments' | 'policies' | 'custom'>('info');
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // Logo upload state
  const [logoDragOver, setLogoDragOver] = useState(false);

  // Synchronize internal form state with parent profile loaded from Firestore
  const [formState, setFormState] = useState<SchoolProfileType>({
    ...profile,
    gradeLevels: profile.gradeLevels ?? DEFAULT_GRADE_LEVELS,
    termStructure: profile.termStructure ?? 'Trimester',
    departments: profile.departments ?? DEFAULT_DEPARTMENTS,
    policies: profile.policies ?? DEFAULT_POLICIES,
    termDates: profile.termDates ?? [
      { term: 'Term 1', startDate: '2026-09-01', endDate: '2026-12-18' },
      { term: 'Term 2', startDate: '2027-01-05', endDate: '2027-03-26' },
      { term: 'Term 3', startDate: '2027-04-12', endDate: '2027-06-25' }
    ]
  });

  useEffect(() => {
    setFormState({
      ...profile,
      gradeLevels: profile.gradeLevels ?? DEFAULT_GRADE_LEVELS,
      termStructure: profile.termStructure ?? 'Trimester',
      departments: profile.departments ?? DEFAULT_DEPARTMENTS,
      policies: profile.policies ?? DEFAULT_POLICIES,
      termDates: profile.termDates ?? [
        { term: 'Term 1', startDate: '2026-09-01', endDate: '2026-12-18' },
        { term: 'Term 2', startDate: '2027-01-05', endDate: '2027-03-26' },
        { term: 'Term 3', startDate: '2027-04-12', endDate: '2027-06-25' }
      ]
    });
  }, [profile]);

  const triggerSaveAlert = (message: string) => {
    setSaveSuccess(message);
    setTimeout(() => {
      setSaveSuccess(null);
    }, 4000);
  };

  const saveToCloud = async (updatedProfile: SchoolProfileType) => {
    setFormState(updatedProfile);
    await onUpdateProfile(updatedProfile);
  };

  // General Info Save Handler
  const handleSaveBasicInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveToCloud(formState);
    setIsEditingInfo(false);
    triggerSaveAlert('Basic school profile details successfully saved!');
  };

  // Crest Logo Drag/Upload Handlers
  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = async () => {
        const updated = { ...formState, logoUrl: reader.result as string };
        await saveToCloud(updated);
        triggerSaveAlert('Logo uploaded successfully!');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogoDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setLogoDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = async () => {
        const updated = { ...formState, logoUrl: reader.result as string };
        await saveToCloud(updated);
        triggerSaveAlert('Logo dropped and updated!');
      };
      reader.readAsDataURL(file);
    }
  };

  // --- TRANSFORMATION PIPELINES BETWEEN SUB-COMPONENTS & FIRESTORE SCHEMA ---

  // 1. Academic Structure data transformations
  const getAcademicStructureGrades = (): GradeLevel[] => {
    const currentGrades = formState.gradeLevels ?? DEFAULT_GRADE_LEVELS;
    return currentGrades.map((g, idx) => {
      let category: GradeLevel['category'] = 'Grade 1-12';
      if (g.toLowerCase().includes('kindergarten') || g.toLowerCase().includes('pre')) {
        category = 'Kindergarten';
      } else if (g.toLowerCase().includes('college') || g.toLowerCase().includes('university')) {
        category = 'College';
      }
      return {
        id: `g-${idx}`,
        name: g,
        order: idx + 1,
        category
      };
    });
  };

  const getAcademicStructureConfig = (): AcademicYearConfig => {
    const dates = formState.termDates ?? [];
    return {
      id: 'ay-config',
      name: formState.academicYear,
      startDate: dates.length > 0 ? dates[0].startDate : '2026-09-01',
      endDate: dates.length > 0 ? dates[dates.length - 1].endDate : '2027-06-30',
      termStructure: formState.termStructure ?? 'Trimester',
      terms: dates.map((d, idx) => ({
        id: `t-${idx}`,
        name: d.term,
        startDate: d.startDate,
        endDate: d.endDate
      }))
    };
  };

  const handleSaveAcademicStructure = async (config: AcademicYearConfig, grades: GradeLevel[]) => {
    const termDates = config.terms.map(t => ({
      term: t.name,
      startDate: t.startDate,
      endDate: t.endDate
    }));

    const gradeLevels = grades.map(g => g.name);

    const updated: SchoolProfileType = {
      ...formState,
      academicYear: config.name,
      termStructure: config.termStructure,
      termDates,
      gradeLevels
    };

    await saveToCloud(updated);
    triggerSaveAlert('Academic Program & Semesters configuration synchronized.');
  };

  // 2. Departments & Subjects data transformations
  const getDepartmentsFromState = (): Department[] => {
    const currentDepts = formState.departments ?? DEFAULT_DEPARTMENTS;
    return currentDepts.map(d => ({
      id: d.id,
      name: d.name,
      description: d.name + ' study division'
    }));
  };

  const getSubjectsFromState = (): Subject[] => {
    const currentDepts = formState.departments ?? DEFAULT_DEPARTMENTS;
    const currentGrades = formState.gradeLevels ?? DEFAULT_GRADE_LEVELS;
    const currentTerms = (formState.termDates ?? []).map(t => t.term);

    const subjectsList: Subject[] = [];
    currentDepts.forEach(d => {
      d.subjects.forEach((subjName, idx) => {
        subjectsList.push({
          id: `sub-${d.id}-${idx}`,
          name: subjName,
          code: `${d.name.substring(0, 3).toUpperCase()}${101 + idx}`,
          departmentId: d.id,
          gradeLevels: [currentGrades[0]], // fallback default mapping
          terms: [currentTerms[0] || 'Term 1']
        });
      });
    });
    return subjectsList;
  };

  const handleSaveDepartmentsSubjects = async (depts: Department[], subs: Subject[]) => {
    // Map objects back to parent SchoolDepartment[] format
    const updatedDepartments: SchoolDepartment[] = depts.map(d => {
      const assignedSubjects = subs
        .filter(s => s.departmentId === d.id)
        .map(s => s.name);

      return {
        id: d.id,
        name: d.name,
        subjects: assignedSubjects
      };
    });

    const updated: SchoolProfileType = {
      ...formState,
      departments: updatedDepartments
    };

    await saveToCloud(updated);
    triggerSaveAlert('Departments and subjects catalog synchronized.');
  };

  // 3. Policies & Documents data transformations
  const getPoliciesFromState = (): PolicyDocument[] => {
    const currentPolicies = formState.policies ?? DEFAULT_POLICIES;
    return currentPolicies.map(p => ({
      id: p.id,
      title: p.name,
      category: (p as any).category || 'School Handbook',
      uploadDate: p.uploadedAt,
      uploaderName: (p as any).uploaderName || 'Principal Office',
      fileSize: p.fileSize,
      fileType: (p as any).fileType || 'pdf',
      content: p.content
    }));
  };

  const handleSavePolicies = async (policies: PolicyDocument[]) => {
    const updatedPolicies: SchoolPolicy[] = policies.map(p => ({
      id: p.id,
      name: p.title,
      uploadedAt: p.uploadDate,
      fileSize: p.fileSize,
      content: p.content,
      category: p.category,
      fileType: p.fileType,
      uploaderName: p.uploaderName
    } as any));

    const updated: SchoolProfileType = {
      ...formState,
      policies: updatedPolicies
    };

    await saveToCloud(updated);
    triggerSaveAlert('Policies & Documents vault synchronized.');
  };

  // 4. Custom Sections data transformations
  const getCustomSectionsFromState = (): LocalCustomSection[] => {
    return customSections.map((cs, idx) => {
      // Map basic string contents to field structures
      const fields: CustomField[] = [
        { id: `f-text-${cs.id}`, sectionId: cs.id, label: 'Dynamic Field Detail', type: 'Text', required: true }
      ];
      const values: Record<string, any> = {
        [`f-text-${cs.id}`]: cs.content
      };

      return {
        id: cs.id,
        title: cs.title,
        order: idx + 1,
        fields,
        values,
        createdAt: cs.createdAt || new Date().toISOString().split('T')[0]
      };
    });
  };

  const handleSaveCustomSections = async (localSections: LocalCustomSection[]) => {
    if (!onAddCustomSection || !onEditCustomSection || !onDeleteCustomSection) return;

    // We can synchronize the dynamic sections back to parent Firestore
    for (const localSec of localSections) {
      // Find if it exists in parent customSections
      const parentMatch = customSections.find(cs => cs.id === localSec.id);
      
      // Build a merged content block representing the questionnaire fields and values
      let consolidatedContent = '';
      localSec.fields.forEach(f => {
        const val = localSec.values[f.id] || '—';
        consolidatedContent += `${f.label}: ${val}\n`;
      });

      if (parentMatch) {
        // Edit existing section
        await onEditCustomSection({
          id: localSec.id,
          title: localSec.title,
          content: consolidatedContent.trim(),
          category: 'Custom Config',
          viewId: 'school-profile',
          createdAt: localSec.createdAt
        });
      } else {
        // Add new section
        await onAddCustomSection({
          title: localSec.title,
          content: consolidatedContent.trim(),
          category: 'Custom Config',
          viewId: 'school-profile'
        });
      }
    }

    // Identify deleted sections to trigger onDeleteCustomSection
    const localSecIds = localSections.map(ls => ls.id);
    const deletedSections = customSections.filter(cs => !localSecIds.includes(cs.id));
    for (const del of deletedSections) {
      await onDeleteCustomSection(del.id);
    }

    triggerSaveAlert('Custom profile configurations synchronized.');
  };

  return (
    <div className="space-y-6" id="school-profile-module-container">
      
      {/* Save Alert Banner */}
      {saveSuccess && (
        <div className="p-4 bg-emerald-400/15 text-emerald-400 border border-emerald-400/30 rounded-xl text-xs flex items-center justify-between gap-2 shadow-lg animate-fadeIn">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-400" />
            <span className="font-semibold">{saveSuccess}</span>
          </div>
          <button onClick={() => setSaveSuccess(null)} className="text-slate-400 hover:text-white">
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Navigation tab bar matching deep blue branding */}
      <div className="flex border-b border-navy-600/40 overflow-x-auto scrollbar-hide gap-1 bg-navy-900/30 p-1.5 rounded-xl border border-navy-700/50">
        {[
          { id: 'info', label: 'Basic Info', icon: School },
          { id: 'academics', label: 'Academic Structure', icon: Calendar },
          { id: 'departments', label: 'Departments & Subjects', icon: GraduationCap },
          { id: 'policies', label: 'Policies & Documents', icon: FileText },
          { id: 'custom', label: 'Custom Sections', icon: Sparkles },
        ].map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider rounded-lg transition duration-150 whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-[#F4B41A] text-[#0B1F3B] font-bold shadow-md shadow-amber-500/10'
                  : 'text-slate-400 hover:text-white hover:bg-navy-800/40'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* SIDE BAR PANEL: Crest logo and basic contact cards */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-navy-800 border border-navy-600 rounded-2xl p-6 flex flex-col items-center text-center space-y-4">
            
            {/* Crest Logo Box */}
            <div 
              onDragOver={(e) => { e.preventDefault(); setLogoDragOver(true); }}
              onDragLeave={() => setLogoDragOver(false)}
              onDrop={handleLogoDrop}
              className={`relative group h-28 w-28 rounded-2xl border flex items-center justify-center overflow-hidden transition-all duration-300 ${
                logoDragOver ? 'border-gold-400 scale-105 bg-navy-900' : 'border-navy-600 bg-gradient-to-br from-navy-900 to-navy-700'
              }`}
            >
              {formState.logoUrl ? (
                <img 
                  src={formState.logoUrl} 
                  alt="School Crest" 
                  className="h-full w-full object-cover group-hover:opacity-40 transition-opacity"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="text-gold-400 text-3xl font-serif font-black select-none">
                  {formState.name ? formState.name.substring(0, 2).toUpperCase() : 'ES'}
                </span>
              )}
              
              <div className="absolute inset-0 bg-navy-950/80 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center p-2 text-center transition-all duration-200 cursor-pointer">
                <Upload className="h-5 w-5 text-[#F4B41A] mb-1" />
                <span className="text-[9px] text-slate-300 font-bold font-mono">Drop Image File</span>
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="font-serif text-lg font-black text-white">{formState.name}</h3>
              <p className="text-[10px] text-gold-400 font-mono tracking-widest uppercase bg-gold-400/5 px-2.5 py-0.5 rounded-full border border-gold-400/20 inline-block">
                Licensed Academy
              </p>
            </div>

            <div className="flex gap-2">
              <input 
                type="file" 
                id="crest-file-upload-id" 
                accept="image/*" 
                className="hidden" 
                onChange={handleLogoFileChange}
              />
              <label 
                htmlFor="crest-file-upload-id"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-navy-900 hover:bg-navy-950 border border-navy-600 rounded-xl text-[10px] text-slate-300 hover:text-white cursor-pointer transition uppercase font-bold tracking-wider font-mono"
              >
                <Upload className="h-3 w-3" /> Upload Logo
              </label>
            </div>

            <div className="w-full border-t border-navy-600/40 pt-4 text-[11px] text-slate-300 text-left space-y-3.5">
              <div>
                <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400 block">Principal / Head</span>
                <p className="text-white font-semibold flex items-center gap-1.5 mt-0.5"><User className="h-3.5 w-3.5 text-gold-400" /> {formState.principal}</p>
              </div>
              <div>
                <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400 block">Physical Address</span>
                <p className="text-white font-semibold flex items-center gap-1.5 mt-0.5"><MapPin className="h-3.5 w-3.5 text-gold-400" /> {formState.address}</p>
              </div>
              <div>
                <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400 block">Contact Desk</span>
                <p className="text-white font-semibold flex items-center gap-1.5 mt-0.5"><Phone className="h-3.5 w-3.5 text-gold-400" /> {formState.phone}</p>
                <p className="text-white font-semibold flex items-center gap-1.5 mt-0.5"><Mail className="h-3.5 w-3.5 text-gold-400" /> {formState.email}</p>
              </div>
              <div>
                <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-slate-400 block">Digital Portal</span>
                <p className="text-gold-400 font-semibold flex items-center gap-1.5 mt-0.5 hover:underline cursor-pointer">
                  <Globe className="h-3.5 w-3.5" /> 
                  <a href={`https://${formState.website}`} target="_blank" rel="noopener noreferrer">{formState.website}</a>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* MAIN PANEL CONTENT */}
        <div className="lg:col-span-8 bg-navy-800 border border-navy-600 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-start">
          
          {/* TAB 1: GENERAL INFORMATION */}
          {activeTab === 'info' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-navy-600/40 pb-3">
                <div>
                  <h3 className="font-serif text-lg font-bold text-white">Basic School Information</h3>
                  <p className="text-xs text-slate-400">Manage school credentials, physical coordinates, and leadership contacts.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (isEditingInfo) {
                      setFormState({ ...profile });
                    }
                    setIsEditingInfo(!isEditingInfo);
                  }}
                  className="px-3 py-1.5 bg-navy-900 hover:bg-navy-950 border border-navy-600 rounded-xl text-xs text-gold-400 font-semibold cursor-pointer flex items-center gap-1.5 transition"
                >
                  {isEditingInfo ? 'Cancel' : 'Edit Fields'}
                </button>
              </div>

              {isEditingInfo ? (
                <form onSubmit={handleSaveBasicInfo} className="space-y-4 text-xs text-slate-300">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 mb-1.5 uppercase font-mono tracking-wider text-[9px] font-bold">School Name *</label>
                      <input
                        type="text"
                        required
                        value={formState.name}
                        onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                        className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white focus:border-gold-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1.5 uppercase font-mono tracking-wider text-[9px] font-bold">Principal / School Head Name *</label>
                      <input
                        type="text"
                        required
                        value={formState.principal}
                        onChange={(e) => setFormState({ ...formState, principal: e.target.value })}
                        className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white focus:border-gold-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1.5 uppercase font-mono tracking-wider text-[9px] font-bold">School Physical Address *</label>
                    <input
                      type="text"
                      required
                      value={formState.address}
                      onChange={(e) => setFormState({ ...formState, address: e.target.value })}
                      className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white focus:border-gold-400 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 mb-1.5 uppercase font-mono tracking-wider text-[9px] font-bold">Office Phone *</label>
                      <input
                        type="text"
                        required
                        value={formState.phone}
                        onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                        className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white focus:border-gold-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1.5 uppercase font-mono tracking-wider text-[9px] font-bold">Official Email *</label>
                      <input
                        type="email"
                        required
                        value={formState.email}
                        onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                        className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white focus:border-gold-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 mb-1.5 uppercase font-mono tracking-wider text-[9px] font-bold">Public Website URL *</label>
                      <input
                        type="text"
                        required
                        value={formState.website}
                        onChange={(e) => setFormState({ ...formState, website: e.target.value })}
                        className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white focus:border-gold-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1.5 uppercase font-mono tracking-wider text-[9px] font-bold">Accreditation Code</label>
                      <input
                        type="text"
                        value={formState.accreditationCode || ''}
                        onChange={(e) => setFormState({ ...formState, accreditationCode: e.target.value })}
                        className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white focus:border-gold-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t border-navy-600/40">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#F4B41A] hover:bg-amber-500 text-navy-950 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-amber-500/10"
                    >
                      <Save className="h-4 w-4" /> Save General Settings
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-6 text-xs text-slate-300">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-navy-950/60 rounded-xl border border-navy-600/30">
                      <span className="text-[9px] font-mono text-slate-400 font-bold uppercase tracking-widest">Leadership Head Office</span>
                      <h4 className="text-sm font-semibold text-white mt-1">{formState.principal}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">Assumed active duty under global administrative charters.</p>
                    </div>
                    <div className="p-4 bg-navy-950/60 rounded-xl border border-navy-600/30">
                      <span className="text-[9px] font-mono text-slate-400 font-bold uppercase tracking-widest">National Accreditation</span>
                      <h4 className="text-sm font-semibold text-white mt-1 font-mono">{formState.accreditationCode ?? 'ACCRED-K12'}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">Audited periodically by National Boards of K-12 Academies.</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-serif font-bold text-white uppercase tracking-wider">Institution Overview Details</h4>
                    <p className="leading-relaxed text-slate-300">
                      EduSphere K-12 Preparatory Academy is a globally certified institution specializing in sciences, classical arts, languages, and modern computer engineering. Our synced cloud networks distribute academic metrics instantly across parent, teacher, and administrative nodes securely.
                    </p>
                  </div>

                  <div className="p-4 bg-gradient-to-r from-navy-900 to-navy-950/40 rounded-xl border-l-4 border-l-[#F4B41A] border border-navy-600/30 space-y-2">
                    <h5 className="font-bold text-white flex items-center gap-1.5"><Shield className="h-4 w-4 text-[#F4B41A]" /> Database & Cloud Ingress Integration</h5>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      All administrative changes, physical address shifts, and principal appointments logged on this page instantly mutate the central Google Cloud Firestore nodes, ensuring total integrity across the distributed system.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ACADEMIC STRUCTURE (Modular Component) */}
          {activeTab === 'academics' && (
            <div className="animate-fadeIn">
              <SchoolProfileAcademicStructure 
                initialGrades={getAcademicStructureGrades()}
                initialConfig={getAcademicStructureConfig()}
                onSave={handleSaveAcademicStructure}
              />
            </div>
          )}

          {/* TAB 3: DEPARTMENTS & SUBJECTS (Modular Component) */}
          {activeTab === 'departments' && (
            <div className="animate-fadeIn">
              <SchoolProfileDepartmentsSubjects 
                initialDepartments={getDepartmentsFromState()}
                initialSubjects={getSubjectsFromState()}
                gradeLevels={getAcademicStructureGrades()}
                onSave={handleSaveDepartmentsSubjects}
              />
            </div>
          )}

          {/* TAB 4: POLICIES & DOCUMENTS (Modular Component) */}
          {activeTab === 'policies' && (
            <div className="animate-fadeIn">
              <SchoolProfilePoliciesDocuments 
                initialPolicies={getPoliciesFromState()}
                onSave={handleSavePolicies}
              />
            </div>
          )}

          {/* TAB 5: CUSTOM SECTIONS (Modular Component) */}
          {activeTab === 'custom' && (
            <div className="animate-fadeIn">
              <SchoolProfileCustomSections 
                initialSections={getCustomSectionsFromState()}
                onSave={handleSaveCustomSections}
              />
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
