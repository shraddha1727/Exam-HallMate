import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { fetchStudentStatsApi } from '../services/students';
import DepartmentGrid, { DepartmentStat } from '../components/DepartmentGrid';
import SemesterGrid from '../components/SemesterGrid';
import StudentsTable from '../components/StudentsTable';
import BulkImportControls from '../components/BulkImportControls';
import { Users, GraduationCap, ArrowLeft } from 'lucide-react';

type ViewState = 'departments' | 'semesters' | 'table';

const StudentsPage: React.FC = () => {
  const [departmentStats, setDepartmentStats] = useState<DepartmentStat[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [view, setView] = useState<ViewState>('departments');
  const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      const statsData = await fetchStudentStatsApi();
      setDepartmentStats(statsData);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch student stats:', err);
      setError('Failed to load student statistics. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const handleSelectDepartment = useCallback((departmentName: string) => {
    setSelectedDepartment(departmentName);
    setView('semesters');
  }, []);

  const handleSelectSemester = useCallback((semester: string) => {
    setSelectedSemester(semester);
    setView('table');
  }, []);


  const handleBackToDepartments = useCallback(() => {
    setSelectedDepartment(null);
    setView('departments');
  }, []);

  const handleBackToSemesters = useCallback(() => {
    setView('semesters');
  }, []);

  const selectedDepartmentData = useMemo(() => {
    return departmentStats.find(dept => dept.name === selectedDepartment);
  }, [departmentStats, selectedDepartment]);

  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col justify-center items-center h-96 text-slate-500">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600 mb-4"></div>
          <p className="font-semibold">Loading student data...</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex justify-center items-center h-64 text-rose-600 bg-rose-50 rounded-2xl border border-rose-200">
          <p className="font-bold">{error}</p>
        </div>
      );
    }

    switch (view) {
      case 'departments':
        return <DepartmentGrid departmentStats={departmentStats} onSelectDepartment={handleSelectDepartment} />;
      case 'semesters':
        return selectedDepartmentData && (
          <SemesterGrid
            semesters={selectedDepartmentData.semesters}
            selectedDepartment={selectedDepartmentData.name}
            onSelectSemester={handleSelectSemester}
            onBack={handleBackToDepartments}
          />
        );
      case 'table':
        return selectedDepartment && selectedSemester && (
          <StudentsTable
            onBack={handleBackToSemesters}
            selectedDepartment={selectedDepartment}
            selectedSemester={selectedSemester}
          />
        );
      default:
        return null;
    }
  }

  return (
    <div className="page-container space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Student Directory</h1>
          <p className="text-slate-400 font-medium">Manage student enrollment and batch details.</p>
        </div>
        <div className="flex gap-2">
          {view !== 'departments' && (
            <button onClick={view === 'semesters' ? handleBackToDepartments : handleBackToSemesters} className="btn-secondary">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </button>
          )}
        </div>
      </div>

      <div className="card-base p-6 bg-white/60 backdrop-blur-xl border-white/60 relative overflow-hidden">
        {/* Background Decoration */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 mb-8 pb-8 border-b border-slate-200/50">
          <BulkImportControls onImportSuccess={fetchStats} />
        </div>

        <div className="relative z-10 min-h-[400px]">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default StudentsPage;
