import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell 
} from 'recharts';
import { 
  BarChart3, Users, Download, TrendingUp, Info, Award, FileSpreadsheet, CheckCircle, PieChart
} from 'lucide-react';
import { Student } from '../types';
import { jsPDF } from 'jspdf';

interface ReportsModuleProps {
  students: Student[];
  academicYear: string;
}

export default function ReportsModule({ students, academicYear }: ReportsModuleProps) {
  const [hideEmptyGrades, setHideEmptyGrades] = useState(false);
  const [activeBarIndex, setActiveBarIndex] = useState<number | null>(null);

  // Define standard grade levels in order
  const standardGradeLevels = [
    'Pre-K', 'Kindergarten',
    'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6',
    'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'
  ];

  // Process data for the chart
  const gradeDistribution = standardGradeLevels.map(grade => {
    const total = students.filter(s => s.gradeLevel === grade).length;
    const active = students.filter(s => s.gradeLevel === grade && s.status === 'Active').length;
    const inactive = total - active;
    return {
      grade,
      count: total,
      active,
      inactive
    };
  });

  // Filter out empty grades if the toggle is active
  const filteredChartData = hideEmptyGrades 
    ? gradeDistribution.filter(item => item.count > 0)
    : gradeDistribution;

  // Calculate statistics
  const totalStudents = students.length;
  const activeStudents = students.filter(s => s.status === 'Active').length;
  
  // Find highest enrollment grade
  const sortedByCount = [...gradeDistribution].sort((a, b) => b.count - a.count);
  const highestEnrollment = sortedByCount[0]?.count > 0 ? sortedByCount[0] : null;
  const lowestEnrollment = [...gradeDistribution]
    .filter(g => g.count > 0)
    .sort((a, b) => a.count - b.count)[0] || null;

  // PDF Download of the reports summary
  const downloadReportPdf = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(10, 19, 48);
    doc.rect(0, 0, 210, 25, 'F');
    doc.setFillColor(244, 194, 76);
    doc.rect(0, 25, 210, 2, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('EDUSPHERE ACADEMY - GRADE ENROLLMENT DISTRIBUTION', 15, 15);
    doc.setFontSize(8);
    doc.setFont('Helvetica', 'normal');
    doc.text(`Academic Year: ${academicYear} | Report Generated on: ${new Date().toLocaleString()}`, 15, 21);

    // Summary Box
    doc.setFillColor(240, 244, 248);
    doc.rect(15, 35, 180, 26, 'F');
    doc.setTextColor(10, 19, 48);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('ACADEMIC ENROLLMENT METRICS SUMMARY', 20, 41);
    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Total Enrolled Students: ${totalStudents}`, 20, 48);
    doc.text(`Active Enrollment Status: ${activeStudents} Students (${totalStudents > 0 ? Math.round((activeStudents / totalStudents) * 100) : 0}% compliance rate)`, 20, 54);

    if (highestEnrollment) {
      doc.text(`Highest Enrolled Grade: ${highestEnrollment.grade} (${highestEnrollment.count} students)`, 115, 48);
    }
    if (lowestEnrollment) {
      doc.text(`Lowest Enrolled Grade: ${lowestEnrollment.grade} (${lowestEnrollment.count} students)`, 115, 54);
    }

    // Table Headers
    doc.setFillColor(10, 19, 48);
    doc.rect(15, 70, 180, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('Grade Level', 20, 75);
    doc.text('Total Enrollment', 85, 75);
    doc.text('Active Students', 130, 75);
    doc.text('Inactive Students', 165, 75);

    let currentY = 84;
    doc.setFont('Helvetica', 'normal');
    doc.setTextColor(10, 19, 48);
    
    gradeDistribution.forEach((item, idx) => {
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(15, currentY - 5, 180, 7, 'F');
      }
      doc.text(item.grade, 20, currentY);
      doc.text(item.count.toString(), 85, currentY);
      doc.text(item.active.toString(), 130, currentY);
      doc.text(item.inactive.toString(), 165, currentY);
      currentY += 7;
    });

    doc.setFont('Helvetica', 'italic');
    doc.setFontSize(8);
    doc.text('Certified Official Academic Records - EduSphere Core Registrar Console', 15, currentY + 15);

    doc.save(`Enrollment_Distribution_Report_${academicYear.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <div className="space-y-6" id="reports-module-container">
      
      {/* Overview Intro Banner */}
      <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 md:p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded bg-navy-700 text-gold-400">
                <BarChart3 className="h-4 w-4" />
              </div>
              <h3 className="text-lg font-serif font-bold text-white">Enrollment Reports & Analytics</h3>
            </div>
            <p className="text-xs text-slate-300 max-w-2xl">
              Track student distribution, analyze active school capacity across grade cohorts, and print academic registries for government compliance.
            </p>
          </div>

          <button
            onClick={downloadReportPdf}
            className="px-4 py-2 bg-gold-400 text-navy-950 hover:bg-gold-500 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-gold-400/10 self-stretch md:self-auto justify-center"
          >
            <Download className="h-4 w-4" />
            Download PDF Report
          </button>
        </div>
      </div>

      {/* Analytics statistics highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-navy-800 border border-navy-600 rounded-2xl p-4 flex items-center gap-4">
          <div className="p-3 bg-blue-400/10 text-blue-400 rounded-xl">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider">Total Enrollment</span>
            <p className="text-2xl font-bold text-white mt-0.5">{totalStudents}</p>
          </div>
        </div>

        <div className="bg-navy-800 border border-navy-600 rounded-2xl p-4 flex items-center gap-4">
          <div className="p-3 bg-emerald-400/10 text-emerald-400 rounded-xl">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider">Active Students</span>
            <p className="text-2xl font-bold text-emerald-400 mt-0.5">{activeStudents}</p>
          </div>
        </div>

        <div className="bg-navy-800 border border-navy-600 rounded-2xl p-4 flex items-center gap-4">
          <div className="p-3 bg-gold-400/10 text-gold-400 rounded-xl">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider">Peak Enrollment Cohort</span>
            <p className="text-lg font-bold text-white truncate mt-0.5">{highestEnrollment ? `${highestEnrollment.grade}` : 'N/A'}</p>
            <span className="text-[10px] text-slate-400">{highestEnrollment ? `${highestEnrollment.count} students` : '0 students'}</span>
          </div>
        </div>

        <div className="bg-navy-800 border border-navy-600 rounded-2xl p-4 flex items-center gap-4">
          <div className="p-3 bg-rose-400/10 text-rose-400 rounded-xl">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider">Min Enrollment Cohort</span>
            <p className="text-lg font-bold text-white truncate mt-0.5">{lowestEnrollment ? `${lowestEnrollment.grade}` : 'N/A'}</p>
            <span className="text-[10px] text-slate-400">{lowestEnrollment ? `${lowestEnrollment.count} students` : '0 students'}</span>
          </div>
        </div>

      </div>

      {/* Main Graphical Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recharts Bar Chart Card */}
        <div className="lg:col-span-2 bg-navy-800 border border-navy-600 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <PieChart className="h-4 w-4 text-gold-400" />
              <h3 className="text-base font-serif font-bold text-white">Enrollment Distribution Chart</h3>
            </div>
            
            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hideEmptyGrades}
                onChange={(e) => setHideEmptyGrades(e.target.checked)}
                className="rounded border-navy-600 text-gold-400 focus:ring-0 focus:ring-offset-0 cursor-pointer bg-navy-950 h-4 w-4"
              />
              <span>Hide Empty Grades</span>
            </label>
          </div>

          <div className="h-80 w-full bg-navy-950 rounded-xl p-4 border border-navy-600/30">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={filteredChartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                onMouseMove={(state) => {
                  if (state && state.activeTooltipIndex !== undefined) {
                    setActiveBarIndex(state.activeTooltipIndex);
                  } else {
                    setActiveBarIndex(null);
                  }
                }}
                onMouseLeave={() => setActiveBarIndex(null)}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                <XAxis 
                  dataKey="grade" 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                  allowDecimals={false}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-navy-900 border border-navy-600 p-3 rounded-xl shadow-xl text-xs space-y-1.5">
                          <p className="font-bold text-white border-b border-navy-600 pb-1">{data.grade}</p>
                          <p className="text-gold-400 font-medium">Total: {data.count} students</p>
                          <div className="text-[10px] text-slate-400 space-y-0.5">
                            <p>Active: {data.active}</p>
                            <p>Inactive: {data.inactive}</p>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar 
                  dataKey="count" 
                  radius={[6, 6, 0, 0]}
                  name="Enrolled Count"
                >
                  {filteredChartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={activeBarIndex === index ? '#F4C24C' : '#38bdf8'} 
                      opacity={activeBarIndex !== null && activeBarIndex !== index ? 0.6 : 1}
                      className="transition-all duration-200"
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="flex justify-center items-center gap-4 text-xs text-slate-400 pt-1">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-sky-400"></span>
              <span>Enrolled Students Count</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-gold-400"></span>
              <span>Selected Cohort Highlight</span>
            </div>
          </div>
        </div>

        {/* Grade cohorts details ledger */}
        <div className="bg-navy-800 border border-navy-600 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-navy-600/60 pb-2">
            <Info className="h-4 w-4 text-gold-400" />
            <h3 className="text-base font-serif font-bold text-white">Cohort Breakdown</h3>
          </div>

          <div className="space-y-2 max-h-76 overflow-y-auto pr-1">
            {gradeDistribution.map((item) => (
              <div 
                key={item.grade}
                className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition ${
                  item.count > 0 
                    ? 'bg-navy-900 border-navy-600/60 hover:border-gold-400/20' 
                    : 'bg-navy-900/30 border-navy-800/40 opacity-50'
                }`}
              >
                <div>
                  <h4 className="font-bold text-white">{item.grade}</h4>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                    <span>Active: {item.active}</span>
                    <span>•</span>
                    <span>Inactive: {item.inactive}</span>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-lg font-mono font-bold ${
                  item.count > 0 ? 'bg-gold-400/10 text-gold-400' : 'bg-navy-950 text-slate-500'
                }`}>
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
