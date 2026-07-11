import React, { useState, useEffect } from 'react';
import { 
  Plus, Trash2, Edit2, Check, X, ArrowUp, ArrowDown, Download, Printer, AlertCircle, Settings, Eye, HelpCircle, Save, File 
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { CustomSection, CustomField } from './school-profile/types';

interface SchoolProfileCustomSectionsProps {
  initialSections?: CustomSection[];
  onSave: (sections: CustomSection[]) => Promise<void>;
}

const DEFAULT_SECTIONS: CustomSection[] = [
  {
    id: 'cs-board',
    title: 'Board of Governors Configuration',
    order: 1,
    createdAt: '2026-07-01',
    fields: [
      { id: 'f-chair', sectionId: 'cs-board', label: 'Board Chair Name', type: 'Text', required: true },
      { id: 'f-members', sectionId: 'cs-board', label: 'Total Trustee Seats', type: 'Number', required: true },
      { id: 'f-frequency', sectionId: 'cs-board', label: 'Meeting Frequency', type: 'Dropdown', options: ['Monthly', 'Quarterly', 'Semi-Annually'], required: false },
      { id: 'f-next-meet', sectionId: 'cs-board', label: 'Next Assembly Date', type: 'Date', required: false },
      { id: 'f-charter', sectionId: 'cs-board', label: 'Upload Board Charter', type: 'File Upload', required: false }
    ],
    values: {
      'f-chair': 'Dr. Alistair Montgomery',
      'f-members': '12',
      'f-frequency': 'Quarterly',
      'f-next-meet': '2026-10-15',
      'f-charter': 'Mont-Trustee-Charter-v2.pdf'
    }
  },
  {
    id: 'cs-accred',
    title: 'Accreditation & Inspection Status',
    order: 2,
    createdAt: '2026-07-02',
    fields: [
      { id: 'f-body', sectionId: 'cs-accred', label: 'Accreditation Board Name', type: 'Text', required: true },
      { id: 'f-rating', sectionId: 'cs-accred', label: 'Latest Inspection Grade', type: 'Dropdown', options: ['Excellent', 'Good', 'Satisfactory', 'Needs Improvement'], required: true },
      { id: 'f-last-inspect', sectionId: 'cs-accred', label: 'Last Inspection Date', type: 'Date', required: true },
      { id: 'f-approved', sectionId: 'cs-accred', label: 'Fully Approved Status', type: 'Checkbox', required: false }
    ],
    values: {
      'f-body': 'Middle States Association of Colleges and Schools',
      'f-rating': 'Excellent',
      'f-last-inspect': '2025-05-12',
      'f-approved': true
    }
  }
];

export default function SchoolProfileCustomSections({
  initialSections,
  onSave
}: SchoolProfileCustomSectionsProps) {
  const [sections, setSections] = useState<CustomSection[]>([]);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);

  // Design vs Fill Mode
  const [activeTab, setActiveTab] = useState<'fill' | 'designer'>('fill');

  // New section form
  const [newSectionTitle, setNewSectionTitle] = useState('');

  // New field form
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<CustomField['type']>('Text');
  const [newFieldRequired, setNewFieldRequired] = useState(false);
  const [newFieldOptions, setNewFieldOptions] = useState(''); // Comma separated

  // Status flags
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Form values state for filling out
  const [formValues, setFormValues] = useState<Record<string, any>>({});

  useEffect(() => {
    if (initialSections && initialSections.length > 0) {
      setSections([...initialSections].sort((a, b) => a.order - b.order));
      setActiveSectionId(initialSections[0].id);
      // Load values
      const initialVals: Record<string, any> = {};
      initialSections.forEach(sec => {
        Object.entries(sec.values || {}).forEach(([fId, val]) => {
          initialVals[fId] = val;
        });
      });
      setFormValues(initialVals);
    } else {
      setSections([...DEFAULT_SECTIONS]);
      setActiveSectionId(DEFAULT_SECTIONS[0].id);
      // Load default values
      const initialVals: Record<string, any> = {};
      DEFAULT_SECTIONS.forEach(sec => {
        Object.entries(sec.values || {}).forEach(([fId, val]) => {
          initialVals[fId] = val;
        });
      });
      setFormValues(initialVals);
    }
  }, [initialSections]);

  const activeSection = sections.find(s => s.id === activeSectionId) || null;

  const showSuccessMsg = (msg: string) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(null), 4000);
  };

  // 1. SECTION BUILDER CRUD
  const handleAddSection = () => {
    const title = newSectionTitle.trim();
    if (!title) {
      setError('Section title cannot be empty.');
      return;
    }

    if (sections.some(s => s.title.toLowerCase() === title.toLowerCase())) {
      setError('A section with this title already exists.');
      return;
    }

    const nextOrder = sections.length > 0 ? Math.max(...sections.map(s => s.order)) + 1 : 1;
    const newSec: CustomSection = {
      id: `cs-${Date.now()}`,
      title,
      order: nextOrder,
      fields: [],
      values: {},
      createdAt: new Date().toISOString().split('T')[0]
    };

    const updated = [...sections, newSec];
    setSections(updated);
    setActiveSectionId(newSec.id);
    setNewSectionTitle('');
    setError(null);
    showSuccessMsg(`Custom section "${title}" created. Add fields in the Designer tab.`);
  };

  const handleDeleteSection = (id: string) => {
    const deleted = sections.find(s => s.id === id);
    const filtered = sections.filter(s => s.id !== id);
    setSections(filtered);

    if (activeSectionId === id) {
      setActiveSectionId(filtered.length > 0 ? filtered[0].id : null);
    }
    showSuccessMsg(`Section "${deleted?.title}" deleted.`);
  };

  // 2. DYNAMIC FIELD BUILDER & REORDERING
  const handleAddField = () => {
    if (!activeSectionId) return;
    const label = newFieldLabel.trim();
    if (!label) {
      setError('Field label is required.');
      return;
    }

    if (activeSection?.fields.some(f => f.label.toLowerCase() === label.toLowerCase())) {
      setError('A field with this label already exists in this section.');
      return;
    }

    let parsedOptions: string[] | undefined = undefined;
    if (newFieldType === 'Dropdown') {
      parsedOptions = newFieldOptions
        .split(',')
        .map(opt => opt.trim())
        .filter(opt => opt.length > 0);

      if (!parsedOptions || parsedOptions.length === 0) {
        setError('At least one option is required for Dropdown fields.');
        return;
      }
    }

    const newField: CustomField = {
      id: `f-${Date.now()}`,
      sectionId: activeSectionId,
      label,
      type: newFieldType,
      options: parsedOptions,
      required: newFieldRequired
    };

    const updatedSections = sections.map(sec => {
      if (sec.id === activeSectionId) {
        return {
          ...sec,
          fields: [...sec.fields, newField]
        };
      }
      return sec;
    });

    setSections(updatedSections);
    setNewFieldLabel('');
    setNewFieldOptions('');
    setNewFieldRequired(false);
    setError(null);
    showSuccessMsg(`Field "${label}" added to designer.`);
  };

  const handleDeleteField = (fieldId: string) => {
    if (!activeSectionId) return;

    const updatedSections = sections.map(sec => {
      if (sec.id === activeSectionId) {
        const filteredFields = sec.fields.filter(f => f.id !== fieldId);
        const nextValues = { ...sec.values };
        delete nextValues[fieldId];
        return { ...sec, fields: filteredFields, values: nextValues };
      }
      return sec;
    });

    setSections(updatedSections);
    // Delete from local form state
    const nextFormVals = { ...formValues };
    delete nextFormVals[fieldId];
    setFormValues(nextFormVals);
    showSuccessMsg('Field deleted from schema.');
  };

  const handleMoveField = (index: number, direction: 'up' | 'down') => {
    if (!activeSection) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === activeSection.fields.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updatedFields = [...activeSection.fields];
    
    // Swap fields
    const temp = updatedFields[index];
    updatedFields[index] = updatedFields[targetIndex];
    updatedFields[targetIndex] = temp;

    setSections(sections.map(sec => {
      if (sec.id === activeSectionId) {
        return { ...sec, fields: updatedFields };
      }
      return sec;
    }));
  };

  // 3. DYNAMIC FORM FILL & VALS SUBMIT
  const handleInputChange = (fieldId: string, val: any) => {
    setFormValues({
      ...formValues,
      [fieldId]: val
    });
  };

  const handleMockFileUpload = (fieldId: string) => {
    const mockFileNames = ['System_Charter_RevA.xlsx', 'Accred_Seal_2026.png', 'MSA-Report-Final.pdf', 'Board-Minutes-July.docx'];
    const chosen = mockFileNames[Math.floor(Math.random() * mockFileNames.length)];
    handleInputChange(fieldId, chosen);
    showSuccessMsg(`Uploaded file simulated as "${chosen}"`);
  };

  // Validate form required values
  const handleSaveFormValues = () => {
    if (!activeSection) return;

    // Check required fields
    for (const field of activeSection.fields) {
      if (field.required) {
        const val = formValues[field.id];
        if (val === undefined || val === null || val === '' || val === false) {
          setError(`Required field "${field.label}" is missing.`);
          return;
        }
      }
    }

    setError(null);
    // Save locally to sections object
    const updatedSections = sections.map(sec => {
      if (sec.id === activeSectionId) {
        const sectionVals: Record<string, any> = {};
        sec.fields.forEach(f => {
          if (formValues[f.id] !== undefined) {
            sectionVals[f.id] = formValues[f.id];
          }
        });
        return { ...sec, values: sectionVals };
      }
      return sec;
    });

    setSections(updatedSections);
    showSuccessMsg(`Form values for "${activeSection.title}" saved locally.`);
  };

  // Synchronize dynamic sections to cloud parent
  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      // First, ensure the current form entries are saved into sections
      const finalizedSections = sections.map(sec => {
        const sectionVals: Record<string, any> = {};
        sec.fields.forEach(f => {
          if (formValues[f.id] !== undefined) {
            sectionVals[f.id] = formValues[f.id];
          }
        });
        return { ...sec, values: sectionVals };
      });

      await onSave(finalizedSections);
      showSuccessMsg('Custom configurations saved successfully to permanent Firestore!');
    } catch (err: any) {
      setError(err.message || 'Failed to save configuration settings.');
    } finally {
      setIsSaving(false);
    }
  };

  // PDF Export
  const handleExportPDF = () => {
    if (!activeSection) return;
    try {
      const doc = new jsPDF();
      doc.setFillColor(11, 31, 59); // deep blue
      doc.rect(0, 0, 210, 40, 'F');

      doc.setTextColor(244, 180, 26); // golden yellow
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text(activeSection.title.toUpperCase(), 20, 23);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(9);
      doc.text(`Custom Structural Section  |  Created: ${activeSection.createdAt}  |  Fields: ${activeSection.fields.length}`, 20, 31);

      doc.setTextColor(11, 31, 59);
      doc.setFontSize(12);
      let yOffset = 55;
      doc.text('Configuration Fields & Assigned Records', 20, yOffset);
      yOffset += 10;

      activeSection.fields.forEach((field) => {
        if (yOffset > 260) { doc.addPage(); yOffset = 25; }
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(51, 65, 85);
        doc.text(`${field.label}:`, 25, yOffset);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(15, 23, 42);
        const val = formValues[field.id];
        let displayVal = 'N/A';
        if (val === true) displayVal = 'Approved/Checked';
        else if (val === false) displayVal = 'Unchecked';
        else if (val) displayVal = String(val);

        doc.text(displayVal, 85, yOffset, { maxWidth: 110 });
        yOffset += 10;
      });

      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text('EduSphere Configuration Vault • Verified Administrative Artifact', 20, 285);

      doc.save(`Configuration_${activeSection.title.replace(/\s+/g, '_')}.pdf`);
    } catch (err) {
      console.error(err);
      alert('Error creating PDF export.');
    }
  };

  const handlePrintLayout = () => {
    if (!activeSection) return;
    const win = window.open('', '_blank');
    if (!win) return;

    win.document.write(`
      <html>
        <head>
          <title>${activeSection.title}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #1e293b; }
            h1 { color: #0B1F3B; border-bottom: 2px solid #F4B41A; padding-bottom: 8px; }
            .grid { display: grid; grid-template-columns: 250px 1fr; gap: 15px; margin-top: 25px; }
            .label { font-weight: bold; color: #475569; border-bottom: 1px solid #e2e8f0; padding: 8px 0; }
            .val { color: #0f172a; border-bottom: 1px solid #e2e8f0; padding: 8px 0; }
          </style>
        </head>
        <body>
          <h1>Section Record: ${activeSection.title}</h1>
          <p><em>Created on ${activeSection.createdAt}</em></p>
          
          <div class="grid">
            ${activeSection.fields.map(f => {
              const val = formValues[f.id];
              let disp = '—';
              if (val === true) disp = 'Yes';
              else if (val === false) disp = 'No';
              else if (val) disp = String(val);

              return `
                <div class="label">${f.label}</div>
                <div class="val">${disp}</div>
              `;
            }).join('')}
          </div>
          <script>
            window.onload = function() { window.print(); };
          </script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="space-y-6" id="custom-sections-container">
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
          <button onClick={() => setError(null)} className="text-red-500 font-bold">Dismiss</button>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* LEFT COLUMN: SECTIONS DIRECTORY INDEX (4/12 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Add custom section form */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-4 space-y-3.5">
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Configure New Custom Segment</span>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Health Advisory Board"
                value={newSectionTitle}
                onChange={(e) => setNewSectionTitle(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0B1F3B]"
              />
              <button
                type="button"
                onClick={handleAddSection}
                className="py-1.5 px-3 bg-[#F4B41A] hover:bg-[#e09e10] text-[#0B1F3B] font-bold rounded-lg text-xs transition cursor-pointer"
              >
                Create
              </button>
            </div>
          </div>

          {/* SECTION DIRECTORY LIST */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
            <div className="bg-[#0B1F3B] p-3 text-white">
              <span className="text-xs font-bold uppercase tracking-wider">Custom Profile Segments</span>
            </div>

            <div className="p-3 space-y-2 max-h-[380px] overflow-y-auto">
              {sections.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400 italic">No custom sections defined.</div>
              ) : (
                sections.map((sec) => {
                  const isActive = activeSectionId === sec.id;
                  return (
                    <div
                      key={sec.id}
                      onClick={() => { setActiveSectionId(sec.id); }}
                      className={`p-3.5 rounded-xl border cursor-pointer transition flex items-start justify-between gap-2 hover:bg-slate-50 ${
                        isActive 
                          ? 'bg-slate-50 border-[#0B1F3B] shadow-sm' 
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <Settings className={`h-4 w-4 shrink-0 mt-0.5 ${isActive ? 'text-[#F4B41A]' : 'text-slate-400'}`} />
                        <div className="min-w-0">
                          <p className={`font-semibold text-xs leading-tight truncate ${isActive ? 'text-[#0B1F3B]' : 'text-slate-800'}`}>
                            {sec.title}
                          </p>
                          <p className="text-[9px] text-slate-400 mt-1 font-semibold">Fields: {sec.fields.length} • Order {sec.order}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); handleDeleteSection(sec.id); }}
                        className="p-1 rounded text-red-500 hover:bg-red-50 shrink-0 cursor-pointer"
                        title="Delete entire section"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ACTIVE SECTION EDITOR/FORM FILL (8/12 Cols) */}
        <div className="lg:col-span-8">
          
          {activeSection ? (
            <div className="space-y-4">
              
              {/* Toggle Tab header */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-2.5 flex justify-between items-center gap-3">
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setActiveTab('fill')}
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                      activeTab === 'fill' 
                        ? 'bg-[#0B1F3B] text-white' 
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" /> Render Form & Fill Values
                  </button>
                  <button
                    onClick={() => setActiveTab('designer')}
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                      activeTab === 'designer' 
                        ? 'bg-[#0B1F3B] text-white' 
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Settings className="h-3.5 w-3.5" /> Field Schema Designer
                  </button>
                </div>

                <div className="text-[10px] text-slate-400 font-mono italic">
                  ID: {activeSection.id}
                </div>
              </div>

              {/* TAB 1: DESIGNER MODE */}
              {activeTab === 'designer' && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-5 space-y-5 animate-fadeIn">
                  <div className="border-b border-slate-150 pb-2">
                    <h3 className="font-serif text-sm font-bold text-[#0B1F3B]">Field Schema Designer</h3>
                    <p className="text-[10px] text-slate-400">Add, delete, or reorder dynamic inputs in the "{activeSection.title}" form</p>
                  </div>

                  {/* Add field builder box */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4 text-xs">
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Add Schema Field</span>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                      <div className="space-y-1">
                        <label className="block text-[10px] text-slate-500 font-bold uppercase">Field Label *</label>
                        <input
                          type="text"
                          placeholder="e.g. Authorized Signatory"
                          value={newFieldLabel}
                          onChange={(e) => setNewFieldLabel(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] text-slate-500 font-bold uppercase">Data Type *</label>
                        <select
                          value={newFieldType}
                          onChange={(e) => setNewFieldType(e.target.value as any)}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs cursor-pointer"
                        >
                          <option value="Text">Text (Single Line)</option>
                          <option value="Number">Number</option>
                          <option value="Dropdown">Dropdown Selection</option>
                          <option value="Date">Date Calendar</option>
                          <option value="File Upload">File Attachment Link</option>
                          <option value="Checkbox">Checkbox (Yes/No)</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-1.5 pt-5 pl-1">
                        <input
                          type="checkbox"
                          id="required-chk"
                          checked={newFieldRequired}
                          onChange={(e) => setNewFieldRequired(e.target.checked)}
                          className="rounded border-slate-300 text-[#0B1F3B] focus:ring-[#0B1F3B] cursor-pointer h-4 w-4"
                        />
                        <label htmlFor="required-chk" className="text-xs text-slate-600 font-bold cursor-pointer uppercase select-none">
                          Required Input
                        </label>
                      </div>
                    </div>

                    {/* Options box for dropdown */}
                    {newFieldType === 'Dropdown' && (
                      <div className="space-y-1 animate-fadeIn">
                        <label className="block text-[10px] text-slate-500 font-bold uppercase">
                          Dropdown Options <span className="text-red-500">*</span> (Comma-Separated List)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Standard Option A, Option B, Option C"
                          value={newFieldOptions}
                          onChange={(e) => setNewFieldOptions(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-mono"
                        />
                      </div>
                    )}

                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={handleAddField}
                        className="px-5 py-2 bg-[#F4B41A] hover:bg-[#e09e10] text-[#0B1F3B] font-bold rounded-lg text-xs transition flex items-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <Plus className="h-4 w-4" /> Add Field to Schema
                      </button>
                    </div>
                  </div>

                  {/* Schema fields review */}
                  <div className="space-y-2.5">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wide block">Current Schema Fields</span>
                    <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-[260px] overflow-y-auto">
                      {activeSection.fields.length === 0 ? (
                        <div className="p-8 text-center text-xs text-slate-400 italic">No fields defined yet. Add fields above!</div>
                      ) : (
                        activeSection.fields.map((field, idx) => (
                          <div key={field.id} className="p-3 hover:bg-slate-50 flex items-center justify-between text-xs text-slate-700 transition">
                            <div className="flex items-center gap-2.5">
                              <span className="font-mono text-[9px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500 font-bold">
                                {idx + 1}
                              </span>
                              <div>
                                <span className="font-bold text-slate-900">{field.label}</span>
                                {field.required && <span className="text-red-500 ml-1 font-bold">*</span>}
                                <span className="text-[9px] text-slate-400 bg-slate-100 px-1.5 py-0.2 rounded font-semibold ml-2.5">
                                  {field.type}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveField(idx, 'up')}
                                className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-40 cursor-pointer"
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === activeSection.fields.length - 1}
                                onClick={() => handleMoveField(idx, 'down')}
                                className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 disabled:opacity-40 cursor-pointer"
                              >
                                <ArrowDown className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteField(field.id)}
                                className="p-1 rounded bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer ml-1.5"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: FILL/VIEW MODE */}
              {activeTab === 'fill' && (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-5 space-y-5 animate-fadeIn">
                  <div className="border-b border-slate-150 pb-2">
                    <h3 className="font-serif text-sm font-bold text-[#0B1F3B]">{activeSection.title}</h3>
                    <p className="text-[10px] text-slate-400">Dynamically generated questionnaire module and records management</p>
                  </div>

                  {activeSection.fields.length === 0 ? (
                    <div className="p-12 text-center text-xs text-slate-400 border border-slate-200 rounded-xl border-dashed">
                      <HelpCircle className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                      No configuration fields have been defined for this section yet.
                      <p className="text-[10px] mt-1 text-slate-400">Switch to the "Field Schema Designer" tab to add input fields.</p>
                    </div>
                  ) : (
                    /* DYNAMIC FORM RENDERER */
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5 text-xs">
                      {activeSection.fields.map((field) => {
                        const val = formValues[field.id] || '';
                        return (
                          <div key={field.id} className="space-y-1.5">
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                              {field.label} {field.required && <span className="text-red-500 font-bold">*</span>}
                            </label>

                            {/* Text field */}
                            {field.type === 'Text' && (
                              <input
                                type="text"
                                placeholder={`Enter ${field.label}...`}
                                value={val}
                                onChange={(e) => handleInputChange(field.id, e.target.value)}
                                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800"
                              />
                            )}

                            {/* Number Field */}
                            {field.type === 'Number' && (
                              <input
                                type="number"
                                placeholder="0"
                                value={val}
                                onChange={(e) => handleInputChange(field.id, e.target.value)}
                                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800 font-mono"
                              />
                            )}

                            {/* Dropdown Selection */}
                            {field.type === 'Dropdown' && (
                              <select
                                value={val}
                                onChange={(e) => handleInputChange(field.id, e.target.value)}
                                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-700 cursor-pointer"
                              >
                                <option value="">-- Make Selection --</option>
                                {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                              </select>
                            )}

                            {/* Date Field */}
                            {field.type === 'Date' && (
                              <input
                                type="date"
                                value={val}
                                onChange={(e) => handleInputChange(field.id, e.target.value)}
                                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800 font-mono"
                              />
                            )}

                            {/* Checkbox */}
                            {field.type === 'Checkbox' && (
                              <div className="pt-2">
                                <label className="inline-flex items-center gap-2 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={!!val}
                                    onChange={(e) => handleInputChange(field.id, e.target.checked)}
                                    className="rounded border-slate-300 text-[#0B1F3B] focus:ring-[#0B1F3B] cursor-pointer h-4 w-4"
                                  />
                                  <span className="text-xs text-slate-600 uppercase font-semibold">Active / Approved</span>
                                </label>
                              </div>
                            )}

                            {/* File Upload Link */}
                            {field.type === 'File Upload' && (
                              <div className="flex gap-2">
                                <div className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs flex items-center gap-1.5 text-slate-500 font-mono select-none">
                                  <File className="h-4 w-4 text-slate-400" />
                                  <span className="truncate">{val ? String(val) : 'No file linked'}</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleMockFileUpload(field.id)}
                                  className="px-3.5 py-2 bg-slate-200 hover:bg-slate-300 rounded-xl text-xs font-bold transition cursor-pointer"
                                >
                                  Attach
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Save values locally button */}
                  {activeSection.fields.length > 0 && (
                    <div className="pt-2 flex justify-end border-t border-slate-100">
                      <button
                        type="button"
                        onClick={handleSaveFormValues}
                        className="px-5 py-2 bg-[#F4B41A] hover:bg-[#e09e10] text-[#0B1F3B] font-bold rounded-lg text-xs transition flex items-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <Save className="h-4 w-4" /> Save Form Entries
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ACTIONS CONTROLS & SYNCHRONIZATION BAR */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-md flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex gap-2 w-full sm:w-auto justify-start">
                  <button
                    type="button"
                    onClick={handlePrintLayout}
                    className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Printer className="h-4 w-4 text-[#0B1F3B]" /> Print Layout
                  </button>
                  <button
                    type="button"
                    onClick={handleExportPDF}
                    className="px-4 py-2 bg-[#0B1F3B] hover:bg-[#15345d] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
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
                      <Check className="h-4 w-4" /> Save Custom Configurations
                    </>
                  )}
                </button>
              </div>

            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-12 text-center text-slate-400 italic text-xs">
              Configure or choose a custom configuration panel to begin.
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
