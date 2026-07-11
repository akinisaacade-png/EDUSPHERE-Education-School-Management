import React, { useState, useEffect } from 'react';
import { 
  Plus, Trash2, ArrowUp, ArrowDown, Download, Printer, Calendar, Check, AlertCircle, RefreshCw 
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { GradeLevel, AcademicYearConfig, Term, TermStructure } from './school-profile/types';

interface SchoolProfileAcademicStructureProps {
  initialGrades?: GradeLevel[];
  initialConfig?: AcademicYearConfig;
  onSave: (config: AcademicYearConfig, grades: GradeLevel[]) => Promise<void>;
}

const DEFAULT_GRADES: GradeLevel[] = [
  { id: 'g-kg', name: 'Kindergarten', order: 1, category: 'Kindergarten' },
  { id: 'g-1', name: 'Grade 1', order: 2, category: 'Grade 1-12' },
  { id: 'g-2', name: 'Grade 2', order: 3, category: 'Grade 1-12' },
  { id: 'g-3', name: 'Grade 3', order: 4, category: 'Grade 1-12' },
  { id: 'g-4', name: 'Grade 4', order: 5, category: 'Grade 1-12' },
  { id: 'g-5', name: 'Grade 5', order: 6, category: 'Grade 1-12' },
  { id: 'g-6', name: 'Grade 6', order: 7, category: 'Grade 1-12' },
  { id: 'g-7', name: 'Grade 7', order: 8, category: 'Grade 1-12' },
  { id: 'g-8', name: 'Grade 8', order: 9, category: 'Grade 1-12' },
  { id: 'g-9', name: 'Grade 9', order: 10, category: 'Grade 1-12' },
  { id: 'g-10', name: 'Grade 10', order: 11, category: 'Grade 1-12' },
  { id: 'g-11', name: 'Grade 11', order: 12, category: 'Grade 1-12' },
  { id: 'g-12', name: 'Grade 12', order: 13, category: 'Grade 1-12' },
  { id: 'g-coll', name: 'College', order: 14, category: 'College' }
];

const DEFAULT_ACADEMIC_YEAR: AcademicYearConfig = {
  id: 'ay-2026',
  name: '2026-2027',
  startDate: '2026-09-01',
  endDate: '2027-06-30',
  termStructure: 'Trimester',
  terms: [
    { id: 't-1', name: 'Term 1', startDate: '2026-09-01', endDate: '2026-12-15' },
    { id: 't-2', name: 'Term 2', startDate: '2027-01-05', endDate: '2027-03-25' },
    { id: 't-3', name: 'Term 3', startDate: '2027-04-05', endDate: '2027-06-30' }
  ]
};

export default function SchoolProfileAcademicStructure({
  initialGrades,
  initialConfig,
  onSave
}: SchoolProfileAcademicStructureProps) {
  const [grades, setGrades] = useState<GradeLevel[]>([]);
  const [ayConfig, setAyConfig] = useState<AcademicYearConfig>(DEFAULT_ACADEMIC_YEAR);

  // Form states for adding Grade
  const [newGradeName, setNewGradeName] = useState('');
  const [newGradeCategory, setNewGradeCategory] = useState<GradeLevel['category']>('Grade 1-12');

  // Notification states
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (initialGrades && initialGrades.length > 0) {
      setGrades([...initialGrades].sort((a, b) => a.order - b.order));
    } else {
      setGrades([...DEFAULT_GRADES]);
    }

    if (initialConfig) {
      setAyConfig(initialConfig);
    } else {
      setAyConfig(DEFAULT_ACADEMIC_YEAR);
    }
  }, [initialGrades, initialConfig]);

  // Validations helper
  const validateDates = (config: AcademicYearConfig): string | null => {
    const yearStart = new Date(config.startDate).getTime();
    const yearEnd = new Date(config.endDate).getTime();

    if (isNaN(yearStart) || isNaN(yearEnd)) {
      return 'Academic Year start and end dates must be valid.';
    }

    if (yearEnd <= yearStart) {
      return 'Academic Year end date must be after the start date.';
    }

    // Check term dates
    for (let i = 0; i < config.terms.length; i++) {
      const term = config.terms[i];
      const termStart = new Date(term.startDate).getTime();
      const termEnd = new Date(term.endDate).getTime();

      if (isNaN(termStart) || isNaN(termEnd)) {
        return `Dates for ${term.name} must be valid.`;
      }

      if (termEnd <= termStart) {
        return `${term.name} end date must be after its start date.`;
      }

      if (termStart < yearStart || termEnd > yearEnd) {
        return `${term.name} dates must lie within the Academic Year boundary (${config.startDate} to ${config.endDate}).`;
      }

      // Overlap checks
      for (let j = i + 1; j < config.terms.length; j++) {
        const otherTerm = config.terms[j];
        const otherStart = new Date(otherTerm.startDate).getTime();
        const otherEnd = new Date(otherTerm.endDate).getTime();

        if (
          (termStart >= otherStart && termStart < otherEnd) ||
          (termEnd > otherStart && termEnd <= otherEnd) ||
          (otherStart >= termStart && otherStart < termEnd)
        ) {
          return `Overlapping term periods detected between "${term.name}" and "${otherTerm.name}".`;
        }
      }
    }

    return null;
  };

  // Grade level handlers
  const handleAddGrade = () => {
    if (!newGradeName.trim()) {
      setError('Please enter a valid Grade Level name.');
      return;
    }

    if (grades.some(g => g.name.toLowerCase() === newGradeName.trim().toLowerCase())) {
      setError('This Grade Level already exists.');
      return;
    }

    const nextOrder = grades.length > 0 ? Math.max(...grades.map(g => g.order)) + 1 : 1;
    const newGrade: GradeLevel = {
      id: `g-${Date.now()}`,
      name: newGradeName.trim(),
      order: nextOrder,
      category: newGradeCategory
    };

    setGrades([...grades, newGrade].sort((a, b) => a.order - b.order));
    setNewGradeName('');
    setError(null);
    showSuccessMsg(`Grade level "${newGrade.name}" added.`);
  };

  const handleDeleteGrade = (id: string) => {
    const deletedGrade = grades.find(g => g.id === id);
    setGrades(grades.filter(g => g.id !== id));
    showSuccessMsg(`Grade level "${deletedGrade?.name}" removed.`);
  };

  const handleMoveGrade = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === grades.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...grades];

    // Swap orders
    const tempOrder = updated[index].order;
    updated[index].order = updated[targetIndex].order;
    updated[targetIndex].order = tempOrder;

    // Swap positions
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;

    setGrades(updated);
  };

  const showSuccessMsg = (msg: string) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(null), 4000);
  };

  // Autogenerate terms
  const handleAutoGenerateTerms = () => {
    const start = new Date(ayConfig.startDate);
    const end = new Date(ayConfig.endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      setError('Please set valid Academic Year start and end dates first.');
      return;
    }

    const totalMs = end.getTime() - start.getTime();
    if (totalMs <= 0) {
      setError('Academic Year end date must be after the start date.');
      return;
    }

    let termCount = 1;
    let names: string[] = [];

    if (ayConfig.termStructure === 'Trimester') {
      termCount = 3;
      names = ['Term 1', 'Term 2', 'Term 3'];
    } else if (ayConfig.termStructure === 'Semester') {
      termCount = 2;
      names = ['Semester 1', 'Semester 2'];
    } else {
      termCount = 1;
      names = ['Full Academic Year'];
    }

    const segmentMs = totalMs / termCount;
    const generatedTerms: Term[] = [];

    for (let i = 0; i < termCount; i++) {
      const termStart = new Date(start.getTime() + i * segmentMs);
      // Give 2 days of break between terms if count > 1
      const termEnd = new Date(start.getTime() + (i + 1) * segmentMs - (i === termCount - 1 ? 0 : 2 * 24 * 60 * 60 * 1000));

      generatedTerms.push({
        id: `t-auto-${i}-${Date.now()}`,
        name: names[i],
        startDate: termStart.toISOString().split('T')[0],
        endDate: termEnd.toISOString().split('T')[0]
      });
    }

    setAyConfig({
      ...ayConfig,
      terms: generatedTerms
    });
    setError(null);
    showSuccessMsg('Term periods successfully auto-generated based on academic year duration!');
  };

  // Structure Dates modification
  const handleTermDateChange = (termId: string, field: 'startDate' | 'endDate', val: string) => {
    const updatedTerms = ayConfig.terms.map(t => {
      if (t.id === termId) {
        return { ...t, [field]: val };
      }
      return t;
    });
    setAyConfig({ ...ayConfig, terms: updatedTerms });
  };

  // Main Save
  const handleSaveAll = async () => {
    const validationError = validateDates(ayConfig);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      await onSave(ayConfig, grades);
      showSuccessMsg('Academic Structure saved successfully to central profile.');
    } catch (err: any) {
      setError('Failed to save academic structure: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  // Export PDF / Print layout
  const handleExportPDF = () => {
    try {
      const doc = new jsPDF();
      doc.setFillColor(11, 31, 59); // deep blue
      doc.rect(0, 0, 210, 40, 'F');

      doc.setTextColor(244, 180, 26); // golden yellow
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
      doc.text('ACADEMIC STRUCTURE REPORT', 20, 25);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.text(`Academic Year: ${ayConfig.name}  |  Structure Type: ${ayConfig.termStructure}`, 20, 33);

      doc.setTextColor(11, 31, 59);
      doc.setFontSize(14);
      doc.text('1. Term / Semester Schedule', 20, 55);

      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);
      let yOffset = 65;
      ayConfig.terms.forEach((t) => {
        doc.setFont('helvetica', 'bold');
        doc.text(`${t.name}:`, 25, yOffset);
        doc.setFont('helvetica', 'normal');
        doc.text(`${t.startDate}  to  ${t.endDate}`, 60, yOffset);
        yOffset += 10;
      });

      yOffset += 10;
      doc.setTextColor(11, 31, 59);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('2. Enrolled Grade Levels', 20, yOffset);

      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);
      yOffset += 10;

      const grouped: Record<string, string[]> = grades.reduce((acc: Record<string, string[]>, curr) => {
        acc[curr.category] = acc[curr.category] || [];
        acc[curr.category].push(curr.name);
        return acc;
      }, {});

      Object.entries(grouped).forEach(([cat, names]) => {
        doc.setFont('helvetica', 'bold');
        doc.text(`${cat}:`, 25, yOffset);
        doc.setFont('helvetica', 'normal');
        doc.text(names.join(', '), 60, yOffset, { maxWidth: 130 });
        yOffset += 15;
      });

      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text('Generated from EduSphere School Profile Manager • Official Administration Copy', 20, 280);

      doc.save(`Academic_Structure_${ayConfig.name.replace(/\s+/g, '_')}.pdf`);
    } catch (err) {
      console.error(err);
      alert('Failed to generate PDF. Print layout available instead.');
    }
  };

  const handlePrintLayout = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Academic Structure - ${ayConfig.name}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #1e293b; }
            h1 { color: #0B1F3B; border-bottom: 2px solid #F4B41A; padding-bottom: 10px; }
            h3 { color: #0B1F3B; margin-top: 30px; }
            table { width: 100%; border-collapse: collapse; margin-top: 15px; }
            th, td { border: 1px solid #cbd5e1; padding: 12px; text-align: left; }
            th { bg-color: #0B1F3B; color: white; }
            .badge { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; }
            .badge-primary { background: #0B1F3B; color: white; }
          </style>
        </head>
        <body>
          <h1>Official Academic Structure: ${ayConfig.name}</h1>
          <p><strong>Term Format:</strong> ${ayConfig.termStructure}</p>
          <p><strong>Active Dates:</strong> ${ayConfig.startDate} to ${ayConfig.endDate}</p>

          <h3>Active Terms & Semesters</h3>
          <table>
            <thead>
              <tr>
                <th>Term Name</th>
                <th>Start Date</th>
                <th>End Date</th>
              </tr>
            </thead>
            <tbody>
              ${ayConfig.terms.map(t => `
                <tr>
                  <td><strong>${t.name}</strong></td>
                  <td>${t.startDate}</td>
                  <td>${t.endDate}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <h3>Active Grade Levels</h3>
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Grade Level Name</th>
                <th>Category</th>
              </tr>
            </thead>
            <tbody>
              ${grades.map((g, idx) => `
                <tr>
                  <td>${idx + 1}</td>
                  <td><strong>${g.name}</strong></td>
                  <td><span class="badge badge-primary">${g.category}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <script>
            window.onload = function() { window.print(); };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6" id="academic-structure-container">
      {/* Messages */}
      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center justify-between shadow-sm">
          <span className="font-semibold flex items-center gap-1.5">
            <Check className="h-4 w-4 text-emerald-600" /> {success}
          </span>
        </div>
      )}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs flex items-center justify-between shadow-sm">
          <span className="font-semibold flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4 text-red-600" /> {error}
          </span>
        </div>
      )}

      {/* Main Single-Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* GRADE LEVELS CARD (White Card, Deep Blue Header, Golden Action buttons) */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden flex flex-col justify-between">
          <div>
            <div className="bg-[#0B1F3B] p-4 text-white flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold tracking-wide uppercase">Grade Levels Manager</h3>
                <p className="text-[10px] text-slate-300">Set active grades, sort, and organize student levels</p>
              </div>
              <span className="text-xs font-mono font-bold bg-[#F4B41A] text-[#0B1F3B] px-2.5 py-0.5 rounded-full">
                Total: {grades.length}
              </span>
            </div>

            <div className="p-5 space-y-4">
              {/* Form Input for grade */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-6 space-y-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider">Grade Level Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Grade 13, Custom Level"
                    value={newGradeName}
                    onChange={(e) => setNewGradeName(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0B1F3B]"
                  />
                </div>
                <div className="sm:col-span-4 space-y-1">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider">Category</label>
                  <select
                    value={newGradeCategory}
                    onChange={(e) => setNewGradeCategory(e.target.value as any)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0B1F3B] cursor-pointer"
                  >
                    <option value="Kindergarten">Kindergarten</option>
                    <option value="Grade 1-12">Grade 1–12</option>
                    <option value="College">College</option>
                    <option value="Custom">Custom</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="button"
                    onClick={handleAddGrade}
                    className="w-full py-2 bg-[#F4B41A] hover:bg-[#e09e10] text-[#0B1F3B] font-bold rounded-lg text-xs transition flex items-center justify-center cursor-pointer shadow-sm"
                  >
                    <Plus className="h-4 w-4" /> Add
                  </button>
                </div>
              </div>

              {/* Grade levels scroll box */}
              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-[380px] overflow-y-auto">
                {grades.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400 italic">No Grade Levels added yet.</div>
                ) : (
                  grades.map((grade, idx) => (
                    <div key={grade.id} className="p-3 hover:bg-slate-50 flex items-center justify-between text-xs text-slate-700 transition">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-500">
                          Order {idx + 1}
                        </span>
                        <div>
                          <p className="font-bold text-slate-900">{grade.name}</p>
                          <p className="text-[9px] text-slate-400">{grade.category}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveGrade(idx, 'up')}
                          className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-40 cursor-pointer"
                          title="Move Up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === grades.length - 1}
                          onClick={() => handleMoveGrade(idx, 'down')}
                          className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-40 cursor-pointer"
                          title="Move Down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteGrade(grade.id)}
                          className="p-1 rounded bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer ml-1"
                          title="Delete Grade"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ACADEMIC YEAR & TERMS CARD (White Card, Deep Blue Header) */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden flex flex-col justify-between">
          <div>
            <div className="bg-[#0B1F3B] p-4 text-white">
              <h3 className="text-sm font-bold tracking-wide uppercase">Academic Calendar & Term Configuration</h3>
              <p className="text-[10px] text-slate-300">Formulate active academic year boundaries and term schedules</p>
            </div>

            <div className="p-5 space-y-4 text-xs">
              {/* Year settings */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3.5">
                <h4 className="font-bold text-[#0B1F3B] uppercase tracking-wider text-[10px] border-b border-slate-200 pb-1">
                  Academic Year Bounds
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[9px] font-bold text-slate-400 uppercase">Year Identifier</label>
                    <input
                      type="text"
                      value={ayConfig.name}
                      onChange={(e) => setAyConfig({ ...ayConfig, name: e.target.value })}
                      placeholder="e.g. 2026-2027"
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-mono focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[9px] font-bold text-slate-400 uppercase">Start Date</label>
                    <input
                      type="date"
                      value={ayConfig.startDate}
                      onChange={(e) => setAyConfig({ ...ayConfig, startDate: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-mono focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[9px] font-bold text-slate-400 uppercase">End Date</label>
                    <input
                      type="date"
                      value={ayConfig.endDate}
                      onChange={(e) => setAyConfig({ ...ayConfig, endDate: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-mono focus:outline-none"
                    />
                  </div>
                </div>

                {/* Term style choose */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 items-center">
                  <div className="space-y-1">
                    <label className="block text-[9px] font-bold text-slate-400 uppercase">Term Layout Style</label>
                    <select
                      value={ayConfig.termStructure}
                      onChange={(e) => setAyConfig({ ...ayConfig, termStructure: e.target.value as TermStructure })}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs text-slate-800 cursor-pointer"
                    >
                      <option value="Trimester">Trimester (3 Terms)</option>
                      <option value="Semester">Semester (2 Semesters)</option>
                      <option value="Yearly">Yearly (1 Term)</option>
                    </select>
                  </div>
                  <div className="pt-4">
                    <button
                      type="button"
                      onClick={handleAutoGenerateTerms}
                      className="w-full py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-lg text-[10px] font-mono flex items-center justify-center gap-1.5 transition cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" /> Auto-Generate Periods
                    </button>
                  </div>
                </div>
              </div>

              {/* Individual Term Dates */}
              <div className="space-y-3">
                <h4 className="font-bold text-[#0B1F3B] uppercase tracking-wider text-[10px]">
                  Term Dates Schedule
                </h4>
                <div className="grid grid-cols-1 gap-3 max-h-[190px] overflow-y-auto pr-1">
                  {ayConfig.terms.map((term) => (
                    <div key={term.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <span className="font-bold text-slate-800 font-mono sm:w-28 text-xs">{term.name}</span>
                      <div className="grid grid-cols-2 gap-2 flex-1 w-full">
                        <div className="space-y-0.5">
                          <span className="text-[8px] uppercase text-slate-400 font-bold block">Start</span>
                          <input
                            type="date"
                            value={term.startDate}
                            onChange={(e) => handleTermDateChange(term.id, 'startDate', e.target.value)}
                            className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-mono focus:outline-none"
                          />
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[8px] uppercase text-slate-400 font-bold block">End</span>
                          <input
                            type="date"
                            value={term.endDate}
                            onChange={(e) => handleTermDateChange(term.id, 'endDate', e.target.value)}
                            className="w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-mono focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Footer Controls with golden buttons */}
          <div className="p-5 border-t border-slate-100 bg-slate-50 flex flex-col sm:flex-row justify-between items-center gap-3">
            <div className="flex gap-2 w-full sm:w-auto justify-start">
              <button
                type="button"
                onClick={handlePrintLayout}
                className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Printer className="h-4 w-4 text-[#0B1F3B]" /> Print Structure
              </button>
              <button
                type="button"
                onClick={handleExportPDF}
                className="px-3.5 py-2 bg-[#0B1F3B] hover:bg-[#15345d] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                <Download className="h-4 w-4 text-[#F4B41A]" /> Export PDF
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
                  Saving Config...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" /> Save Configuration
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
