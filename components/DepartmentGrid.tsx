import React from 'react';

// This interface should match the structure from the /api/students/stats endpoint
export interface DepartmentStat {
  name: string;
  count: number;
  semesters: { semester: string, count: number }[];
}

interface DepartmentGridProps {
  departmentStats: DepartmentStat[];
  onSelectDepartment: (departmentName: string) => void;
}

const DepartmentGrid: React.FC<DepartmentGridProps> = ({ departmentStats, onSelectDepartment }) => {


  if (!departmentStats || departmentStats.length === 0) {
    return (
      <div className="p-8 text-center text-slate-500 bg-white/40 rounded-xl border border-dashed border-slate-300">
        <p>No student data found. Please import students to see department statistics.</p>
      </div>
    )
  }

  return (
    <div className="p-2">
      <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Departments</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {departmentStats.map(dept => (
          <div
            key={dept.name}
            className="group relative overflow-hidden bg-white/70 backdrop-blur-md border border-slate-200/60 rounded-2xl p-6 cursor-pointer hover:shadow-glow hover:border-violet-300 transition-all duration-300 hover:-translate-y-1"
            onClick={() => onSelectDepartment(dept.name)}
          >
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              {/* Placeholder for icon, could be dynamic based on dept name */}
              <div className="w-16 h-16 rounded-full bg-slate-900"></div>
            </div>

            <h3 className="text-xl font-black text-slate-800 mb-2 group-hover:text-violet-700 transition-colors">{dept.name}</h3>
            <p className="text-xs font-semibold text-slate-500">
              Total Students: <span className="text-slate-800 font-bold ml-1 text-sm bg-slate-100 px-2 py-0.5 rounded-full">{dept.count}</span>
            </p>

            <div className="mt-4 pt-4 border-t border-slate-100/50 flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{dept.semesters.length} Semesters</span>
              <span className="w-6 h-6 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-violet-600 group-hover:text-white transition-all">→</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DepartmentGrid;
