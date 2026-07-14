import React, { useState } from 'react';
import { 
  Search, 
  Briefcase, 
  Plus, 
  Edit2, 
  Trash2, 
  Mail, 
  Phone, 
  Clock, 
  FileText, 
  X, 
  Eye, 
  CheckCircle, 
  AlertCircle,
  TrendingUp,
  UserCheck
} from 'lucide-react';
import { Teacher } from '../types';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip
} from 'recharts';

interface TeacherModuleProps {
  teachers: Teacher[];
  onAddTeacher: (teacher: any) => void;
  onEditTeacher: (teacher: Teacher) => void;
  onDeleteTeacher: (id: string) => void;
  onDeleteMultipleTeachers: (ids: string[]) => void;
}

export default function TeacherModule({
  teachers,
  onAddTeacher,
  onEditTeacher,
  onDeleteTeacher,
  onDeleteMultipleTeachers
}: TeacherModuleProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);

  // Bulk Deletion and Selection states
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const [formTeacher, setFormTeacher] = useState({
    name: '',
    email: '',
    phone: '',
    department: 'Mathematics',
    subjects: '',
    qualifications: '',
    employmentStatus: 'Full-Time' as 'Full-Time' | 'Part-Time' | 'Contract',
    role: 'Teacher' as 'Teacher' | 'Admin' | 'Support',
    status: 'Active' as 'Active' | 'On Leave' | 'Former',
    payrollStatus: 'Paid' as 'Paid' | 'Pending' | 'Processing',
    salary: 4500,
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=150&auto=format&fit=crop'
  });

  const departments = ['All', 'Mathematics', 'Science', 'Humanities & English', 'Arts & Music', 'Languages', 'Administration', 'Support Services'];
  const roles = ['All', 'Teacher', 'Admin', 'Support'];
  const statuses = ['All', 'Active', 'On Leave', 'Former'];

  const filteredTeachers = teachers.filter(teacher => {
    const matchesSearch = teacher.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          teacher.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          teacher.employeeNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          teacher.phone.includes(searchQuery);
    
    const matchesDept = deptFilter === 'All' || teacher.department === deptFilter;
    
    const tRole = (teacher as any).role || 'Teacher';
    const matchesRole = roleFilter === 'All' || tRole === roleFilter;

    const tStatus = (teacher as any).status || 'Active';
    const matchesStatus = statusFilter === 'All' || tStatus === statusFilter;

    return matchesSearch && matchesDept && matchesRole && matchesStatus;
  });

  const handleOpenAdd = () => {
    setEditingTeacher(null);
    setFormTeacher({
      name: '',
      email: '',
      phone: '',
      department: 'Mathematics',
      subjects: '',
      qualifications: '',
      employmentStatus: 'Full-Time',
      role: 'Teacher',
      status: 'Active',
      payrollStatus: 'Paid',
      salary: 4500,
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=150&auto=format&fit=crop'
    });
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (teacher: Teacher, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTeacher(teacher);
    setFormTeacher({
      name: teacher.name,
      email: teacher.email,
      phone: teacher.phone,
      department: teacher.department,
      subjects: teacher.subjects.join(', '),
      qualifications: teacher.qualifications.join(', '),
      employmentStatus: teacher.employmentStatus,
      role: (teacher as any).role || 'Teacher',
      status: (teacher as any).status || 'Active',
      payrollStatus: (teacher as any).payrollStatus || 'Paid',
      salary: (teacher as any).salary || 4500,
      avatarUrl: teacher.avatarUrl || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=150&auto=format&fit=crop'
    });
    setIsDrawerOpen(true);
  };

  const handleCheckboxChange = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    const shownIds = filteredTeachers.map(t => t.id);
    const allSelected = shownIds.every(id => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds(prev => prev.filter(id => !shownIds.includes(id)));
    } else {
      setSelectedIds(prev => {
        const union = new Set([...prev, ...shownIds]);
        return Array.from(union);
      });
    }
  };

  const handleBulkDelete = () => {
    if (deleteConfirmText === 'DELETE') {
      onDeleteMultipleTeachers(selectedIds);
      setSelectedIds([]);
      setShowConfirmModal(false);
      setDeleteConfirmText('');
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTeacher) {
      onEditTeacher({
        ...editingTeacher,
        name: formTeacher.name,
        email: formTeacher.email,
        phone: formTeacher.phone,
        department: formTeacher.department,
        subjects: formTeacher.subjects.split(',').map(s => s.trim()).filter(Boolean),
        qualifications: formTeacher.qualifications.split(',').map(q => q.trim()).filter(Boolean),
        employmentStatus: formTeacher.employmentStatus,
        role: formTeacher.role,
        status: formTeacher.status,
        payrollStatus: formTeacher.payrollStatus,
        salary: Number(formTeacher.salary)
      } as any);
    } else {
      onAddTeacher({
        name: formTeacher.name,
        email: formTeacher.email,
        phone: formTeacher.phone,
        department: formTeacher.department,
        subjects: formTeacher.subjects.split(',').map(s => s.trim()).filter(Boolean),
        classIds: [],
        qualifications: formTeacher.qualifications.split(',').map(q => q.trim()).filter(Boolean),
        employmentStatus: formTeacher.employmentStatus,
        role: formTeacher.role,
        status: formTeacher.status,
        payrollStatus: formTeacher.payrollStatus,
        salary: Number(formTeacher.salary),
        avatarUrl: formTeacher.avatarUrl
      });
    }
    setIsDrawerOpen(false);
  };

  const getWorkloadData = (teacher: Teacher) => {
    const subjects = teacher.subjects && teacher.subjects.length > 0 ? teacher.subjects : ['General Course'];
    const hash = teacher.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    const data = subjects.map((sub, idx) => {
      const hours = 8 + ((hash + idx * 7) % 10);
      return {
        subject: sub,
        'Weekly Hours': hours,
        'Prep Load': 5 + ((hash + idx * 3) % 6),
        'Grading Weight': 6 + ((hash + idx * 5) % 8),
      };
    });

    if (data.length < 3) {
      data.push({
        subject: 'Grading & Exams',
        'Weekly Hours': 6 + (hash % 5),
        'Prep Load': 4 + (hash % 4),
        'Grading Weight': 8 + (hash % 6),
      });
    }
    if (data.length < 3) {
      data.push({
        subject: 'Curriculum Prep',
        'Weekly Hours': 5 + (hash % 6),
        'Prep Load': 8 + (hash % 3),
        'Grading Weight': 3 + (hash % 4),
      });
    }
    if (data.length < 3) {
      data.push({
        subject: 'Student Mentorship',
        'Weekly Hours': 4 + (hash % 4),
        'Prep Load': 2 + (hash % 3),
        'Grading Weight': 2 + (hash % 2),
      });
    }

    return data;
  };

  return (
    <div className="space-y-6" id="teacher-module-container">
      
      {selectedTeacher ? (
        <div className="bg-navy-800 border border-navy-600 rounded-2xl p-6">
          <button
            onClick={() => setSelectedTeacher(null)}
            className="mb-4 text-xs text-gold-400 hover:text-gold-500 font-semibold cursor-pointer flex items-center gap-1.5"
          >
            ← Back to Staff Directory
          </button>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Bio Card */}
            <div className="bg-navy-900/40 border border-navy-600/40 p-5 rounded-xl flex flex-col items-center text-center">
              <img
                src={selectedTeacher.avatarUrl}
                alt={selectedTeacher.name}
                referrerPolicy="no-referrer"
                className="h-24 w-24 rounded-full object-cover border-2 border-gold-400 shadow-lg"
              />
              <h3 className="font-serif text-xl font-bold text-white mt-4">{selectedTeacher.name}</h3>
              <p className="text-xs text-gold-400 font-mono mt-1">{selectedTeacher.employeeNo}</p>
              
              <div className="flex gap-2 mt-3">
                <span className="text-[9px] uppercase font-bold bg-navy-700 text-slate-300 border border-navy-600 px-2.5 py-0.5 rounded-full">
                  {(selectedTeacher as any).role || 'Teacher'}
                </span>
                <span className={`text-[9px] uppercase font-bold px-2.5 py-0.5 rounded-full ${
                  ((selectedTeacher as any).status || 'Active') === 'Active' ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20' :
                  ((selectedTeacher as any).status || 'Active') === 'On Leave' ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20' :
                  'bg-red-400/10 text-red-400 border border-red-400/20'
                }`}>
                  {(selectedTeacher as any).status || 'Active'}
                </span>
              </div>

              <div className="w-full border-t border-navy-600/40 mt-5 pt-4 space-y-2.5 text-xs text-slate-300 text-left">
                <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-slate-400" /> {selectedTeacher.email}</p>
                <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-400" /> {selectedTeacher.phone}</p>
                <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-slate-400" /> Hired on {selectedTeacher.hireDate}</p>
                <p className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-slate-400" /> 
                  Salary Base: <strong className="text-white font-mono">${((selectedTeacher as any).salary || 4500).toLocaleString()}/mo</strong>
                </p>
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
                  {selectedTeacher.qualifications.length === 0 && (
                    <li className="text-slate-500 italic">No formal academic credentials registered.</li>
                  )}
                </ul>
              </div>

              <div className="bg-navy-900/40 border border-navy-600/40 p-5 rounded-xl space-y-4">
                <h4 className="text-sm font-serif font-bold text-white border-b border-navy-600 pb-2">Assigned Responsibilities & Courses</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedTeacher.subjects.map((sub, i) => (
                    <span key={i} className="px-3 py-1 bg-gold-400/10 border border-gold-400/20 text-gold-400 rounded-lg text-xs font-semibold">
                      {sub}
                    </span>
                  ))}
                  {selectedTeacher.subjects.length === 0 && (
                    <span className="text-slate-500 text-xs italic">No courses currently assigned.</span>
                  )}
                </div>
              </div>

              {/* Workload Analysis & Burnout Risk Radar Chart */}
              <div className="bg-navy-900/40 border border-navy-600/40 p-5 rounded-xl space-y-4 animate-fade-in" id="teacher-workload-radar-chart">
                <div className="flex items-center justify-between border-b border-navy-600 pb-2">
                  <h4 className="text-sm font-serif font-bold text-white flex items-center gap-1.5">
                    📊 Workload Distribution & Burnout Risk
                  </h4>
                  {(() => {
                    const data = getWorkloadData(selectedTeacher);
                    const totalHours = data.reduce((acc, curr) => acc + curr['Weekly Hours'] + curr['Prep Load'] + curr['Grading Weight'], 0);
                    let riskLabel = 'Low Risk';
                    let riskColor = 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20';
                    if (totalHours > 45) {
                      riskLabel = 'Extreme Risk';
                      riskColor = 'bg-rose-500/15 text-rose-400 border border-rose-500/30 animate-pulse';
                    } else if (totalHours > 35) {
                      riskLabel = 'Moderate Risk';
                      riskColor = 'bg-amber-400/10 text-amber-400 border border-amber-400/20';
                    }
                    return (
                      <span className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full ${riskColor}`}>
                        Burnout: {riskLabel}
                      </span>
                    );
                  })()}
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  Active monitoring of teacher time-allocation across direct class instruction, assessment grading, and lesson prep. Elevated values indicate high burnout potential.
                </p>

                {/* Recharts Radar Chart */}
                <div className="h-64 w-full flex items-center justify-center bg-navy-950/40 rounded-xl border border-navy-600/30 p-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={getWorkloadData(selectedTeacher)}>
                      <PolarGrid stroke="#1E293B" />
                      <PolarAngleAxis dataKey="subject" stroke="#94A3B8" fontSize={9} />
                      <PolarRadiusAxis stroke="#475569" fontSize={8} />
                      <Radar name="Weekly Hours" dataKey="Weekly Hours" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.25} />
                      <Radar name="Prep Load" dataKey="Prep Load" stroke="#F4B41A" fill="#F4B41A" fillOpacity={0.15} />
                      <Radar name="Grading Weight" dataKey="Grading Weight" stroke="#A855F7" fill="#A855F7" fillOpacity={0.15} />
                      <Tooltip contentStyle={{ backgroundColor: '#0B1F3B', borderColor: '#1E293B', borderRadius: '8px', fontSize: '10px', color: '#fff' }} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono">
                  <div className="p-1.5 bg-blue-500/5 rounded border border-blue-500/10">
                    <span className="block text-blue-400 font-bold">● CLASS HOURS</span>
                    <span className="text-white text-xs font-semibold">
                      {getWorkloadData(selectedTeacher).reduce((acc, curr) => acc + curr['Weekly Hours'], 0)} hrs/wk
                    </span>
                  </div>
                  <div className="p-1.5 bg-amber-500/5 rounded border border-amber-500/10">
                    <span className="block text-amber-400 font-bold">● PREP LOAD</span>
                    <span className="text-white text-xs font-semibold">
                      {getWorkloadData(selectedTeacher).reduce((acc, curr) => acc + curr['Prep Load'], 0)} hrs/wk
                    </span>
                  </div>
                  <div className="p-1.5 bg-purple-500/5 rounded border border-purple-500/10">
                    <span className="block text-purple-400 font-bold">● GRADING LOAD</span>
                    <span className="text-white text-xs font-semibold">
                      {getWorkloadData(selectedTeacher).reduce((acc, curr) => acc + curr['Grading Weight'], 0)} hrs/wk
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="bg-navy-800 border border-navy-600 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="relative w-full md:w-60">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search staff, ID, or phone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-navy-950 border border-navy-600 rounded-xl py-2 pl-9 pr-4 text-xs text-white"
                />
              </div>

              {/* Dept filter */}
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

              {/* Role Filter */}
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-slate-400 font-mono font-medium">ROLE:</span>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="bg-navy-950 border border-navy-600 rounded-xl px-2.5 py-1.5 text-xs text-white cursor-pointer"
                >
                  {roles.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-slate-400 font-mono font-medium">STATUS:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-navy-950 border border-navy-600 rounded-xl px-2.5 py-1.5 text-xs text-white cursor-pointer"
                >
                  {statuses.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {selectedIds.length > 0 && (
                <button
                  onClick={() => setShowConfirmModal(true)}
                  className="px-3 py-1.5 bg-red-400/15 border border-red-400/35 text-red-400 hover:bg-red-400/25 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Selected ({selectedIds.length})
                </button>
              )}
              <button
                onClick={handleOpenAdd}
                className="px-4 py-2 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-400/10"
              >
                <Plus className="h-4 w-4" />
                Add Staff Record
              </button>
            </div>
          </div>

          {/* Directory Table */}
          <div className="bg-navy-800 border border-navy-600 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-navy-900 text-slate-400 font-mono uppercase tracking-wider border-b border-navy-600">
                    <th className="p-4 w-10">
                      <input
                        type="checkbox"
                        onChange={handleSelectAll}
                        checked={selectedIds.length === filteredTeachers.length && filteredTeachers.length > 0}
                        className="rounded border-navy-600 text-gold-400 focus:ring-gold-400 cursor-pointer"
                      />
                    </th>
                    <th className="p-4">Staff ID</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Department</th>
                    <th className="p-4">Contact</th>
                    <th className="p-4">Payroll Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-600/30 text-white">
                  {filteredTeachers.map(teacher => {
                    const role = (teacher as any).role || 'Teacher';
                    const status = (teacher as any).status || 'Active';
                    const payrollStatus = (teacher as any).payrollStatus || 'Paid';
                    return (
                      <tr key={teacher.id} className="hover:bg-navy-750/30 transition duration-150">
                        <td className="p-4">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(teacher.id)}
                            onChange={() => handleCheckboxChange(teacher.id)}
                            className="rounded border-navy-600 text-gold-400 focus:ring-gold-400 cursor-pointer"
                          />
                        </td>
                        <td className="p-4 font-mono font-bold text-gold-400">{teacher.employeeNo}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={teacher.avatarUrl}
                              alt={teacher.name}
                              className="h-9 w-9 rounded-full object-cover border border-navy-600"
                            />
                            <div>
                              <p className="font-semibold text-white hover:text-gold-400 transition cursor-pointer" onClick={() => setSelectedTeacher(teacher)}>
                                {teacher.name}
                              </p>
                              <span className={`inline-block text-[9px] font-bold px-1.5 py-0.2 rounded-full mt-0.5 ${
                                status === 'Active' ? 'bg-emerald-400/15 text-emerald-400' :
                                status === 'On Leave' ? 'bg-amber-400/15 text-amber-400' : 'bg-red-400/15 text-red-400'
                              }`}>
                                {status}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="font-medium text-slate-200">{role}</span>
                        </td>
                        <td className="p-4 text-slate-300">{teacher.department}</td>
                        <td className="p-4">
                          <div className="space-y-0.5 text-slate-400">
                            <p className="flex items-center gap-1"><Mail className="h-3 w-3 text-slate-500" /> {teacher.email}</p>
                            <p className="flex items-center gap-1"><Phone className="h-3 w-3 text-slate-500" /> {teacher.phone}</p>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            payrollStatus === 'Paid' ? 'bg-emerald-400/15 text-emerald-400 border border-emerald-400/25' :
                            payrollStatus === 'Pending' ? 'bg-amber-400/15 text-amber-400 border border-amber-400/25' :
                            'bg-red-400/15 text-red-400 border border-red-400/25'
                          }`}>
                            {payrollStatus === 'Paid' ? <CheckCircle className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                            {payrollStatus}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedTeacher(teacher)}
                              className="p-1.5 bg-navy-900 border border-navy-600 rounded-lg hover:text-gold-400 text-slate-400 cursor-pointer transition"
                              title="View Profile"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={(e) => handleOpenEdit(teacher, e)}
                              className="p-1.5 bg-navy-900 border border-navy-600 rounded-lg hover:text-gold-400 text-slate-400 cursor-pointer transition"
                              title="Edit Record"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Are you sure you want to permanently delete ${teacher.name}?`)) {
                                  onDeleteTeacher(teacher.id);
                                }
                              }}
                              className="p-1.5 bg-navy-900 border border-navy-600 rounded-lg hover:text-red-400 text-slate-400 cursor-pointer transition"
                              title="Delete Record"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredTeachers.length === 0 && (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-slate-500 italic">
                        No staff members found matching search query and filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT DRAWER */}
      {isDrawerOpen && (
        <div className="fixed inset-0 bg-navy-950/70 backdrop-blur-sm z-40 flex justify-end">
          <div className="w-96 md:w-[440px] bg-navy-900 border-l border-navy-600 h-full p-6 overflow-y-auto flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-navy-600 pb-3">
                <h3 className="font-serif text-lg font-bold text-white">
                  {editingTeacher ? `Edit Staff Record` : `Enroll Staff Register`}
                </h3>
                <button onClick={() => setIsDrawerOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Staff Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formTeacher.name}
                    onChange={(e) => setFormTeacher({ ...formTeacher, name: e.target.value })}
                    placeholder="e.g. Ororo Munroe"
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1.5 font-medium">Email Address *</label>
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
                    <label className="block text-slate-400 mb-1.5 font-medium">Phone Number *</label>
                    <input
                      type="text"
                      required
                      value={formTeacher.phone}
                      onChange={(e) => setFormTeacher({ ...formTeacher, phone: e.target.value })}
                      placeholder="+1 (555) 123-4567"
                      className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1.5 font-medium">Department *</label>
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
                    <label className="block text-slate-400 mb-1.5 font-medium">Staff Role *</label>
                    <select
                      value={formTeacher.role}
                      onChange={(e) => setFormTeacher({ ...formTeacher, role: e.target.value as any })}
                      className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-gold-400 font-bold"
                    >
                      <option value="Teacher">Teacher / Instructor</option>
                      <option value="Admin">Admin Staff</option>
                      <option value="Support">Support Staff</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1.5 font-medium">Employment Type *</label>
                    <select
                      value={formTeacher.employmentStatus}
                      onChange={(e) => setFormTeacher({ ...formTeacher, employmentStatus: e.target.value as any })}
                      className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white"
                    >
                      <option value="Full-Time">Full-Time</option>
                      <option value="Part-Time">Part-Time</option>
                      <option value="Contract">Contract</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1.5 font-medium">Employment Status *</label>
                    <select
                      value={formTeacher.status}
                      onChange={(e) => setFormTeacher({ ...formTeacher, status: e.target.value as any })}
                      className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white"
                    >
                      <option value="Active">Active</option>
                      <option value="On Leave">On Leave</option>
                      <option value="Former">Former</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1.5 font-medium">Payroll Base Salary ($) *</label>
                    <input
                      type="number"
                      required
                      value={formTeacher.salary}
                      onChange={(e) => setFormTeacher({ ...formTeacher, salary: Number(e.target.value) })}
                      placeholder="4500"
                      className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1.5 font-medium">Payroll Payment Status *</label>
                    <select
                      value={formTeacher.payrollStatus}
                      onChange={(e) => setFormTeacher({ ...formTeacher, payrollStatus: e.target.value as any })}
                      className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3 py-2 text-white"
                    >
                      <option value="Paid">Paid</option>
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Qualifications (comma separated)</label>
                  <input
                    type="text"
                    value={formTeacher.qualifications}
                    onChange={(e) => setFormTeacher({ ...formTeacher, qualifications: e.target.value })}
                    placeholder="e.g. B.Ed, M.Sc in Mathematics"
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1.5 font-medium">Assigned Courses/Subjects (comma separated)</label>
                  <input
                    type="text"
                    value={formTeacher.subjects}
                    onChange={(e) => setFormTeacher({ ...formTeacher, subjects: e.target.value })}
                    placeholder="e.g. Calculus, Geometry"
                    className="w-full bg-navy-950 border border-navy-600 rounded-xl px-3.5 py-2 text-white"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-4 border-t border-navy-600">
                  <button
                    type="button"
                    onClick={() => setIsDrawerOpen(false)}
                    className="px-4 py-2 bg-navy-800 text-white rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold transition shadow-md shadow-gold-400/10 cursor-pointer"
                  >
                    {editingTeacher ? 'Save Changes' : 'Register Staff'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Delete Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-navy-900 border border-navy-600 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <h3 className="font-serif text-lg font-bold text-white">Confirm Permanent Removal</h3>
            <p className="text-xs text-slate-300">
              This will permanently remove <strong>{selectedIds.length}</strong> selected staff members from directory registers.
            </p>
            <p className="text-xs text-red-400 font-semibold uppercase font-mono">
              Type DELETE to confirm:
            </p>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="Type DELETE"
              className="w-full bg-navy-950 border border-navy-600 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-red-400 font-mono"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setShowConfirmModal(false);
                  setDeleteConfirmText('');
                }}
                className="px-4 py-2 bg-navy-800 hover:bg-navy-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleBulkDelete}
                disabled={deleteConfirmText !== 'DELETE'}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white disabled:opacity-40 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
