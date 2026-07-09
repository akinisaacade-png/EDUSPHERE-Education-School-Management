import React from 'react';
import { Users, Briefcase, GraduationCap, Percent, BadgeDollarSign, TrendingUp, TrendingDown } from 'lucide-react';

interface MetricCardsProps {
  totalStudents: number;
  totalTeachers: number;
  totalFeesCollected: number;
  attendanceRate: number;
}

export default function MetricCards({ 
  totalStudents, 
  totalTeachers, 
  totalFeesCollected, 
  attendanceRate 
}: MetricCardsProps) {
  
  const stats = [
    {
      label: 'TOTAL ENROLLMENT',
      value: totalStudents.toLocaleString(),
      icon: Users,
      delta: '▲ 4.2%',
      isPositive: true,
      desc: 'Active students G1-12'
    },
    {
      label: 'TEACHING STAFF',
      value: totalTeachers.toString(),
      icon: Briefcase,
      delta: '▲ 2 new',
      isPositive: true,
      desc: 'Highly qualified educators'
    },
    {
      label: 'FEES COLLECTED',
      value: `$${(totalFeesCollected / 1000).toFixed(1)}k`,
      icon: BadgeDollarSign,
      delta: '▲ 14.8%',
      isPositive: true,
      desc: 'Term 1 collection rate'
    },
    {
      label: 'ATTENDANCE RATE',
      value: `${attendanceRate.toFixed(1)}%`,
      icon: Percent,
      delta: '▼ 0.3%',
      isPositive: false,
      desc: 'Term 1 daily average'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" id="metric-cards-container">
      {stats.map((stat, i) => {
        const IconComponent = stat.icon;

        return (
          <div 
            key={i} 
            className="bg-navy-800 border border-navy-600 rounded-2xl p-5 hover:border-gold-400/40 hover:shadow-lg transition-all duration-300"
            id={`stat-card-${i}`}
          >
            <div className="flex items-center justify-between">
              {/* Gold tinted circle chip */}
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-400/10 border border-gold-400/20 text-gold-400">
                <IconComponent className="h-5 w-5" />
              </div>
              
              {/* Delta badges */}
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                stat.isPositive 
                  ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-400/20' 
                  : 'bg-red-400/10 text-red-400 border border-red-400/20'
              }`}>
                {stat.delta}
              </span>
            </div>

            <div className="mt-4">
              <span className="text-[10px] text-slate-400 font-mono tracking-wider block uppercase">
                {stat.label}
              </span>
              <h2 className="text-3xl font-serif font-bold text-white tracking-tight mt-1 font-mono">
                {stat.value}
              </h2>
              <p className="text-[11px] text-slate-400 mt-1.5 leading-none">
                {stat.desc}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
