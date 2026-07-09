import React, { useState } from 'react';
import { Search, Briefcase, Plus, Edit2, Trash, Mail, Phone, Clock, FileText, X } from 'lucide-react';
import { Teacher } from '../types';

interface TeacherModuleProps {
  teachers: Teacher[];
  onAddTeacher: (teacher: any) => void;
  onEditTeacher: (teacher: Teacher) => void;
  onDeleteTeacher: (id: string) => void;
}

export default function TeacherModule({
  teachers,
  onAddTeacher,
  onEditTeacher,
  onDeleteTeacher
}: TeacherModuleProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [formTeacher, setFormTeacher] = useState({
    name: '',
    email: '',
    phone: '',
    department: 'Mathematics',
    subjects: '',
    qualifications: '',
    employmentStatus: 'Full-Time' as const,
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop'
  });

  const departments = ['All', 'Mathematics', 'Science', 'Humanities & English', 'Arts & Music', 'Languages'];

  const filteredTeachers = teachers.filter(teacher => {
    const matchesSearch = teacher.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          teacher.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          teacher.employeeNo.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = deptFilter === 'All' || teacher.department === deptFilter;
    return matchesSearch && matchesDept;
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddTeacher({
      name: formTeacher.name,
      email: formTeacher.email,
      phone: formTeacher.phone,
      department: formTeacher.department,
      subjects: formTeacher.subjects.split(',').map(s => s.trim()),
      classIds: [],
      qualifications: formTeacher.qualifications.split(',').map(q => q.trim()),
      employmentStatus: formTeacher.employmentStatus,
      hireDate: new Date().toISOString().split('T')[0],
      avatarUrl: formTeacher.avatarUrl
    });
    setIsAddDrawerOpen(false);
    setFormTeacher({
      name: '',
      email: '',
      phone: '',
      department: 'Mathematics',
      subjects: '',
      qualifications: '',
      employmentStatus: 'Full-Time',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop'
    });
  };

  return (
    <div className="space-y-6" id="teacher-module-container">
      
      {selectedTeacher ? (
        <div className="bg-navy-800 border border-navy-600 rounded-2xl p-6">
          <button
            onClick={() => setSelectedTeacher(null)}
            className="mb-4 text-xs text-gold-400 hover:text-gold-500 font-semibold cursor-pointer"
          >
            ← Back to Teachers Directory
          </button>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Bio Card */}
            <div className="bg-navy-900/40 border border-navy-600/40 p-5 rounded-xl flex flex-col items-center text-center">
              <img
                src={selectedTeacher.avatarUrl}
                alt={selectedTeacher.name}
                referrerPolicy="no-referrer"
                className="h-24 w-24 rounded-full object-cover border-2 border-gold-400"
              />
              <h3 className="font-serif text-xl font-bold text-white mt-4">{selectedTeacher.name}</h3>
              <p className="text-xs text-gold-400 font-mono mt-1">{selectedTeacher.employeeNo}</p>
              <span className="text-[10px] uppercase font-bold bg-navy-700 text-slate-300 border border-navy-600 px-3 py-1 rounded-full mt-3">
                {selectedTeacher.employmentStatus} Staff
              </span>

              <div className="w-full border-t border-navy-600/40 mt-5 pt-4 space-y-2.5 text-xs text-slate-300 text-left">
                <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-slate-400" /> {selectedTeacher.email}</p>
                <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-400" /> {selectedTeacher.phone}</p>
                <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-slate-400" /> Hired on {selectedTeacher.hireDate}</p>
              </div>
            </div>

            {/* Teaching Info */}
            <div className="md:col-span-2 space-y-6">
              <div className="bg-navy-900/40 border border-navy-600/40 p-5 rounded-xl space-y-4">
                <h4 className="text-sm font-serif font-bold text-white border-b border-navy-600 pb-2">Academic Qualifications</h4>
                <ul className="list-disc pl-4 text-xs text-slate-300 space-y-1.5">
                  {selectedTeacher.qualifications.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-navy-900/40 border border-navy-600/40 p-5 rounded-xl space-y-4">
                <h4 className="text-sm font-serif font-bold text-white border-b border-navy-600 pb-2">Assigned Subject Courses</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedTeacher.subjects.map((sub, i) => (
                    <span key={i} className="px-3 py-1 bg-gold-400/10 border border-gold-400/20 text-gold-400 rounded-lg text-xs font-semibold">
                      {sub}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Controls */}
          <div className="bg-navy-800 border border-navy-600 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="relative w-full md:w-60">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search staff members..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-navy-950 border border-navy-600 rounded-xl py-2 pl-9 pr-4 text-xs text-white"
                />
              </div>

              <div className="flex items-center gap-1">
                <span className="text-[10px] text-slate-400 font-mono font-medium">DEPT:</span>
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="bg-navy-950 border border-navy-600 rounded-xl px-2.5 py-1.5 text-xs text-white cursor-pointer"
                >
                  {departments.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={() => setIsAddDrawerOpen(true)}
              className="px-4 py-2 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-400/10"
            >
              <Plus className="h-4 w-4" />
              Add Instructor
            </button>
          </div>

          {/* Directory Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTeachers.map(teacher => (
              <div 
                key={teacher.id} 
                className="bg-navy-800 border border-navy-600 rounded-2xl p-5 hover:border-gold-400/40 transition duration-300 flex flex-col justify-between"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={teacher.avatarUrl}
                      alt={teacher.name}
                      referrerPolicy="no-referrer"
                      className="h-12 w-12 rounded-full object-cover border border-navy-600"
                    />
                    <div>
                      <h4 className="font-serif font-bold text-white hover:text-gold-400 transition cursor-pointer" onClick={() => setSelectedTeacher(teacher)}>{teacher.name}</h4>
                      <span className="text-[10px] text-slate-400 font-mono">{teacher.employeeNo}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => onDeleteTeacher(teacher.id)}
                    className="p-1 text-slate-400 hover:text-red-400 rounded transition cursor-pointer"
                    title="Delete Account"
                  >
                    <Trash className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 border-t border-navy-600/40 pt-3 space-y-1.5 text-xs text-slate-300">
                  <p><strong className="text-slate-400">Dept:</strong> {teacher.department}</p>
                  <p className="truncate"><strong className="text-slate-400">Courses:</strong> {teacher.subjects.join(', ')}</p>
                </div>

                <button
                  onClick={() => setSelectedTeacher(teacher)}
                  className="mt-4 w-full py-2 bg-navy-900 hover:bg-navy-950 border border-navy-600 text-[11px] font-semibold text-gold-400 rounded-xl text-center cursor-pointer"
                >
                  View Profile details
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADD DRAWER */}
      {isAddDrawerOpen && (
        <div className="fixed inset-0 bg-navy-950/70 backdrop-blur-sm z-40 flex justify-end">
          <div className="w-96 md:w-[420px] bg-navy-900 border-l border-navy-600 h-full p-6 overflow-y-auto flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-navy-600 pb-3">
                <h3 className="font-serif text-lg font-bold text-white">Add New Instructor</h3>
                <button onClick={() => setIsAddDrawerOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1.5">Instructor Name *</label>
                  <input
                    type="text"
                    required
                    value={formTeacher.name}
                    onChange={(e) => setFormTeacher({ ...formTeacher, name: e.target.value })}
                    placeholder="e.g. Miss Ororo Munroe"
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1.5">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={formTeacher.email}
                      onChange={(e) => setFormTeacher({ ...formTeacher, email: e.target.value })}
                      placeholder="omunroe@edusphere.edu"
                      className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1.5">Phone Number *</label>
                    <input
                      type="text"
                      required
                      value={formTeacher.phone}
                      onChange={(e) => setFormTeacher({ ...formTeacher, phone: e.target.value })}
                      placeholder="+1 (555) 019-9922"
                      className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1.5">Academic Department</label>
                  <select
                    value={formTeacher.department}
                    onChange={(e) => setFormTeacher({ ...formTeacher, department: e.target.value })}
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white"
                  >
                    {departments.slice(1).map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1.5">Qualifications (comma separated) *</label>
                  <input
                    type="text"
                    required
                    value={formTeacher.qualifications}
                    onChange={(e) => setFormTeacher({ ...formTeacher, qualifications: e.target.value })}
                    placeholder="e.g. M.S. in Atmospheric Sciences, B.Ed"
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1.5">Subject Courses (comma separated) *</label>
                  <input
                    type="text"
                    required
                    value={formTeacher.subjects}
                    onChange={(e) => setFormTeacher({ ...formTeacher, subjects: e.target.value })}
                    placeholder="Meteorology, Climatology, Earth Science"
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-white"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-4 border-t border-navy-600">
                  <button
                    type="button"
                    onClick={() => setIsAddDrawerOpen(false)}
                    className="px-4 py-2 bg-navy-800 text-white rounded-xl text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold transition shadow-md shadow-gold-400/10"
                  >
                    Enroll Instructor
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
