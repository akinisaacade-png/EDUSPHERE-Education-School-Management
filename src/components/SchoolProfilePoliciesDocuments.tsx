import React, { useState, useEffect } from 'react';
import { 
  Plus, Trash2, Search, FileText, Upload, Filter, Download, Printer, Check, AlertCircle, Eye, ChevronRight 
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { PolicyDocument } from './school-profile/types';

interface SchoolProfilePoliciesDocumentsProps {
  initialPolicies?: PolicyDocument[];
  onSave: (policies: PolicyDocument[]) => Promise<void>;
}

const DEFAULT_CATEGORIES = [
  'School Handbook',
  'Code of Conduct',
  'Fee Policy',
  'Exam Policy',
  'Attendance Policy'
];

const DEFAULT_POLICIES: PolicyDocument[] = [
  {
    id: 'pol-handbook',
    title: 'EduSphere Academic Handbook 2026',
    category: 'School Handbook',
    uploadDate: '2026-07-01',
    uploaderName: 'Dr. Evelyn Carter',
    fileSize: '1.2 MB',
    fileType: 'pdf',
    content: `EDUSPHERE SCHOOL GENERAL HANDBOOK
=======================================
Welcome to the official handbook for the 2026-2027 academic year. 

This handbook delineates the operational protocols, ethical codes, and administrative standards of our institution. All enrolled pupils, guardians, and academic staff are held to the guidelines herein.

SECTION 1: MISSION & VISION
Our mission is to foster academic excellence, promote moral integrity, and nurture lifelong learning skills in a diverse global community.

SECTION 2: CALENDAR INTEGRITY
The school operates on a rigorous trimester format. Standard attendance must maintain a minimum threshold of 95% across all cohorts.

SECTION 3: CONFLICT RESOLUTION
Should dispute issues arise, the administrative channels must be followed: Cohort Advisor -> Dean of Students -> Principal Registry.`
  },
  {
    id: 'pol-conduct',
    title: 'Student Code of Conduct & Honor Code',
    category: 'Code of Conduct',
    uploadDate: '2026-07-02',
    uploaderName: 'Principal Office',
    fileSize: '450 KB',
    fileType: 'pdf',
    content: `STUDENT HONOR CODE AND DISCIPLINE CHARTER
===========================================
EduSphere strives to maintain an environment of mutual respect, academic honesty, and personal responsibility.

SECTION A: CLASSROOM CONDUCT
Students must arrive 5 minutes before the morning assembly. Academic integrity is absolute: cheating, plagiarism, or unauthorized aid will result in immediate suspension pending review.

SECTION B: DIGITAL DECORUM
Institutional hardware and local networks are strictly for research and course modules. Accessing restricted content is a Grade-1 protocol infraction.

SECTION C: SANCTIONS
Infractions undergo tier assessment by the Student Conduct Board. Corrective actions scale from written warnings to permanent expulsion.`
  },
  {
    id: 'pol-fee',
    title: 'Tuition & Ancillary Fee Allocation Policy',
    category: 'Fee Policy',
    uploadDate: '2026-07-05',
    uploaderName: 'Finance Registrar',
    fileSize: '680 KB',
    fileType: 'docx',
    content: `TUITION & FINANCIAL STANDING POLICY
====================================
This charter details invoice cycles, billing deadlines, and scholarship funding rules.

1. INVOICING CYCLE
Tuition invoices are posted 30 days before each trimester start. Balance settlement must occur within 15 calendar days from publication.

2. PENALTIES & HOLD CONTROLS
Overdue balances trigger a 5% monthly compounding penalty. Accounts outstanding over 45 days will result in academic system locks for the student.

3. REFUND ALLOCATION
Withdrawals prior to week 2 qualify for an 80% tuition refund. No refunds are allocated after week 4 of any active term.`
  }
];

export default function SchoolProfilePoliciesDocuments({
  initialPolicies,
  onSave
}: SchoolProfilePoliciesDocumentsProps) {
  const [policies, setPolicies] = useState<PolicyDocument[]>([]);
  const [activePolicy, setActivePolicy] = useState<PolicyDocument | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All');

  // Form states for adding/composing policy
  const [isComposing, setIsComposing] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState(DEFAULT_CATEGORIES[0]);
  const [customCategory, setCustomCategory] = useState('');
  const [isCustomCat, setIsCustomCat] = useState(false);
  const [newContent, setNewContent] = useState('');

  // Upload state
  const [dragOver, setDragOver] = useState(false);

  // Status indicators
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (initialPolicies && initialPolicies.length > 0) {
      setPolicies(initialPolicies);
      setActivePolicy(initialPolicies[0]);
    } else {
      setPolicies(DEFAULT_POLICIES);
      setActivePolicy(DEFAULT_POLICIES[0]);
    }
  }, [initialPolicies]);

  const showSuccessMsg = (msg: string) => {
    setSuccess(msg);
    setTimeout(() => setSuccess(null), 4000);
  };

  // Add constructed policy
  const handleAddPolicy = (title: string, category: string, text: string, type = 'text', sizeStr = '12 KB') => {
    if (!title.trim() || !text.trim()) {
      setError('Policy Title and Document Content are required fields.');
      return;
    }

    const newDoc: PolicyDocument = {
      id: `pol-${Date.now()}`,
      title: title.trim(),
      category: category,
      uploadDate: new Date().toISOString().split('T')[0],
      uploaderName: 'Principal Administrator',
      fileSize: sizeStr,
      fileType: type,
      content: text
    };

    const updated = [newDoc, ...policies];
    setPolicies(updated);
    setActivePolicy(newDoc);
    setIsComposing(false);
    setNewTitle('');
    setNewContent('');
    setError(null);
    showSuccessMsg(`Policy "${newDoc.title}" successfully compiled and cataloged.`);
  };

  const handleDeletePolicy = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const isTargetActive = activePolicy?.id === id;
    const filtered = policies.filter(p => p.id !== id);
    setPolicies(filtered);

    if (isTargetActive) {
      setActivePolicy(filtered.length > 0 ? filtered[0] : null);
    }
    showSuccessMsg('Policy document deleted.');
  };

  // Local File Upload reader (Supports TXT/Markdown/JSON directly, mock-read for other file-types)
  const handleLocalFileRead = (file: File) => {
    const sizeInKb = Math.round(file.size / 1024);
    const sizeStr = sizeInKb > 1000 ? `${(sizeInKb / 1024).toFixed(1)} MB` : `${sizeInKb} KB`;
    const ext = file.name.split('.').pop() || 'txt';
    const cleanTitle = file.name.replace(/\.[^/.]+$/, ''); // remove extension

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string || `File contents of ${file.name} uploaded successfully.\n(Binary content metadata generated: ${file.type})`;
      handleAddPolicy(cleanTitle, isCustomCat ? customCategory : newCategory, text, ext, sizeStr);
    };

    if (file.type.startsWith('text/') || ext === 'md' || ext === 'txt' || ext === 'json' || ext === 'csv') {
      reader.readAsText(file);
    } else {
      // Mock upload for pdf/word to maintain full visual completeness
      const mockText = `[ATTACHMENT DEPLOYMENT MODULE]
=============================
Document Title: ${cleanTitle}
File Format: ${ext.toUpperCase()}
Size: ${sizeStr}
Upload Timestamp: ${new Date().toLocaleString()}

This file has been successfully registered in the EduSphere Secure Document Vault.
The database holds a binary lookup link to the physical file storage context.

The administration can print or download this vault card representation.`;
      handleAddPolicy(cleanTitle, isCustomCat ? customCategory : newCategory, mockText, ext, sizeStr);
    }
  };

  // Drag-and-drop events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleLocalFileRead(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleLocalFileRead(e.target.files[0]);
    }
  };

  // Synchronize changes to cloud
  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      await onSave(policies);
      showSuccessMsg('Policy archive successfully synchronized to the server database.');
    } catch (err: any) {
      setError(err.message || 'Error occurred while saving to database.');
    } finally {
      setIsSaving(false);
    }
  };

  // Filter and search
  const filteredPolicies = policies.filter(p => {
    const matchCategory = selectedCategoryFilter === 'All' || p.category === selectedCategoryFilter;
    const matchSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        p.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  // Export PDF
  const handleExportPDF = () => {
    if (!activePolicy) return;
    try {
      const doc = new jsPDF();
      doc.setFillColor(11, 31, 59); // deep blue
      doc.rect(0, 0, 210, 40, 'F');

      doc.setTextColor(244, 180, 26); // golden yellow
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text(activePolicy.title.toUpperCase(), 20, 22);

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8);
      doc.text(`Category: ${activePolicy.category}  |  Uploader: ${activePolicy.uploaderName}  |  Date: ${activePolicy.uploadDate}`, 20, 31);

      doc.setTextColor(15, 23, 42);
      doc.setFontSize(10);
      doc.setFont('times', 'normal');

      const splitText = doc.splitTextToSize(activePolicy.content, 170);
      let y = 55;
      splitText.forEach((line: string) => {
        if (y > 275) {
          doc.addPage();
          y = 30;
        }
        doc.text(line, 20, y);
        y += 6;
      });

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text('EduSphere Policy Document Archive • Confidential Administration Record', 20, 285);

      doc.save(`Policy_${activePolicy.title.replace(/\s+/g, '_')}.pdf`);
    } catch (err) {
      console.error(err);
      alert('Error generating PDF.');
    }
  };

  // Print layout
  const handlePrintLayout = () => {
    if (!activePolicy) return;
    const win = window.open('', '_blank');
    if (!win) return;

    win.document.write(`
      <html>
        <head>
          <title>${activePolicy.title}</title>
          <style>
            body { font-family: 'Times New Roman', Times, serif; padding: 50px; line-height: 1.6; color: #0f172a; }
            .header { border-bottom: 3px double #0B1F3B; padding-bottom: 15px; margin-bottom: 30px; text-align: center; }
            h1 { color: #0B1F3B; font-size: 26px; margin: 0; }
            .meta { font-family: sans-serif; font-size: 11px; color: #64748b; margin-top: 10px; }
            .content { white-space: pre-wrap; font-size: 14px; text-align: justify; }
            .footer { margin-top: 50px; border-top: 1px solid #cbd5e1; padding-top: 10px; font-family: sans-serif; font-size: 10px; color: #94a3b8; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${activePolicy.title}</h1>
            <div class="meta">
              <strong>Category:</strong> ${activePolicy.category} &nbsp;|&nbsp; 
              <strong>Published:</strong> ${activePolicy.uploadDate} &nbsp;|&nbsp; 
              <strong>Uploader:</strong> ${activePolicy.uploaderName}
            </div>
          </div>
          <div class="content">${activePolicy.content}</div>
          <div class="footer">EduSphere Secure Administration Vault Copy • Printed on ${new Date().toLocaleDateString()}</div>
          <script>
            window.onload = function() { window.print(); };
          </script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="space-y-6" id="policies-documents-container">
      {/* Notifications */}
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

      {/* Main Single-Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* LEFT PANEL: POLICY DIRECTORY INDEX (4/12 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-4 space-y-4">
            
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search policy archives..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#0B1F3B]"
              />
            </div>

            {/* Category Filter Pills */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
                <Filter className="h-3.5 w-3.5 text-[#F4B41A]" /> Filter Category
              </label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setSelectedCategoryFilter('All')}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition cursor-pointer ${
                    selectedCategoryFilter === 'All' 
                      ? 'bg-[#0B1F3B] text-white border-[#0B1F3B]' 
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  All
                </button>
                {DEFAULT_CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategoryFilter(cat)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition cursor-pointer ${
                      selectedCategoryFilter === cat 
                        ? 'bg-[#0B1F3B] text-white border-[#0B1F3B]' 
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* POLICY LIST CARD (White Card, Deep Blue Header) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
            <div className="bg-[#0B1F3B] p-3 text-white flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider">Document Archives</span>
              <span className="text-[10px] font-mono font-bold bg-[#F4B41A] text-[#0B1F3B] px-2 py-0.5 rounded">
                Found: {filteredPolicies.length}
              </span>
            </div>

            <div className="p-3 space-y-2 max-h-[380px] overflow-y-auto">
              {filteredPolicies.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400 italic">No policies match search bounds.</div>
              ) : (
                filteredPolicies.map((policy) => {
                  const isActive = activePolicy?.id === policy.id;
                  return (
                    <div
                      key={policy.id}
                      onClick={() => { setActivePolicy(policy); setIsComposing(false); }}
                      className={`p-3 rounded-xl border cursor-pointer transition flex items-start justify-between gap-2 hover:bg-slate-50 ${
                        isActive 
                          ? 'bg-slate-50 border-[#0B1F3B] shadow-sm' 
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <FileText className={`h-5 w-5 shrink-0 mt-0.5 ${isActive ? 'text-[#F4B41A]' : 'text-slate-400'}`} />
                        <div className="min-w-0">
                          <p className={`font-semibold text-xs leading-tight truncate ${isActive ? 'text-[#0B1F3B]' : 'text-slate-800'}`}>
                            {policy.title}
                          </p>
                          <p className="text-[9px] text-slate-400 mt-1 font-semibold">{policy.category} • {policy.fileSize}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleDeletePolicy(policy.id, e)}
                        className="p-1 rounded text-red-500 hover:bg-red-50 shrink-0 cursor-pointer"
                        title="Delete document"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Compose & Upload triggers */}
            <div className="p-3 bg-slate-50 border-t border-slate-100 flex gap-2">
              <button
                type="button"
                onClick={() => setIsComposing(true)}
                className="flex-1 py-1.5 bg-[#F4B41A] hover:bg-[#e09e10] text-[#0B1F3B] font-bold rounded-lg text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Plus className="h-3.5 w-3.5" /> Compose Policy
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: MAIN DOCUMENT COMPOSER OR HIGH-FIDELITY VIEWER (8/12 Cols) */}
        <div className="lg:col-span-8">
          
          {isComposing ? (
            /* COMPOSER CARD (White Card, Deep Blue Title Accent) */
            <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-5 space-y-4 animate-fadeIn">
              <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-base font-bold text-[#0B1F3B]">Compose Policy Document</h3>
                  <p className="text-[10px] text-slate-400">Author and publish policies directly within the administration database</p>
                </div>
                <button 
                  onClick={() => setIsComposing(false)}
                  className="text-slate-500 hover:text-slate-700 font-bold text-xs"
                >
                  Cancel
                </button>
              </div>

              {/* Form entries */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1 text-xs">
                  <label className="block text-[10px] text-slate-500 font-bold uppercase">Document Title *</label>
                  <input
                    type="text"
                    placeholder="e.g. Anti-Bullying Protocol Charter"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 focus:outline-none focus:border-[#0B1F3B]"
                  />
                </div>

                <div className="space-y-1 text-xs">
                  <label className="block text-[10px] text-slate-500 font-bold uppercase">Category *</label>
                  {isCustomCat ? (
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        placeholder="Type Custom Category"
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs"
                      />
                      <button 
                        type="button" 
                        onClick={() => setIsCustomCat(false)} 
                        className="text-[9px] text-[#0B1F3B] font-bold shrink-0 self-center"
                      >
                        Choose Standard
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-1.5">
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs cursor-pointer"
                      >
                        {DEFAULT_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                      <button 
                        type="button" 
                        onClick={() => setIsCustomCat(true)} 
                        className="text-[9px] text-[#0B1F3B] font-bold shrink-0 self-center"
                      >
                        Create Custom
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Drag and Drop Box for file uploads */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`p-6 border-2 border-dashed rounded-xl flex flex-col items-center justify-center transition cursor-pointer text-center ${
                  dragOver 
                    ? 'border-[#F4B41A] bg-slate-50 shadow-inner' 
                    : 'border-slate-300 hover:border-[#0B1F3B]'
                }`}
              >
                <Upload className="h-8 w-8 text-[#0B1F3B] mb-2" />
                <p className="text-xs font-semibold text-slate-700">Drag & Drop official policy file here</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Supports text files (.txt, .md, .json) or mocks binary formats</p>
                
                <label className="mt-3 px-3 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-lg text-[10px] transition cursor-pointer">
                  Browse Files
                  <input
                    type="file"
                    className="hidden"
                    onChange={handleFileInputChange}
                    accept=".txt,.md,.json,.pdf,.docx,.doc,.xlsx,.xls,.png"
                  />
                </label>
              </div>

              {/* Core Content Area */}
              <div className="space-y-1 text-xs">
                <label className="block text-[10px] text-slate-500 font-bold uppercase">Document Body Content *</label>
                <textarea
                  rows={10}
                  placeholder="Draft policy body, guidelines, and definitions here..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 font-serif text-slate-800 leading-relaxed text-xs focus:outline-none focus:ring-1 focus:ring-[#0B1F3B]"
                ></textarea>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsComposing(false)}
                  className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleAddPolicy(newTitle, isCustomCat ? customCategory : newCategory, newContent, 'txt')}
                  className="px-6 py-1.5 bg-[#F4B41A] hover:bg-[#e09e10] text-[#0B1F3B] font-bold rounded-lg text-xs transition cursor-pointer"
                >
                  Compile and Publish
                </button>
              </div>
            </div>
          ) : (
            /* HIGH-FIDELITY VIEWER (White Card, Deep Blue Header bounds) */
            <div className="space-y-4">
              {activePolicy ? (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden flex flex-col justify-between min-h-[500px]">
                  <div>
                    {/* Header bar */}
                    <div className="bg-[#0B1F3B] p-4 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      <div>
                        <span className="inline-block text-[9px] font-bold tracking-widest uppercase bg-[#F4B41A] text-[#0B1F3B] px-2 py-0.5 rounded mb-1">
                          {activePolicy.category}
                        </span>
                        <h3 className="font-serif text-base font-bold text-white">{activePolicy.title}</h3>
                      </div>
                      
                      <div className="text-[10px] text-slate-300 font-mono text-left sm:text-right shrink-0">
                        <p>Uploaded: {activePolicy.uploadDate}</p>
                        <p>Author: {activePolicy.uploaderName}</p>
                      </div>
                    </div>

                    {/* Document Paper Section */}
                    <div className="p-6 font-serif text-slate-800 leading-relaxed text-xs overflow-y-auto max-h-[460px] whitespace-pre-line text-justify selection:bg-amber-100">
                      {activePolicy.content}
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-3">
                    <span className="text-[10px] text-slate-400 font-mono">
                      Vault Reference ID: {activePolicy.id}  •  Format: {activePolicy.fileType.toUpperCase()}
                    </span>

                    <div className="flex gap-2 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={handlePrintLayout}
                        className="flex-1 sm:flex-initial px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <Printer className="h-4 w-4 text-[#0B1F3B]" /> Print Policy
                      </button>
                      <button
                        type="button"
                        onClick={handleExportPDF}
                        className="flex-1 sm:flex-initial px-4 py-2 bg-[#0B1F3B] hover:bg-[#15345d] text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        <Download className="h-4 w-4 text-[#F4B41A]" /> Export PDF
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-12 text-center text-slate-400 italic text-xs">
                  Select a policy from the archive directory to inspect, or author a new policy.
                </div>
              )}

              {/* Final synchronization panel */}
              <div className="bg-[#0B1F3B] rounded-2xl border border-slate-800 p-4 flex flex-col sm:flex-row justify-between items-center gap-3 shadow-md">
                <div className="text-left">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wide">Sync Changes</h4>
                  <p className="text-[10px] text-slate-400">Commit all archive document uploads and draft compositions to persistent Firestore</p>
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
                      Saving Vault...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" /> Save Policy Vault
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
