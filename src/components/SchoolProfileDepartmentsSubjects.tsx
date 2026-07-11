import React, { useState, useEffect } from 'react';
import { 
  Plus, Trash2, Edit2, Check, X, Download, Printer, AlertCircle, BookOpen, Layers, GripVertical 
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { Department, Subject, GradeLevel, Term } from './school-profile/types';

interface SchoolProfileDepartmentsSubjectsProps {
  initialDepartments?: Department[];
  initialSubjects?: Subject[];
  gradeLevels?: GradeLevel[];
  terms?: Term[];
  onSave: (departments: Department[], subjects: Subject[]) => Promise<void>;
}

const DEFAULT_DEPARTMENTS: Department[] = [
  { id: 'dept-sci', name: 'Science', description: 'Natural and Physical Sciences division' },
  { id: 'dept-math', name: 'Mathematics', description: 'Arithmetic, Calculus, and Statistical sciences' },
  { id: 'dept-arts', name: 'Arts & Music', description: 'Visual arts, performance, and musical theory' },
  { id: 'dept-lang', name: 'Languages', description: 'Literature, composition, and foreign languages' }
];

const DEFAULT_SUBJECTS: Subject[] = [
  { id: 'sub-bio', name: 'Biology', code: 'SCI101', departmentId: 'dept-sci', gradeLevels: ['Grade 9', 'Grade 10'], terms: ['Term 1', 'Term 2', 'Term 3'] },
  { id: 'sub-chem', name: 'Chemistry', code: 'SCI102', departmentId: 'dept-sci', gradeLevels: ['Grade 11', 'Grade 12'], terms: ['Term 1', 'Term 2'] },
  { id: 'sub-alg', name: 'Algebra I', code: 'MTH101', departmentId: 'dept-math', gradeLevels: ['Grade 9'], terms: ['Term 1', 'Term 2', 'Term 3'] },
  { id: 'sub-calc', name: 'Calculus AB', code: 'MTH202', departmentId: 'dept-math', gradeLevels: ['Grade 12'], terms: ['Term 1', 'Term 2'] },
  { id: 'sub-art', name: 'Studio Art', code: 'ART101', departmentId: 'dept-arts', gradeLevels: ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'], terms: ['Term 1'] },
  { id: 'sub-eng', name: 'English Literature', code: 'ENG101', departmentId: 'dept-lang', gradeLevels: ['Grade 9', 'Grade 10'], terms: ['Term 1', 'Term 2', 'Term 3'] }
];

export default function SchoolProfileDepartmentsSubjects({
  initialDepartments,
  initialSubjects,
  gradeLevels = [],
  terms = [],
  onSave
}: SchoolProfileDepartmentsSubjectsProps) {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  // Editing state for Department
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
  const [editingDeptName, setEditingDeptName] = useState('');
  const [editingDeptDesc, setEditingDeptDesc] = useState('');

  // Editing state for Subject
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [editSubName, setEditSubName] = useState('');
  const [editSubCode, setEditSubCode] = useState('');
  const [editSubDept, setEditSubDept] = useState('');
  const [editSubGrades, setEditSubGrades] = useState<string[]>([]);
  const [editSubTerms, setEditSubTerms] = useState<string[]>([]);

  // New department state
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptDesc, setNewDeptDesc] = useState('');

  // New subject state
  const [newSubName, setNewSubName] = useState('');
  const [newSubCode, setNewSubCode] = useState('');
  const [newSubDept, setNewSubDept] = useState('');
  const [newSubGrades, setNewSubGrades] = useState<string[]>([]);
  const [newSubTerms, setNewSubTerms] = useState<string[]>([]);

  // Feedback states
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Curriculum view settings
  const [selectedGradeFilter, setSelectedGradeFilter] = useState<string>('All');
  const [selectedTermFilter, setSelectedTermFilter] = useState<string>('All');

  // Drag over states
  const [draggedSubjectId, setDraggedSubjectId] = useState<string | null>(null);
  const [dragOverDeptId, setDragOverDeptId] = useState<string | null>(null);

  // Default grades and terms if empty
  const activeGrades = gradeLevels.length > 0 
    ? gradeLevels.map(g => g.name) 
    : ['Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];
    
  const activeTerms = terms.length > 0 
    ? terms.map(t => t.name) 
    : ['Term 1', 'Term 2', 'Term 3'];

  useEffect(() => {
    if (initialDepartments && initialDepartments.length > 0) {
      setDepartments(initialDepartments);
    } else {
      setDepartments(DEFAULT_DEPARTMENTS);
    }

    if (initialSubjects && initialSubjects.length > 0) {
      setSubjects(initialSubjects);
    } else {
      setSubjects(DEFAULT_SUBJECTS);
    }
  }, [initialDepartments, initialSubjects]);

  const showSuccessMsg = (msg: string) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(null), 4000);
  };

  // 1. DEPARTMENT CRUD
  const handleCreateDepartment = () => {
    const name = newDeptName.trim();
    if (!name) {
      setError('Department name cannot be empty.');
      return;
    }

    if (departments.some(d => d.name.toLowerCase() === name.toLowerCase())) {
      setError(`A department with the name "${name}" already exists.`);
      return;
    }

    const newDept: Department = {
      id: `dept-${Date.now()}`,
      name,
      description: newDeptDesc.trim() || undefined
    };

    setDepartments([...departments, newDept]);
    setNewDeptName('');
    setNewDeptDesc('');
    setError(null);
    showSuccessMsg(`Department "${name}" created successfully.`);
  };

  const handleStartEditDept = (dept: Department) => {
    setEditingDeptId(dept.id);
    setEditingDeptName(dept.name);
    setEditingDeptDesc(dept.description || '');
  };

  const handleSaveEditDept = () => {
    const name = editingDeptName.trim();
    if (!name) {
      setError('Department name cannot be empty.');
      return;
    }

    if (departments.some(d => d.id !== editingDeptId && d.name.toLowerCase() === name.toLowerCase())) {
      setError(`Another department with the name "${name}" already exists.`);
      return;
    }

    setDepartments(departments.map(d => {
      if (d.id === editingDeptId) {
        return { ...d, name, description: editingDeptDesc.trim() || undefined };
      }
      return d;
    }));

    setEditingDeptId(null);
    setError(null);
    showSuccessMsg('Department updated.');
  };

  const handleDeleteDept = (deptId: string) => {
    // Check if any subject is assigned
    const assignedCount = subjects.filter(s => s.departmentId === deptId).length;
    if (assignedCount > 0) {
      setError(`Cannot delete department. There are ${assignedCount} subjects assigned to it. Reassign or delete them first.`);
      return;
    }

    const target = departments.find(d => d.id === deptId);
    setDepartments(departments.filter(d => d.id !== deptId));
    setError(null);
    showSuccessMsg(`Department "${target?.name}" deleted.`);
  };

  // 2. SUBJECT CRUD & VALIDATION
  const handleCreateSubject = () => {
    const name = newSubName.trim();
    const code = newSubCode.trim().toUpperCase();

    if (!name) {
      setError('Subject name cannot be empty.');
      return;
    }

    if (!newSubDept) {
      setError('A subject must be assigned to a department.');
      return;
    }

    // Validation rules: prevent duplicate subjects (same name or same code)
    if (subjects.some(s => s.name.toLowerCase() === name.toLowerCase())) {
      setError(`A subject with the name "${name}" already exists.`);
      return;
    }

    if (code && subjects.some(s => s.code.toUpperCase() === code)) {
      setError(`A subject with code "${code}" already exists.`);
      return;
    }

    const newSub: Subject = {
      id: `sub-${Date.now()}`,
      name,
      code: code || `SUB${Math.floor(100 + Math.random() * 900)}`,
      departmentId: newSubDept,
      gradeLevels: newSubGrades.length > 0 ? newSubGrades : [activeGrades[0]],
      terms: newSubTerms.length > 0 ? newSubTerms : [activeTerms[0]]
    };

    setSubjects([...subjects, newSub]);
    setNewSubName('');
    setNewSubCode('');
    setNewSubGrades([]);
    setNewSubTerms([]);
    setError(null);
    showSuccessMsg(`Subject "${name}" added.`);
  };

  const handleStartEditSubject = (sub: Subject) => {
    setEditingSubjectId(sub.id);
    setEditSubName(sub.name);
    setEditSubCode(sub.code);
    setEditSubDept(sub.departmentId);
    setEditSubGrades(sub.gradeLevels);
    setEditSubTerms(sub.terms);
  };

  const handleSaveEditSubject = () => {
    const name = editSubName.trim();
    const code = editSubCode.trim().toUpperCase();

    if (!name) {
      setError('Subject name cannot be empty.');
      return;
    }

    if (!editSubDept) {
      setError('A subject must be assigned to a department.');
      return;
    }

    // Check duplicates
    if (subjects.some(s => s.id !== editingSubjectId && s.name.toLowerCase() === name.toLowerCase())) {
      setError(`Another subject with the name "${name}" already exists.`);
      return;
    }

    if (code && subjects.some(s => s.id !== editingSubjectId && s.code.toUpperCase() === code)) {
      setError(`Another subject with code "${code}" already exists.`);
      return;
    }

    setSubjects(subjects.map(s => {
      if (s.id === editingSubjectId) {
        return {
          ...s,
          name,
          code,
          departmentId: editSubDept,
          gradeLevels: editSubGrades,
          terms: editSubTerms
        };
      }
      return s;
    }));

    setEditingSubjectId(null);
    setError(null);
    showSuccessMsg('Subject details updated.');
  };

  const handleDeleteSubject = (id: string) => {
    const deleted = subjects.find(s => s.id === id);
    setSubjects(subjects.filter(s => s.id !== id));
    showSuccessMsg(`Subject "${deleted?.name}" deleted.`);
  };

  // Toggle helpers for multi-selects
  const handleToggleGrade = (grade: string, isEdit: boolean) => {
    const targetList = isEdit ? editSubGrades : newSubGrades;
    const setList = isEdit ? setEditSubGrades : setNewSubGrades;

    if (targetList.includes(grade)) {
      setList(targetList.filter(g => g !== grade));
    } else {
      setList([...targetList, grade]);
    }
  };

  const handleToggleTerm = (term: string, isEdit: boolean) => {
    const targetList = isEdit ? editSubTerms : newSubTerms;
    const setList = isEdit ? setEditSubTerms : setNewSubTerms;

    if (targetList.includes(term)) {
      setList(targetList.filter(t => t !== term));
    } else {
      setList([...targetList, term]);
    }
  };

  // HTML5 Drag and Drop Handlers for reassignment
  const handleDragStart = (e: React.DragEvent, subjectId: string) => {
    setDraggedSubjectId(subjectId);
    e.dataTransfer.setData('text/plain', subjectId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, deptId: string) => {
    e.preventDefault();
    setDragOverDeptId(deptId);
  };

  const handleDragLeave = () => {
    setDragOverDeptId(null);
  };

  const handleDrop = (e: React.DragEvent, targetDeptId: string) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || draggedSubjectId;
    if (id) {
      setSubjects(subjects.map(s => {
        if (s.id === id) {
          return { ...s, departmentId: targetDeptId };
        }
        return s;
      }));
      const subName = subjects.find(s => s.id === id)?.name;
      const deptName = departments.find(d => d.id === targetDeptId)?.name;
      showSuccessMsg(`Reassigned subject "${subName}" to department "${deptName}".`);
    }
    setDraggedSubjectId(null);
    setDragOverDeptId(null);
  };

  // Save changes to cloud parent
  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      await onSave(departments, subjects);
      showSuccessMsg('Departments and subjects mapping updated in centralized repository.');
    } catch (err: any) {
      setError(err.message || 'Failed to sync with central database.');
    } finally {
      setIsSaving(false);
    }
  };

  // Curriculum group rendering
  const getMappedSubjects = () => {
    return subjects.filter(sub => {
      const matchGrade = selectedGradeFilter === 'All' || sub.gradeLevels.includes(selectedGradeFilter);
      const matchTerm = selectedTermFilter === 'All' || sub.terms.includes(selectedTermFilter);
      return matchGrade && matchTerm;
    });
  };

  // PDF Export
  const handleExportPDF = () => {
    try {
      const doc = new jsPDF();
      doc.setFillColor(11, 31, 59); // deep blue
      doc.rect(0, 0, 210, 40, 'F');

      doc.setTextColor(244, 180, 26); // gold
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.text('CURRICULUM MAPPING REPORT', 20, 25);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(9);
      doc.text(`Active Departments: ${departments.length}  |  Enrolled Subjects: ${subjects.length}`, 20, 33);

      let yOffset = 55;
      doc.setTextColor(11, 31, 59);
      doc.setFontSize(13);
      doc.text('Academic Department Divisions', 20, yOffset);
      yOffset += 8;

      departments.forEach(dept => {
        if (yOffset > 260) { doc.addPage(); yOffset = 25; }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(11, 31, 59);
        doc.text(`${dept.name}`, 25, yOffset);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(`(${dept.description || 'No description'})`, 65, yOffset);

        // list subjects
        const deptSubs = subjects.filter(s => s.departmentId === dept.id).map(s => `${s.name} [${s.code}]`);
        yOffset += 5;
        doc.setFontSize(9);
        doc.setTextColor(51, 65, 85);
        if (deptSubs.length === 0) {
          doc.text('No subjects assigned', 30, yOffset);
          yOffset += 7;
        } else {
          doc.text(`Subjects: ${deptSubs.join(', ')}`, 30, yOffset, { maxWidth: 160 });
          const lineCount = doc.splitTextToSize(`Subjects: ${deptSubs.join(', ')}`, 160).length;
          yOffset += 5 + (lineCount * 4);
        }
      });

      doc.save('Curriculum_Mapping.pdf');
    } catch (err) {
      console.error(err);
      alert('Failed to generate PDF report.');
    }
  };

  const handlePrintLayout = () => {
    const win = window.open('', '_blank');
    if (!win) return;

    win.document.write(`
      <html>
        <head>
          <title>EduSphere Curriculum & Subjects Directory</title>
          <style>
            body { font-family: sans-serif; padding: 30px; color: #1e293b; }
            h1 { color: #0B1F3B; border-bottom: 2px solid #F4B41A; padding-bottom: 8px; }
            h3 { color: #0B1F3B; margin-top: 25px; }
            ul { line-height: 1.6; }
            .dept-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 15px; }
          </style>
        </head>
        <body>
          <h1>Official Curricula & Departmental Registry</h1>
          ${departments.map(d => {
            const subs = subjects.filter(s => s.departmentId === d.id);
            return `
              <div class="dept-card">
                <h3>${d.name} Department</h3>
                <p><em>${d.description || 'General studies'}</em></p>
                <p><strong>Enrolled Subjects:</strong></p>
                <ul>
                  ${subs.map(s => `
                    <li><strong>${s.name}</strong> (${s.code}) - Grades: ${s.gradeLevels.join(', ')} | Terms: ${s.terms.join(', ')}</li>
                  `).join('')}
                </ul>
              </div>
            `;
          }).join('')}
          <script>
            window.onload = function() { window.print(); };
          </script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="space-y-6" id="departments-subjects-container">
      {/* Alert panels */}
      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs">
          <span className="font-semibold flex items-center gap-1.5">
            <Check className="h-4 w-4 text-emerald-600" /> {success}
          </span>
        </div>
      )}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs flex items-center justify-between">
          <span className="font-semibold flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4 text-red-600" /> {error}
          </span>
          <button onClick={() => setError(null)} className="text-red-500 font-bold">Dismiss</button>
        </div>
      )}

      {/* Main Single-Panel grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

        {/* LEFT COLUMN: DEPARTMENTS (Table Layout with Deep Blue Header) */}
        <div className="xl:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
            <div className="bg-[#0B1F3B] p-4 text-white">
              <h3 className="text-sm font-bold uppercase tracking-wide">Departments Manager</h3>
              <p className="text-[10px] text-slate-300">Formulate and structure schools research & study divisions</p>
            </div>

            <div className="p-5 space-y-4">
              {/* Add Department Form */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Add Department</span>
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="e.g. Information Technology"
                    value={newDeptName}
                    onChange={(e) => setNewDeptName(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#0B1F3B]"
                  />
                  <input
                    type="text"
                    placeholder="Description (Optional)"
                    value={newDeptDesc}
                    onChange={(e) => setNewDeptDesc(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#0B1F3B]"
                  />
                  <button
                    type="button"
                    onClick={handleCreateDepartment}
                    className="w-full py-2 bg-[#F4B41A] hover:bg-[#e09e10] text-[#0B1F3B] font-bold rounded-lg text-xs transition flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" /> Create Department
                  </button>
                </div>
              </div>

              {/* Department Table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#0B1F3B] text-white text-[10px] uppercase tracking-wider">
                    <tr>
                      <th className="p-3">Department Name</th>
                      <th className="p-3">Description</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {departments.map((dept) => {
                      const isEditing = editingDeptId === dept.id;
                      return (
                        <tr key={dept.id} className="hover:bg-slate-50 transition">
                          <td className="p-3 font-semibold text-[#0B1F3B]">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editingDeptName}
                                onChange={(e) => setEditingDeptName(e.target.value)}
                                className="bg-white border border-slate-300 rounded px-2 py-0.5 w-full text-xs"
                              />
                            ) : (
                              dept.name
                            )}
                          </td>
                          <td className="p-3">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editingDeptDesc}
                                onChange={(e) => setEditingDeptDesc(e.target.value)}
                                className="bg-white border border-slate-300 rounded px-2 py-0.5 w-full text-xs"
                              />
                            ) : (
                              dept.description || <span className="text-slate-400 italic">None</span>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            {isEditing ? (
                              <div className="flex justify-end gap-1.5">
                                <button onClick={handleSaveEditDept} className="p-1 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded cursor-pointer">
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                                <button onClick={() => setEditingDeptId(null)} className="p-1 text-red-600 bg-red-50 hover:bg-red-100 rounded cursor-pointer">
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex justify-end gap-1.5">
                                <button onClick={() => handleStartEditDept(dept)} className="p-1 text-slate-600 hover:bg-slate-100 rounded cursor-pointer" title="Edit">
                                  <Edit2 className="h-3.5 w-3.5" />
                                </button>
                                <button onClick={() => handleDeleteDept(dept.id)} className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer" title="Delete">
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: SUBJECTS (White cards, deep blue titles, golden yellow accents) */}
        <div className="xl:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
            <div className="bg-[#0B1F3B] p-4 text-white">
              <h3 className="text-sm font-bold uppercase tracking-wide">Subjects Catalog Manager</h3>
              <p className="text-[10px] text-slate-300">Assign subjects to departments, target grades, and active terms</p>
            </div>

            <div className="p-5 space-y-4">
              {/* Add Subject panel */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3.5">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Assign New Subject</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-bold uppercase">Subject Name *</label>
                    <input
                      type="text"
                      placeholder="e.g. Advanced Chemistry"
                      value={newSubName}
                      onChange={(e) => setNewSubName(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-bold uppercase">Subject Code</label>
                    <input
                      type="text"
                      placeholder="e.g. SCI303"
                      value={newSubCode}
                      onChange={(e) => setNewSubCode(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-bold uppercase">Department Assignment *</label>
                    <select
                      value={newSubDept}
                      onChange={(e) => setNewSubDept(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs text-slate-700 cursor-pointer"
                    >
                      <option value="">-- Choose Department --</option>
                      {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-bold uppercase">Target Grade Levels</label>
                    <div className="border border-slate-300 rounded-lg p-2 max-h-[85px] overflow-y-auto bg-white space-y-1">
                      {activeGrades.map(g => (
                        <label key={g} className="flex items-center gap-1.5 text-[10px] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newSubGrades.includes(g)}
                            onChange={() => handleToggleGrade(g, false)}
                            className="rounded border-slate-300 text-[#0B1F3B] focus:ring-[#0B1F3B] cursor-pointer"
                          />
                          <span>{g}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-bold uppercase">Target Terms</label>
                    <div className="border border-slate-300 rounded-lg p-2 max-h-[85px] overflow-y-auto bg-white space-y-1">
                      {activeTerms.map(t => (
                        <label key={t} className="flex items-center gap-1.5 text-[10px] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newSubTerms.includes(t)}
                            onChange={() => handleToggleTerm(t, false)}
                            className="rounded border-slate-300 text-[#0B1F3B] focus:ring-[#0B1F3B] cursor-pointer"
                          />
                          <span>{t}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={handleCreateSubject}
                    className="px-5 py-2 bg-[#F4B41A] hover:bg-[#e09e10] text-[#0B1F3B] font-bold rounded-lg text-xs transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" /> Add Subject to Catalog
                  </button>
                </div>
              </div>

              {/* ACTIVE SUBJECTS GRID FOR DRAG & DROP MAPPING */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h4 className="text-xs font-bold text-[#0B1F3B] uppercase tracking-wide flex items-center gap-1.5">
                    <Layers className="h-4 w-4 text-[#F4B41A]" />
                    Interactive Departments & Curricular Mapping
                  </h4>
                  <p className="text-[10px] text-slate-400 italic">Drag cards between columns to change departments!</p>
                </div>

                {/* Departments columns for drag reassignment */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {departments.map((dept) => {
                    const deptSubs = subjects.filter(s => s.departmentId === dept.id);
                    const isDragOver = dragOverDeptId === dept.id;
                    return (
                      <div
                        key={dept.id}
                        onDragOver={(e) => handleDragOver(e, dept.id)}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, dept.id)}
                        className={`p-4 rounded-xl border transition duration-200 flex flex-col justify-between ${
                          isDragOver 
                            ? 'bg-slate-100 border-[#F4B41A] border-dashed shadow-md scale-[1.01]' 
                            : 'bg-slate-50/60 border-slate-200'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between border-b border-slate-200 pb-1.5 mb-2.5">
                            <span className="font-bold text-[#0B1F3B] font-serif text-xs">{dept.name}</span>
                            <span className="text-[10px] font-mono bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
                              {deptSubs.length} Subjects
                            </span>
                          </div>

                          <div className="space-y-2 min-h-[100px] flex flex-col justify-start">
                            {deptSubs.length === 0 ? (
                              <div className="text-[10px] text-slate-400 italic py-6 text-center">
                                Drop subjects here to assign
                              </div>
                            ) : (
                              deptSubs.map((sub) => {
                                const isSubjectEditing = editingSubjectId === sub.id;
                                return (
                                  <div
                                    key={sub.id}
                                    draggable={!isSubjectEditing}
                                    onDragStart={(e) => handleDragStart(e, sub.id)}
                                    className={`p-2.5 rounded-lg border bg-white shadow-sm flex items-start justify-between gap-1 cursor-grab active:cursor-grabbing hover:border-[#F4B41A] hover:shadow transition ${
                                      draggedSubjectId === sub.id ? 'opacity-40 border-slate-300' : 'border-slate-200'
                                    }`}
                                  >
                                    <div className="flex-1">
                                      <div className="flex items-center gap-1.5">
                                        <GripVertical className="h-3 w-3 text-slate-400 shrink-0 cursor-grab" />
                                        {isSubjectEditing ? (
                                          <input
                                            type="text"
                                            value={editSubName}
                                            onChange={(e) => setEditSubName(e.target.value)}
                                            className="border border-slate-300 rounded px-1.5 py-0.5 text-[11px] w-full"
                                          />
                                        ) : (
                                          <p className="font-bold text-slate-800 text-[11px]">{sub.name}</p>
                                        )}
                                      </div>

                                      {isSubjectEditing ? (
                                        <div className="mt-2 space-y-1.5 bg-slate-50 p-2 rounded border border-slate-200 text-[10px]">
                                          <div className="grid grid-cols-2 gap-1.5">
                                            <div>
                                              <span className="text-[8px] text-slate-400 font-bold uppercase">Code</span>
                                              <input
                                                type="text"
                                                value={editSubCode}
                                                onChange={(e) => setEditSubCode(e.target.value)}
                                                className="border border-slate-300 rounded px-1 w-full text-[10px] font-mono"
                                              />
                                            </div>
                                            <div>
                                              <span className="text-[8px] text-slate-400 font-bold uppercase">Dept</span>
                                              <select
                                                value={editSubDept}
                                                onChange={(e) => setEditSubDept(e.target.value)}
                                                className="border border-slate-300 rounded px-1 w-full text-[10px]"
                                              >
                                                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                              </select>
                                            </div>
                                          </div>

                                          <div>
                                            <span className="text-[8px] text-slate-400 font-bold uppercase block mb-0.5">Grades</span>
                                            <div className="flex flex-wrap gap-1 border rounded p-1 bg-white max-h-[50px] overflow-y-auto">
                                              {activeGrades.map(g => (
                                                <button
                                                  key={g}
                                                  type="button"
                                                  onClick={() => handleToggleGrade(g, true)}
                                                  className={`px-1 rounded text-[8px] border font-semibold ${
                                                    editSubGrades.includes(g) ? 'bg-[#0B1F3B] text-white border-[#0B1F3B]' : 'bg-slate-100 text-slate-500 border-slate-200'
                                                  }`}
                                                >
                                                  {g}
                                                </button>
                                              ))}
                                            </div>
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="flex flex-wrap items-center gap-1.5 mt-1 ml-4.5">
                                          <span className="font-mono text-[9px] bg-slate-100 text-[#0B1F3B] border border-slate-200 px-1.5 py-0.2 rounded font-bold">
                                            {sub.code}
                                          </span>
                                          <span className="text-[9px] text-slate-400">
                                            {sub.gradeLevels.slice(0, 2).join(', ')}{sub.gradeLevels.length > 2 && '...'}
                                          </span>
                                        </div>
                                      )}
                                    </div>

                                    <div className="flex flex-col items-center gap-1 shrink-0">
                                      {isSubjectEditing ? (
                                        <div className="flex gap-1">
                                          <button onClick={handleSaveEditSubject} className="p-1 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded cursor-pointer">
                                            <Check className="h-3 w-3" />
                                          </button>
                                          <button onClick={() => setEditingSubjectId(null)} className="p-1 text-red-600 bg-red-50 hover:bg-red-100 rounded cursor-pointer">
                                            <X className="h-3 w-3" />
                                          </button>
                                        </div>
                                      ) : (
                                        <div className="flex gap-1">
                                          <button onClick={() => handleStartEditSubject(sub)} className="p-1 text-slate-500 hover:bg-slate-100 rounded cursor-pointer" title="Edit details">
                                            <Edit2 className="h-3 w-3" />
                                          </button>
                                          <button onClick={() => handleDeleteSubject(sub.id)} className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer" title="Delete subject">
                                            <Trash2 className="h-3 w-3" />
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom actions Panel with gold yellow accents */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-5 flex flex-col sm:flex-row justify-between items-center gap-3">
            <div className="flex gap-2 w-full sm:w-auto justify-start">
              <button
                type="button"
                onClick={handlePrintLayout}
                className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Printer className="h-4 w-4 text-[#0B1F3B]" /> Print Curriculum
              </button>
              <button
                type="button"
                onClick={handleExportPDF}
                className="px-4 py-2 bg-[#0B1F3B] hover:bg-[#15345d] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Download className="h-4 w-4 text-[#F4B41A]" /> Export PDF Mapping
              </button>
            </div>

            <button
              type="button"
              disabled={isSaving}
              onClick={handleSaveAll}
              className="w-full sm:w-auto px-6 py-2 bg-[#F4B41A] hover:bg-[#e09e10] text-[#0B1F3B] font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-md shadow-amber-500/10"
            >
              {isSaving ? (
                <>
                  <span className="inline-block animate-spin rounded-full h-3 w-3 border-2 border-[#0B1F3B] border-t-transparent mr-1"></span>
                  Saving Catalog...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" /> Save Curriculum Registry
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
