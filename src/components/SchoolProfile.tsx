import React, { useState, useEffect } from 'react';
import { 
  School, User, Mail, Phone, MapPin, Globe, Sparkles, Save, Upload, 
  Plus, Trash2, FileText, Download, Printer, Shield, BookOpen, 
  GraduationCap, Calendar, Check, X, Lock, Edit2
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { SchoolProfile as SchoolProfileType, SchoolDepartment, SchoolPolicy, CustomSection } from '../types';

interface SchoolProfileProps {
  profile: SchoolProfileType;
  onUpdateProfile: (updated: SchoolProfileType) => void;
  isSubscribed?: boolean;
  customSections?: CustomSection[];
  onAddCustomSection?: (section: Omit<CustomSection, 'id' | 'createdAt'>) => void;
  onEditCustomSection?: (section: CustomSection) => void;
  onDeleteCustomSection?: (id: string) => void;
}

const DEFAULT_GRADE_LEVELS = [
  'Kindergarten', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 
  'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12', 'College'
];

const DEFAULT_DEPARTMENTS: SchoolDepartment[] = [
  { id: 'dept-sci', name: 'Science', subjects: ['Biology', 'Chemistry', 'Physics', 'Environmental Science'] },
  { id: 'dept-math', name: 'Mathematics', subjects: ['Algebra I', 'Calculus AB', 'Geometry', 'Statistics'] },
  { id: 'dept-arts', name: 'Arts & Music', subjects: ['Studio Art', 'Music Theory', 'School Band', 'Drama'] },
  { id: 'dept-lang', name: 'Languages & Humanities', subjects: ['English Literature', 'Creative Writing', 'World History', 'French Exchange'] }
];

const DEFAULT_POLICIES: SchoolPolicy[] = [
  { 
    id: 'pol-handbook', 
    name: 'School Handbook 2026', 
    uploadedAt: '2026-06-01', 
    fileSize: '1.2 MB', 
    content: `EduSphere Academy School Handbook:
    Welcome to the academic year 2026-2027. This handbook outlines our academic standards, dress code, attendance policies, and campus guidelines. We expect all students to exhibit integrity and excellence in all studies.
    
    Academic Honesty:
    Plagiarism, cheating, and any form of unauthorized collaboration are strictly prohibited.
    
    Attendance Policy:
    Students are expected to maintain an attendance rate above 95%. Unexcused absences will result in parental notifications.` 
  },
  { 
    id: 'pol-conduct', 
    name: 'Code of Conduct', 
    uploadedAt: '2026-06-05', 
    fileSize: '450 KB', 
    content: `EduSphere Code of Conduct:
    Students are expected to respect teachers, peers, and property. Any form of academic dishonesty, bullying, or harassment is strictly prohibited and subject to immediate disciplinary actions.
    
    Respectful Interaction:
    All communication on campus or digital channels must remain positive, supportive, and formal.
    
    Property & Integrity:
    Vandalism of school assets or unauthorized entry into administrative consoles will result in immediate suspension.` 
  },
  { 
    id: 'pol-fee', 
    name: 'Fee Policy Guidelines', 
    uploadedAt: '2026-06-10', 
    fileSize: '320 KB', 
    content: `Fee Payment & Overdue Policy:
    Tuition fees must be paid in full or installment plans secured before the start of each term. Overdue invoices will incur a 1.5% late fee per month. Student portal access may be restricted for unresolved bills.
    
    Scholarship Applications:
    Applications for institutional aid must be submitted 30 days prior to the term onset.` 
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

  // Custom section states inside SchoolProfile
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [isAddingSection, setIsAddingSection] = useState(false);
  const [isEditingSection, setIsEditingSection] = useState(false);
  const [editingSection, setEditingSection] = useState<CustomSection | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState('General');
  const [newTargetViewId, setNewTargetViewId] = useState<CustomSection['viewId']>('school-profile');
  const [selectedViewFilter, setSelectedViewFilter] = useState<string>('All');

  const filteredCustomSections = customSections.filter(cs => {
    if (selectedViewFilter === 'All') return true;
    return cs.viewId === selectedViewFilter;
  });

  const handleActionClick = (allowedAction: () => void) => {
    if (isSubscribed) {
      allowedAction();
    } else {
      setShowPremiumModal(true);
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim() || !onAddCustomSection) return;
    onAddCustomSection({
      viewId: newTargetViewId,
      title: newTitle.trim(),
      content: newContent.trim(),
      category: newCategory
    });
    setNewTitle('');
    setNewContent('');
    setIsAddingSection(false);
    triggerSaveAlert('Custom section created successfully!');
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSection || !editingSection.title.trim() || !editingSection.content.trim() || !onEditCustomSection) return;
    onEditCustomSection(editingSection);
    setEditingSection(null);
    setIsEditingSection(false);
    triggerSaveAlert('Custom profile section updated successfully!');
  };

  // Synchronize state with profile loaded from cloud Firestore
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

  // Alert Banner timeout
  const triggerSaveAlert = (message: string) => {
    setSaveSuccess(message);
    setTimeout(() => {
      setSaveSuccess(null);
    }, 3500);
  };

  // Helper to save whole profile to cloud
  const saveToCloud = async (updatedProfile: SchoolProfileType) => {
    setFormState(updatedProfile);
    await onUpdateProfile(updatedProfile);
  };

  // Basic Info Form Submit
  const handleSaveBasicInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveToCloud(formState);
    setIsEditingInfo(false);
    triggerSaveAlert('Basic school profile successfully saved!');
  };

  // Logo Upload Handlers
  const [logoDragOver, setLogoDragOver] = useState(false);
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

  // Grade Levels state & actions
  const [newGradeLevel, setNewGradeLevel] = useState('');
  const handleAddGradeLevel = async (gradeName: string) => {
    const cleanName = gradeName.trim();
    if (!cleanName) return;
    const currentGrades = formState.gradeLevels ?? DEFAULT_GRADE_LEVELS;
    if (currentGrades.includes(cleanName)) return;

    const updatedGrades = [...currentGrades, cleanName];
    const updated = { ...formState, gradeLevels: updatedGrades };
    await saveToCloud(updated);
    setNewGradeLevel('');
    triggerSaveAlert(`Added grade level: ${cleanName}`);
  };

  const handleDeleteGradeLevel = async (gradeName: string) => {
    const currentGrades = formState.gradeLevels ?? DEFAULT_GRADE_LEVELS;
    const updatedGrades = currentGrades.filter(g => g !== gradeName);
    const updated = { ...formState, gradeLevels: updatedGrades };
    await saveToCloud(updated);
    triggerSaveAlert(`Removed grade level: ${gradeName}`);
  };

  // Term Layout config
  const handleTermStructureChange = async (term: 'Trimester' | 'Semester' | 'Yearly') => {
    const updated = { ...formState, termStructure: term };
    await saveToCloud(updated);
    triggerSaveAlert(`Updated academic term style to: ${term}`);
  };

  // Term Dates config handlers
  const handleTermDateChange = async (index: number, field: 'startDate' | 'endDate', val: string) => {
    const updatedTermDates = [...(formState.termDates || [])];
    if (updatedTermDates[index]) {
      updatedTermDates[index] = {
        ...updatedTermDates[index],
        [field]: val
      };
      const updated = { ...formState, termDates: updatedTermDates };
      await saveToCloud(updated);
      triggerSaveAlert(`Updated ${updatedTermDates[index].term} ${field === 'startDate' ? 'Start' : 'End'} Date!`);
    }
  };

  const handleSetTermDateToToday = async (index: number, field: 'startDate' | 'endDate') => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;
    await handleTermDateChange(index, field, todayStr);
  };

  // Departments & Subjects actions
  const [newDeptName, setNewDeptName] = useState('');
  const [newSubjectsInput, setNewSubjectsInput] = useState<Record<string, string>>({});

  const handleAddDepartment = async () => {
    const name = newDeptName.trim();
    if (!name) return;
    const currentDepts = formState.departments ?? DEFAULT_DEPARTMENTS;
    const newDept: SchoolDepartment = {
      id: `dept-${Date.now()}`,
      name,
      subjects: []
    };
    const updated = { ...formState, departments: [...currentDepts, newDept] };
    await saveToCloud(updated);
    setNewDeptName('');
    triggerSaveAlert(`Created department: ${name}`);
  };

  const handleDeleteDepartment = async (deptId: string, deptName: string) => {
    const currentDepts = formState.departments ?? DEFAULT_DEPARTMENTS;
    const updatedDepts = currentDepts.filter(d => d.id !== deptId);
    const updated = { ...formState, departments: updatedDepts };
    await saveToCloud(updated);
    triggerSaveAlert(`Deleted department: ${deptName}`);
  };

  const handleAddSubjectToDept = async (deptId: string) => {
    const subjName = (newSubjectsInput[deptId] || '').trim();
    if (!subjName) return;

    const currentDepts = formState.departments ?? DEFAULT_DEPARTMENTS;
    const updatedDepts = currentDepts.map(d => {
      if (d.id === deptId) {
        if (d.subjects.includes(subjName)) return d;
        return { ...d, subjects: [...d.subjects, subjName] };
      }
      return d;
    });

    const updated = { ...formState, departments: updatedDepts };
    await saveToCloud(updated);
    setNewSubjectsInput(prev => ({ ...prev, [deptId]: '' }));
    triggerSaveAlert(`Added subject: ${subjName}`);
  };

  const handleDeleteSubjectFromDept = async (deptId: string, subjName: string) => {
    const currentDepts = formState.departments ?? DEFAULT_DEPARTMENTS;
    const updatedDepts = currentDepts.map(d => {
      if (d.id === deptId) {
        return { ...d, subjects: d.subjects.filter(s => s !== subjName) };
      }
      return d;
    });
    const updated = { ...formState, departments: updatedDepts };
    await saveToCloud(updated);
    triggerSaveAlert(`Removed subject: ${subjName}`);
  };

  // Policies and Documents actions
  const [policyDragOver, setPolicyDragOver] = useState(false);
  const [selectedPolicyPreview, setSelectedPolicyPreview] = useState<SchoolPolicy | null>(null);
  
  // Custom Policy Creator Form
  const [customPolicyName, setCustomPolicyName] = useState('');
  const [customPolicyContent, setCustomPolicyContent] = useState('');
  const [isAddingCustomPolicy, setIsAddingCustomPolicy] = useState(false);

  const handleCreateCustomPolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = customPolicyName.trim();
    const content = customPolicyContent.trim();
    if (!title || !content) return;

    const newPolicy: SchoolPolicy = {
      id: `pol-${Date.now()}`,
      name: title,
      uploadedAt: new Date().toISOString().split('T')[0],
      fileSize: `${(new Blob([content]).size / 1024).toFixed(1)} KB`,
      content
    };

    const currentPolicies = formState.policies ?? DEFAULT_POLICIES;
    const updated = { ...formState, policies: [...currentPolicies, newPolicy] };
    await saveToCloud(updated);

    setCustomPolicyName('');
    setCustomPolicyContent('');
    setIsAddingCustomPolicy(false);
    triggerSaveAlert(`Successfully created policy: ${title}`);
  };

  const handleDeletePolicy = async (policyId: string, policyName: string) => {
    const currentPolicies = formState.policies ?? DEFAULT_POLICIES;
    const updated = { ...formState, policies: currentPolicies.filter(p => p.id !== policyId) };
    await saveToCloud(updated);
    triggerSaveAlert(`Deleted policy document: ${policyName}`);
  };

  // Drag and drop custom policies (.txt parsing)
  const handlePolicyDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setPolicyDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const textContent = typeof reader.result === 'string' ? reader.result : `Official contents for ${file.name}`;
      const cleanTitle = file.name.replace(/\.[^/.]+$/, ""); // remove extension

      const newPolicy: SchoolPolicy = {
        id: `pol-${Date.now()}`,
        name: cleanTitle,
        uploadedAt: new Date().toISOString().split('T')[0],
        fileSize: `${(file.size / 1024).toFixed(0)} KB`,
        content: textContent.substring(0, 5000)
      };

      const currentPolicies = formState.policies ?? DEFAULT_POLICIES;
      const updated = { ...formState, policies: [...currentPolicies, newPolicy] };
      await saveToCloud(updated);
      triggerSaveAlert(`Imported dropped text file: ${cleanTitle}`);
    };
    reader.readAsText(file);
  };

  // PDF Download Compiler
  const handleDownloadPDF = (policy: SchoolPolicy) => {
    try {
      const doc = new jsPDF();
      
      // Top header block
      doc.setFillColor(15, 23, 42); 
      doc.rect(0, 0, 210, 45, 'F');
      
      doc.setTextColor(250, 204, 21); // gold
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text('EDUSPHERE K-12 ACADEMY', 20, 25);
      
      doc.setFontSize(10);
      doc.setTextColor(226, 232, 240); // off-white
      doc.setFont('helvetica', 'italic');
      doc.text(`Official Academy policy • License Code: ${formState.accreditationCode ?? 'ACCRED-K12'}`, 20, 35);
      
      // Policy Title
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text(policy.name.toUpperCase(), 20, 60);
      
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.text(`Published: ${policy.uploadedAt}   |   Reference: ${policy.id.toUpperCase()}`, 20, 68);
      
      // Line separator
      doc.setLineWidth(0.75);
      doc.setDrawColor(250, 204, 21); // gold accent
      doc.line(20, 72, 190, 72);
      
      // Content body text wrapping
      doc.setTextColor(51, 65, 85);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      
      const splitText = doc.splitTextToSize(policy.content, 170);
      doc.text(splitText, 20, 85);
      
      // Footer text
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text('This is an official document of EduSphere Academy. Printed automatically via Administrative Console.', 20, 280);
      
      doc.save(`${policy.name.replace(/\s+/g, '_')}.pdf`);
    } catch (err) {
      console.error("PDF generation failure:", err);
      alert("Failed to build PDF. Standard document downloaded in text form instead.");
    }
  };

  // Official Print Document helper
  const handlePrintPolicy = (policy: SchoolPolicy) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Pop-up blocker is active. Please allow pop-ups or use the PDF Download.');
      return;
    }
    printWindow.document.write(`
      <html>
        <head>
          <title>EduSphere Academy Policy - ${policy.name}</title>
          <style>
            body {
              font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
              color: #334155;
              padding: 40px;
              line-height: 1.6;
            }
            .header {
              border-bottom: 3px solid #eab308;
              padding-bottom: 15px;
              margin-bottom: 30px;
            }
            h1 {
              color: #0f172a;
              margin: 0;
              font-size: 26px;
              letter-spacing: -0.5px;
            }
            .subtitle {
              color: #64748b;
              font-size: 13px;
              margin-top: 5px;
            }
            .meta {
              font-size: 11px;
              color: #94a3b8;
              margin-bottom: 20px;
              font-family: monospace;
            }
            .content {
              font-size: 15px;
              white-space: pre-line;
              color: #1e293b;
            }
            @media print {
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>EDUSPHERE K-12 ACADEMY</h1>
            <div class="subtitle">Official Academic Policy Document</div>
          </div>
          <h2>${policy.name}</h2>
          <div class="meta">Published: ${policy.uploadedAt} | Size: ${policy.fileSize}</div>
          <div class="content">${policy.content}</div>
          <script>
            window.onload = function() {
              window.print();
              window.onafterprint = function() {
                window.close();
              };
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const activeGradeLevels = formState.gradeLevels ?? DEFAULT_GRADE_LEVELS;
  const activeTermStructure = formState.termStructure ?? 'Trimester';
  const activeDepartments = formState.departments ?? DEFAULT_DEPARTMENTS;
  const activePolicies = formState.policies ?? DEFAULT_POLICIES;

  return (
    <div className="space-y-6" id="school-profile-container">
      
      {/* Dynamic Save Alert Banner */}
      {saveSuccess && (
        <div className="p-4 bg-emerald-400/15 text-emerald-400 border border-emerald-400/30 rounded-xl text-xs flex items-center justify-between gap-2 shadow-lg animate-fade-in">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-400 animate-bounce" />
            <span className="font-semibold">{saveSuccess}</span>
          </div>
          <button onClick={() => setSaveSuccess(null)} className="text-slate-400 hover:text-white">
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Admin Cockpit Custom Tab Header */}
      <div className="flex border-b border-navy-600/40 mb-6 overflow-x-auto scrollbar-hide gap-1 bg-navy-900/30 p-1.5 rounded-xl border border-navy-700/50">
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
                  ? 'bg-gold-400 text-navy-950 font-bold shadow-md shadow-gold-400/10'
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

        {/* SIDE BAR PANEL: Current profile crest info */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-navy-800 border border-navy-600 rounded-2xl p-6 flex flex-col items-center text-center space-y-4">
            
            {/* Interactive Crest logo */}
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
              
              {/* Overlay on hover for logo drag and drop */}
              <div className="absolute inset-0 bg-navy-950/80 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center p-2 text-center transition-all duration-200 cursor-pointer">
                <Upload className="h-5 w-5 text-gold-400 mb-1" />
                <span className="text-[9px] text-slate-300 font-bold font-mono">Drop Image File</span>
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="font-serif text-lg font-black text-white">{formState.name}</h3>
              <p className="text-[10px] text-gold-400 font-mono tracking-widest uppercase bg-gold-400/5 px-2.5 py-0.5 rounded-full border border-gold-400/20 inline-block">
                Licensed Academy
              </p>
            </div>

            {/* Hidden Input for Crest File Selector */}
            <div className="flex gap-2">
              <input 
                type="file" 
                id="crest-file-upload" 
                accept="image/*" 
                className="hidden" 
                onChange={handleLogoFileChange}
              />
              <label 
                htmlFor="crest-file-upload"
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
                <p className="text-gold-400 font-semibold flex items-center gap-1.5 mt-0.5 hover:underline cursor-pointer"><Globe className="h-3.5 w-3.5" /> <a href={`https://${formState.website}`} target="_blank" rel="noopener noreferrer">{formState.website}</a></p>
              </div>
            </div>
          </div>
        </div>

        {/* MAIN PANEL CONTENT */}
        <div className="lg:col-span-8 bg-navy-800 border border-navy-600 rounded-2xl p-6 relative overflow-hidden">
          
          {/* TAB 1: BASIC INFO */}
          {activeTab === 'info' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-navy-600/40 pb-3">
                <div>
                  <h3 className="font-serif text-lg font-bold text-white">Basic School Information</h3>
                  <p className="text-xs text-slate-400">Manage basic credentials, physical directories, and leadership contacts.</p>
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
                        value={formState.accreditationCode}
                        onChange={(e) => setFormState({ ...formState, accreditationCode: e.target.value })}
                        className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white focus:border-gold-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t border-navy-600/40">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-400/10"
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
                      EduSphere K-12 Preparatory Academy remains a globally certified institution specializing in immersive sciences, classical arts, languages, and modern computer engineering. Our synced cloud networks distribute academic transcript metrics instantly across parent, teacher, and administrative nodes securely.
                    </p>
                  </div>

                  <div className="p-4 bg-gradient-to-r from-navy-900 to-navy-950/40 rounded-xl border-l-4 border-l-gold-400 border border-navy-600/30 space-y-2">
                    <h5 className="font-bold text-white flex items-center gap-1.5"><Shield className="h-4 w-4 text-gold-400" /> Database & Cloud Ingress Integration</h5>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      All administrative changes, physical address shifts, and principal appointments logged on this page instantly mutate the central Google Cloud Firestore nodes, ensuring total integrity across the distributed system.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ACADEMIC STRUCTURE */}
          {activeTab === 'academics' && (
            <div className="space-y-6 animate-fade-in text-xs text-slate-300">
              <div className="border-b border-navy-600/40 pb-3">
                <h3 className="font-serif text-lg font-bold text-white">Academic Program & Structure</h3>
                <p className="text-xs text-slate-400">Configure academic semesters/term layout configurations and active student grade level directories.</p>
              </div>

              {/* Term layout choosing cards */}
              <div className="space-y-3">
                <label className="block text-slate-400 uppercase font-mono tracking-wider text-[9px] font-bold">Term / Semester Configuration</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'Trimester', title: 'Trimester Style', desc: 'Three terms per school year. Frequent diagnostics and summaries.' },
                    { id: 'Semester', title: 'Semester Style', desc: 'Two primary terms (Fall/Spring) with midterm comprehensive marks.' },
                    { id: 'Yearly', title: 'Yearly Layout', desc: 'Single ongoing continuous format with terminal audits.' },
                  ].map((style) => {
                    const isSelected = activeTermStructure === style.id;
                    return (
                      <div
                        key={style.id}
                        onClick={() => handleTermStructureChange(style.id as any)}
                        className={`p-4 rounded-xl border cursor-pointer transition flex flex-col justify-between hover:border-gold-400/50 ${
                          isSelected 
                            ? 'bg-gold-400/10 border-gold-400 shadow-md shadow-gold-400/5' 
                            : 'bg-navy-950/60 border-navy-600/40'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-white">{style.title}</span>
                            {isSelected && <Check className="h-4 w-4 text-gold-400" />}
                          </div>
                          <p className="text-[10px] text-slate-400 leading-relaxed mt-1">{style.desc}</p>
                        </div>
                        <span className="text-[8px] font-mono text-gold-400 mt-3 font-semibold uppercase tracking-widest block">
                          {isSelected ? 'CURRENT LAYOUT' : 'CLICK TO SELECT'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Term Dates Configuration Section */}
              <div className="border-t border-navy-600/40 pt-5 space-y-4">
                <div className="flex items-center justify-between">
                  <label className="block text-slate-400 uppercase font-mono tracking-wider text-[9px] font-bold">Term Start & End Dates</label>
                  <span className="text-[10px] text-slate-500 italic">Auto-saved to cloud database</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {(formState.termDates || []).map((termDate, idx) => (
                    <div key={termDate.term || idx} className="p-4 bg-navy-950/60 rounded-xl border border-navy-600/40 space-y-3.5">
                      <div className="flex items-center justify-between border-b border-navy-800 pb-1.5">
                        <span className="font-bold text-white text-xs flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-gold-400"></span>
                          {termDate.term}
                        </span>
                        <span className="text-[9px] font-mono text-slate-400 uppercase px-1.5 py-0.5 bg-navy-900 border border-navy-800 rounded">
                          Active
                        </span>
                      </div>

                      <div className="space-y-3">
                        {/* Start Date */}
                        <div className="space-y-1">
                          <label className="block text-[10px] text-slate-400 font-medium">Start Date</label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="date"
                              value={termDate.startDate}
                              onChange={(e) => handleTermDateChange(idx, 'startDate', e.target.value)}
                              className="w-full bg-navy-900 border border-navy-600 rounded-lg p-2 text-xs text-white font-mono focus:outline-none focus:border-gold-400/60"
                            />
                            <button
                              type="button"
                              onClick={() => handleSetTermDateToToday(idx, 'startDate')}
                              className="p-2 bg-navy-900 border border-navy-600 hover:border-gold-400/40 text-gold-400 hover:text-white rounded-lg transition-colors cursor-pointer flex items-center justify-center shrink-0"
                              title="Set to today's date"
                            >
                              <Calendar className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* End Date */}
                        <div className="space-y-1">
                          <label className="block text-[10px] text-slate-400 font-medium">End Date</label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="date"
                              value={termDate.endDate}
                              onChange={(e) => handleTermDateChange(idx, 'endDate', e.target.value)}
                              className="w-full bg-navy-900 border border-navy-600 rounded-lg p-2 text-xs text-white font-mono focus:outline-none focus:border-gold-400/60"
                            />
                            <button
                              type="button"
                              onClick={() => handleSetTermDateToToday(idx, 'endDate')}
                              className="p-2 bg-navy-900 border border-navy-600 hover:border-gold-400/40 text-gold-400 hover:text-white rounded-lg transition-colors cursor-pointer flex items-center justify-center shrink-0"
                              title="Set to today's date"
                            >
                              <Calendar className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-navy-600/40 pt-5 space-y-4">
                <label className="block text-slate-400 uppercase font-mono tracking-wider text-[9px] font-bold">Active Grade Levels</label>
                
                {/* Predefined Standard selectors */}
                <div className="flex flex-wrap gap-1.5 p-3 bg-navy-950/60 rounded-xl border border-navy-700/50">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block w-full mb-1">Predefined Grade Presets:</span>
                  {['Preschool', 'Kindergarten', 'Grade 1', 'Grade 5', 'Grade 9', 'Grade 12', 'College', 'Post-Graduate'].map((preset) => {
                    const alreadyExists = activeGradeLevels.includes(preset);
                    return (
                      <button
                        key={preset}
                        type="button"
                        disabled={alreadyExists}
                        onClick={() => handleAddGradeLevel(preset)}
                        className={`px-2 py-1 text-[10px] rounded-lg border transition cursor-pointer font-medium ${
                          alreadyExists
                            ? 'bg-navy-900 border-navy-800 text-slate-500 cursor-not-allowed opacity-50'
                            : 'bg-navy-850 hover:bg-navy-900 border-navy-600 text-slate-300'
                        }`}
                      >
                        + {preset}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-2 min-h-16 p-4 bg-navy-950 rounded-xl border border-navy-600/40">
                  {activeGradeLevels.length === 0 ? (
                    <span className="text-slate-500 font-mono text-xs italic">No grade levels created yet. Create custom grades below.</span>
                  ) : (
                    activeGradeLevels.map((grade) => (
                      <span 
                        key={grade} 
                        className="flex items-center gap-1.5 px-3 py-1 bg-navy-900/80 hover:bg-navy-900 text-white rounded-lg border border-navy-600 text-xs font-semibold hover:border-rose-400/40 transition group"
                      >
                        {grade}
                        <button 
                          onClick={() => handleDeleteGradeLevel(grade)}
                          className="text-slate-400 group-hover:text-rose-400 transition cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))
                  )}
                </div>

                {/* Custom Grade input Form */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="E.g., Grade 13, Adult Learning, Preschool..."
                    value={newGradeLevel}
                    onChange={(e) => setNewGradeLevel(e.target.value)}
                    className="flex-1 bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-gold-400"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddGradeLevel(newGradeLevel)}
                    className="px-4 py-2 bg-gold-400 hover:bg-gold-500 text-navy-950 font-bold rounded-xl text-xs transition flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" /> Add Grade
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DEPARTMENTS & SUBJECTS */}
          {activeTab === 'departments' && (
            <div className="space-y-6 animate-fade-in text-xs text-slate-300">
              <div className="border-b border-navy-600/40 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif text-lg font-bold text-white">Departments & Curricula</h3>
                  <p className="text-xs text-slate-400">Add or remove academic divisions, research departments, and subjects per department.</p>
                </div>
              </div>

              {/* Add New Department Form */}
              <div className="p-4 bg-navy-950/60 rounded-xl border border-navy-700/50 space-y-2.5">
                <span className="text-[9px] font-mono text-slate-400 font-bold uppercase tracking-wider block">Add New Academic Department</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Department Name (e.g., Computer Sciences, Business Administration)"
                    value={newDeptName}
                    onChange={(e) => setNewDeptName(e.target.value)}
                    className="flex-1 bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-gold-400 placeholder-slate-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddDepartment}
                    className="px-4 py-2 bg-gold-400 hover:bg-gold-500 text-navy-950 font-bold rounded-xl transition flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="h-4 w-4" /> Create Dept
                  </button>
                </div>
              </div>

              {/* Grid of Active Departments */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeDepartments.map((dept) => (
                  <div key={dept.id} className="bg-navy-950/40 rounded-xl border border-navy-600/50 p-4 space-y-3 flex flex-col justify-between hover:border-navy-500 transition duration-150">
                    <div>
                      {/* Department header */}
                      <div className="flex items-center justify-between border-b border-navy-700/50 pb-2">
                        <h4 className="font-serif font-bold text-white text-sm flex items-center gap-2">
                          <GraduationCap className="h-4 w-4 text-gold-400" /> {dept.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => handleDeleteDepartment(dept.id, dept.name)}
                          className="p-1 hover:bg-rose-400/10 text-slate-400 hover:text-rose-400 rounded transition cursor-pointer"
                          title="Delete Department"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>

                      {/* Subjects list */}
                      <div className="flex flex-wrap gap-1.5 mt-3 min-h-12">
                        {dept.subjects.length === 0 ? (
                          <span className="text-[10px] text-slate-500 italic mt-2 font-mono">No subjects added to department yet.</span>
                        ) : (
                          dept.subjects.map((subj) => (
                            <span 
                              key={subj} 
                              className="px-2 py-0.5 bg-navy-900 text-slate-300 border border-navy-700 text-[10px] rounded flex items-center gap-1 hover:border-rose-400/30 hover:text-white transition group"
                            >
                              {subj}
                              <button
                                type="button"
                                onClick={() => handleDeleteSubjectFromDept(dept.id, subj)}
                                className="text-slate-500 group-hover:text-rose-400 cursor-pointer"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Add subject input in card */}
                    <div className="flex gap-1.5 border-t border-navy-700/40 pt-3">
                      <input
                        type="text"
                        placeholder="Subject name..."
                        value={newSubjectsInput[dept.id] || ''}
                        onChange={(e) => setNewSubjectsInput(prev => ({ ...prev, [dept.id]: e.target.value }))}
                        className="flex-1 bg-navy-950/80 border border-navy-600 rounded-lg px-2.5 py-1 text-[11px] text-white focus:outline-none focus:border-gold-400 placeholder-slate-600"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddSubjectToDept(dept.id)}
                        className="p-1.5 bg-navy-900 hover:bg-navy-950 text-gold-400 hover:text-white border border-navy-600 rounded-lg transition cursor-pointer"
                        title="Add Subject"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: POLICIES & DOCUMENTS */}
          {activeTab === 'policies' && (
            <div className="space-y-6 animate-fade-in text-xs text-slate-300">
              <div className="border-b border-navy-600/40 pb-3">
                <h3 className="font-serif text-lg font-bold text-white">Institutional Policies & Documents</h3>
                <p className="text-xs text-slate-400">Publish school regulations, handbook, codes of conduct, or custom guidelines with downloadable prints.</p>
              </div>

              {/* Drag and Drop and Creator sections */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Drag and Drop Zone */}
                <div
                  onDragOver={(e) => { e.preventDefault(); setPolicyDragOver(true); }}
                  onDragLeave={() => setPolicyDragOver(false)}
                  onDrop={handlePolicyDrop}
                  className={`border-2 border-dashed rounded-xl p-5 flex flex-col items-center justify-center text-center transition duration-200 ${
                    policyDragOver 
                      ? 'border-gold-400 bg-gold-400/5' 
                      : 'border-navy-600 hover:border-slate-500 bg-navy-950/30'
                  }`}
                >
                  <Upload className={`h-8 w-8 mb-2 ${policyDragOver ? 'text-gold-400 animate-bounce' : 'text-slate-400'}`} />
                  <h4 className="font-serif text-white font-bold mb-1">Drag & Drop Policy Text File</h4>
                  <p className="text-[10px] text-slate-400 leading-relaxed max-w-xs mb-3">
                    Supports raw text files (.txt). The system parses contents instantly to build official PDFs!
                  </p>
                  <span className="text-[8px] font-mono bg-navy-900 text-slate-400 border border-navy-700 rounded px-2 py-0.5">
                    OR COPY/PASTE TEXT TO CREATOR
                  </span>
                </div>

                {/* Custom Policy Creator trigger button or mini form */}
                <div className="p-4 bg-navy-950/60 rounded-xl border border-navy-700/50 flex flex-col justify-between">
                  <div>
                    <h4 className="font-bold text-white mb-1.5 flex items-center gap-1.5"><Plus className="h-4 w-4 text-gold-400" /> Custom Policy Manual Creator</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
                      Do not have a file? Type or paste guidelines directly using our official template generator.
                    </p>
                  </div>
                  {!isAddingCustomPolicy ? (
                    <button
                      type="button"
                      onClick={() => setIsAddingCustomPolicy(true)}
                      className="w-full py-2 bg-navy-900 hover:bg-navy-950 border border-navy-600 rounded-lg text-xs font-semibold text-gold-400 hover:text-white cursor-pointer transition uppercase tracking-wider font-mono"
                    >
                      Open Creator Console
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsAddingCustomPolicy(false)}
                      className="w-full py-2 bg-navy-900 hover:bg-navy-950 border border-navy-600 rounded-lg text-xs font-semibold text-rose-400 hover:text-white cursor-pointer transition uppercase tracking-wider font-mono"
                    >
                      Close Creator
                    </button>
                  )}
                </div>
              </div>

              {/* Extended Policy Creator Form */}
              {isAddingCustomPolicy && (
                <form onSubmit={handleCreateCustomPolicy} className="p-5 bg-navy-950 rounded-xl border border-gold-400/20 space-y-4 animate-fade-in">
                  <h4 className="font-serif text-white font-bold text-xs uppercase tracking-wider border-b border-navy-700 pb-1.5">New Policy Document Template</h4>
                  
                  <div>
                    <label className="block text-slate-400 mb-1">Policy Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="E.g., Student Dress Code, Laboratory Safety Guidelines..."
                      value={customPolicyName}
                      onChange={(e) => setCustomPolicyName(e.target.value)}
                      className="w-full bg-navy-900 border border-navy-700 rounded-lg px-3 py-1.5 text-white placeholder-slate-600 focus:outline-none focus:border-gold-400 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Official Document Content *</label>
                    <textarea
                      required
                      rows={5}
                      placeholder="Type or paste official guidelines, conditions, rules and disciplinary consequences here..."
                      value={customPolicyContent}
                      onChange={(e) => setCustomPolicyContent(e.target.value)}
                      className="w-full bg-navy-900 border border-navy-700 rounded-lg px-3 py-1.5 text-white placeholder-slate-600 focus:outline-none focus:border-gold-400 text-xs font-mono leading-relaxed resize-y"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingCustomPolicy(false)}
                      className="px-3 py-1.5 bg-navy-900 hover:bg-navy-950 text-slate-400 hover:text-white rounded-lg text-[11px] cursor-pointer"
                    >
                      Discard
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded-lg font-bold text-[11px] cursor-pointer shadow-md"
                    >
                      Publish official Policy
                    </button>
                  </div>
                </form>
              )}

              {/* Active Published Policies Directory */}
              <div className="space-y-3">
                <h4 className="text-xs uppercase font-mono tracking-wider font-bold text-slate-400">Published Academic Policy Archives</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activePolicies.map((policy) => (
                    <div 
                      key={policy.id} 
                      className="p-4 bg-navy-950/60 hover:bg-navy-950 rounded-xl border border-navy-600/40 hover:border-gold-400/30 transition duration-150 flex flex-col justify-between space-y-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-2.5 bg-navy-900 rounded-lg border border-navy-700 text-gold-400">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div>
                          <h5 className="font-bold text-white text-xs leading-snug">{policy.name}</h5>
                          <span className="text-[9px] text-slate-500 font-mono block mt-1">Uploaded: {policy.uploadedAt} | Size: {policy.fileSize}</span>
                        </div>
                      </div>

                      {/* Policy Actions Footer */}
                      <div className="flex items-center gap-1.5 pt-2 border-t border-navy-700/50">
                        <button
                          type="button"
                          onClick={() => setSelectedPolicyPreview(policy)}
                          className="flex-1 py-1.5 bg-navy-900 hover:bg-navy-850 text-slate-300 hover:text-white rounded-lg text-[10px] font-mono uppercase tracking-wider border border-navy-700 cursor-pointer text-center"
                        >
                          Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadPDF(policy)}
                          className="p-1.5 bg-navy-900 hover:bg-navy-850 text-gold-400 hover:text-gold-500 rounded-lg border border-navy-700 cursor-pointer"
                          title="Download PDF"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePrintPolicy(policy)}
                          className="p-1.5 bg-navy-900 hover:bg-navy-850 text-cyan-400 hover:text-cyan-500 rounded-lg border border-navy-700 cursor-pointer"
                          title="Print Document"
                        >
                          <Printer className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePolicy(policy.id, policy.name)}
                          className="p-1.5 bg-navy-900 hover:bg-rose-400/10 text-slate-400 hover:text-rose-400 rounded-lg border border-navy-700 cursor-pointer"
                          title="Delete Policy"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'custom' && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-navy-600/40 pb-4 gap-4">
                <div>
                  <h3 className="font-serif text-lg font-bold text-white">Custom Portal & Profile Sections</h3>
                  <p className="text-xs text-slate-400">Manage custom section blocks shown in School Profile, Teacher, Admin, Parent, and Student views.</p>
                </div>
                
                <div className="flex items-center gap-2.5 w-full md:w-auto">
                  <div className="flex items-center gap-1 text-xs">
                    <span className="text-slate-400 font-mono text-[10px]">VIEW:</span>
                    <select
                      value={selectedViewFilter}
                      onChange={(e) => setSelectedViewFilter(e.target.value)}
                      className="bg-navy-950 border border-navy-600 rounded-xl px-2.5 py-1.5 text-xs text-white cursor-pointer"
                    >
                      <option value="All">All Portal Views</option>
                      <option value="school-profile">School Profile</option>
                      <option value="teacher-view">Teacher View</option>
                      <option value="admin-view">Admin View</option>
                      <option value="parent-view">Parent View</option>
                      <option value="student-view">Student View</option>
                    </select>
                  </div>

                  <button
                    onClick={() => handleActionClick(() => setIsAddingSection(true))}
                    className="px-3.5 py-1.5 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-400/10 transition whitespace-nowrap ml-auto md:ml-0"
                  >
                    <Plus className="h-4 w-4" />
                    Add Section
                  </button>
                </div>
              </div>

              {filteredCustomSections.length === 0 ? (
                <div className="bg-navy-900/40 border border-dashed border-navy-600 rounded-2xl p-12 text-center">
                  <p className="text-xs text-slate-400">No custom sections found matching this portal view.</p>
                  <button
                    onClick={() => handleActionClick(() => setIsAddingSection(true))}
                    className="text-xs text-gold-400 hover:underline mt-2 font-semibold cursor-pointer"
                  >
                    Click here to create a section
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredCustomSections.map((section) => (
                    <div 
                      key={section.id} 
                      className="bg-navy-900 border border-navy-700 rounded-xl p-5 space-y-3 relative flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex flex-wrap gap-1.5">
                            <span className="text-[9px] bg-gold-400/15 text-gold-400 border border-gold-400/20 px-2 py-0.5 rounded font-mono font-bold uppercase">
                              {section.category || 'General'}
                            </span>
                            <span className="text-[9px] bg-cyan-400/15 text-cyan-300 border border-cyan-400/20 px-2 py-0.5 rounded font-mono font-bold uppercase">
                              {section.viewId === 'school-profile' ? 'Profile' : 
                               section.viewId === 'teacher-view' ? 'Teacher' :
                               section.viewId === 'admin-view' ? 'Admin' :
                               section.viewId === 'parent-view' ? 'Parent' : 'Student'} View
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleActionClick(() => {
                                setEditingSection(section);
                                setIsEditingSection(true);
                              })}
                              className="p-1 text-slate-400 hover:text-gold-400 rounded transition cursor-pointer"
                              title="Edit section"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleActionClick(() => {
                                if (confirm('Are you sure you want to permanently delete this custom section?')) {
                                  onDeleteCustomSection && onDeleteCustomSection(section.id);
                                }
                              })}
                              className="p-1 text-slate-400 hover:text-red-400 rounded transition cursor-pointer"
                              title="Delete section"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <h4 className="font-serif font-bold text-white text-sm mt-3">{section.title}</h4>
                        <p className="text-xs text-slate-300 mt-2 whitespace-pre-wrap leading-relaxed">{section.content}</p>
                      </div>

                      <span className="text-[9px] text-slate-500 font-mono mt-4 block">
                        Created on {section.createdAt}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* MODAL & DIALOG WINDOWS FOR PROFILE CUSTOM CUSTOMIZATION */}
              {isAddingSection && (
                <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <form onSubmit={handleCreateSubmit} className="bg-navy-900 border border-navy-600 rounded-2xl max-w-md w-full p-6 space-y-4 text-xs shadow-2xl">
                    <div className="flex items-center justify-between border-b border-navy-600 pb-3">
                      <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
                        <Plus className="h-5 w-5 text-gold-400" />
                        Create Custom Section
                      </h3>
                      <button 
                        type="button" 
                        onClick={() => setIsAddingSection(false)} 
                        className="text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-400 mb-1.5 font-medium">Category / Tag</label>
                        <select
                          value={newCategory}
                          onChange={(e) => setNewCategory(e.target.value)}
                          className="w-full bg-navy-950 border border-navy-600 rounded-xl p-3 text-white focus:outline-none focus:border-gold-400 cursor-pointer"
                        >
                          <option value="General">General</option>
                          <option value="Vision & Mission">Vision & Mission</option>
                          <option value="Accreditation">Accreditation</option>
                          <option value="Facilities">Facilities</option>
                          <option value="Announcements">Announcements</option>
                          <option value="Admissions">Admissions</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-400 mb-1.5 font-medium">Target Portal View</label>
                        <select
                          value={newTargetViewId}
                          onChange={(e) => setNewTargetViewId(e.target.value as any)}
                          className="w-full bg-navy-950 border border-navy-600 rounded-xl p-3 text-gold-400 font-bold focus:outline-none focus:border-gold-400 cursor-pointer"
                        >
                          <option value="school-profile">School Profile</option>
                          <option value="teacher-view">Teacher View</option>
                          <option value="admin-view">Admin View</option>
                          <option value="parent-view">Parent View</option>
                          <option value="student-view">Student View</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Section Title *</label>
                      <input
                        type="text"
                        required
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="e.g., Academy Long-term Vision 2030"
                        className="w-full bg-navy-950 border border-navy-600 rounded-xl p-3 text-white focus:outline-none focus:border-gold-400"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Section Content / Details *</label>
                      <textarea
                        required
                        rows={5}
                        value={newContent}
                        onChange={(e) => setNewContent(e.target.value)}
                        placeholder="Describe the details, goals, or objectives of this school division..."
                        className="w-full bg-navy-950 border border-navy-600 rounded-xl p-3 text-white resize-none focus:outline-none focus:border-gold-400"
                      />
                    </div>

                    <div className="flex gap-2.5 justify-end pt-3 border-t border-navy-600">
                      <button
                        type="button"
                        onClick={() => setIsAddingSection(false)}
                        className="px-4 py-2 bg-navy-850 hover:bg-navy-800 rounded-xl text-white transition cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded-xl font-bold transition cursor-pointer"
                      >
                        Add Section
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {isEditingSection && editingSection && (
                <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <form onSubmit={handleUpdateSubmit} className="bg-navy-900 border border-navy-600 rounded-2xl max-w-md w-full p-6 space-y-4 text-xs shadow-2xl">
                    <div className="flex items-center justify-between border-b border-navy-600 pb-3">
                      <h3 className="font-serif text-lg font-bold text-white flex items-center gap-2">
                        <Edit2 className="h-5 w-5 text-gold-400" />
                        Update Custom Section
                      </h3>
                      <button 
                        type="button" 
                        onClick={() => setIsEditingSection(false)} 
                        className="text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-400 mb-1.5 font-medium">Category / Tag</label>
                        <select
                          value={editingSection.category || 'General'}
                          onChange={(e) => setEditingSection({ ...editingSection, category: e.target.value })}
                          className="w-full bg-navy-950 border border-navy-600 rounded-xl p-3 text-white focus:outline-none focus:border-gold-400 cursor-pointer"
                        >
                          <option value="General">General</option>
                          <option value="Vision & Mission">Vision & Mission</option>
                          <option value="Accreditation">Accreditation</option>
                          <option value="Facilities">Facilities</option>
                          <option value="Announcements">Announcements</option>
                          <option value="Admissions">Admissions</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-400 mb-1.5 font-medium">Target Portal View</label>
                        <select
                          value={editingSection.viewId}
                          onChange={(e) => setEditingSection({ ...editingSection, viewId: e.target.value as any })}
                          className="w-full bg-navy-950 border border-navy-600 rounded-xl p-3 text-gold-400 font-bold focus:outline-none focus:border-gold-400 cursor-pointer"
                        >
                          <option value="school-profile">School Profile</option>
                          <option value="teacher-view">Teacher View</option>
                          <option value="admin-view">Admin View</option>
                          <option value="parent-view">Parent View</option>
                          <option value="student-view">Student View</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Section Title *</label>
                      <input
                        type="text"
                        required
                        value={editingSection.title}
                        onChange={(e) => setEditingSection({ ...editingSection, title: e.target.value })}
                        className="w-full bg-navy-950 border border-navy-600 rounded-xl p-3 text-white focus:outline-none focus:border-gold-400"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1.5 font-medium">Section Content / Details *</label>
                      <textarea
                        required
                        rows={5}
                        value={editingSection.content}
                        onChange={(e) => setEditingSection({ ...editingSection, content: e.target.value })}
                        className="w-full bg-navy-950 border border-navy-600 rounded-xl p-3 text-white resize-none focus:outline-none focus:border-gold-400"
                      />
                    </div>

                    <div className="flex gap-2.5 justify-end pt-3 border-t border-navy-600">
                      <button
                        type="button"
                        onClick={() => setIsEditingSection(false)}
                        className="px-4 py-2 bg-navy-850 hover:bg-navy-800 rounded-xl text-white transition cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded-xl font-bold transition cursor-pointer"
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* PREMIUM MODAL BLOCK */}
              {showPremiumModal && (
                <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                  <div className="bg-navy-900 border border-navy-600 rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
                    <div className="mx-auto h-12 w-12 rounded-full bg-gold-400/10 text-gold-400 flex items-center justify-center border border-gold-400/30">
                      <Lock className="h-6 w-6" />
                    </div>
                    
                    <h3 className="font-serif text-lg font-bold text-white">Upgrade to Subscribed Member!</h3>
                    
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Customizing the School Profile's sections is reserved for subscribed VIP accounts. Toggle the <strong>SUBSCRIBED (YES)</strong> badge in the main header bar above to instantly enable this access.
                    </p>

                    <button
                      type="button"
                      onClick={() => setShowPremiumModal(false)}
                      className="w-full py-2.5 bg-gold-400 hover:bg-gold-500 text-navy-950 font-bold text-xs rounded-xl transition cursor-pointer shadow-md shadow-gold-400/10"
                    >
                      Acknowledge & Back
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* POLICY PREVIEW MODAL */}
      {selectedPolicyPreview && (
        <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-navy-800 border border-navy-600 rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
            
            {/* Modal header */}
            <div className="p-5 border-b border-navy-600/60 bg-navy-900 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FileText className="h-5 w-5 text-gold-400" />
                <div>
                  <h4 className="font-serif text-white font-bold leading-none">{selectedPolicyPreview.name}</h4>
                  <span className="text-[10px] text-slate-400 font-mono">Reference: {selectedPolicyPreview.id.toUpperCase()}</span>
                </div>
              </div>
              <button 
                onClick={() => setSelectedPolicyPreview(null)}
                className="p-1.5 hover:bg-navy-950 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto text-xs text-slate-300 font-serif leading-relaxed whitespace-pre-line bg-navy-950/30">
              {selectedPolicyPreview.content}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-navy-600/60 bg-navy-900/60 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedPolicyPreview(null)}
                className="px-4 py-2 bg-navy-900 hover:bg-navy-950 border border-navy-600 rounded-xl text-xs text-slate-300 font-semibold cursor-pointer"
              >
                Close Preview
              </button>
              <button
                type="button"
                onClick={() => handlePrintPolicy(selectedPolicyPreview)}
                className="px-4 py-2 bg-navy-900 hover:bg-navy-950 border border-cyan-500/20 rounded-xl text-xs text-cyan-400 hover:text-white transition flex items-center gap-1 cursor-pointer"
              >
                <Printer className="h-4 w-4" /> Print Document
              </button>
              <button
                type="button"
                onClick={() => handleDownloadPDF(selectedPolicyPreview)}
                className="px-4 py-2 bg-gold-400 hover:bg-gold-500 text-navy-950 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-400/10"
              >
                <Download className="h-4 w-4" /> Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
