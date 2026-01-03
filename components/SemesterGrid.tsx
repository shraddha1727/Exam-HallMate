import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface Semester {
  semester: string;
  count: number;
}

interface SemesterGridProps {
  semesters: Semester[];
  selectedDepartment: string;
  onSelectSemester: (semester: string) => void;
  onBack: () => void;
}

const SemesterGrid: React.FC<SemesterGridProps> = ({ semesters, selectedDepartment, onSelectSemester, onBack }) => {


  // Sort semesters numerically
  const sortedSemesters = [...semesters].sort((a, b) => parseInt(a.semester) - parseInt(b.semester));

  return (
    <div className="p-2">
      <div className="flex items-center mb-6">
        <h2 className="text-xl font-bold text-slate-800">
          <span className="text-slate-400 font-medium text-sm uppercase tracking-wide mr-2">Department:</span>
          {selectedDepartment}
        </h2>
      </div>

      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Select Semester</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {sortedSemesters.map(({ semester, count }) => (
          <div
            key={semester}
            className="group card-base border-transparent hover:border-violet-200 hover:shadow-glow bg-gradient-to-br from-slate-50 to-white hover:from-violet-50 hover:to-white p-6 flex flex-col items-center justify-center cursor-pointer transition-all duration-300"
            onClick={() => onSelectSemester(semester)}
          >
            <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300 border border-slate-100 group-hover:border-violet-100">
              <span className="text-lg font-black text-slate-700 group-hover:text-violet-600">{semester}</span>
            </div>
            <div className="text-sm font-bold text-slate-700 group-hover:text-violet-700">Semester {semester}</div>
            <div className="text-[10px] font-medium text-slate-400 mt-1 bg-white px-2 py-0.5 rounded-full shadow-sm">{count} Students</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SemesterGrid;
