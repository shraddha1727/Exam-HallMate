import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Student } from '../types';
import { fetchPaginatedStudentsApi } from '../services/students';
import { ArrowLeft, ChevronLeft, ChevronRight, Search, GraduationCap } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSort, faSortUp, faSortDown } from '@fortawesome/free-solid-svg-icons';
import EmptyState from './EmptyState';

// Custom hook for debouncing
function useDebounce(value: string, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

interface StudentsTableProps {
  onBack: () => void;
  selectedDepartment: string;
  selectedSemester: string;
}

const StudentsTable: React.FC<StudentsTableProps> = ({ onBack, selectedDepartment, selectedSemester }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);

  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);

  useEffect(() => {
    const fetchStudents = async () => {
      if (!selectedDepartment || !selectedSemester) return;

      setLoading(true);
      setError(null);
      try {
        const data = await fetchPaginatedStudentsApi(selectedDepartment, selectedSemester, currentPage, debouncedSearchTerm);
        setStudents(data.students);
        setTotalPages(data.totalPages);
        setTotalRecords(data.totalRecords);
      } catch (err) {
        setError('Failed to load students.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, [selectedDepartment, selectedSemester, currentPage, debouncedSearchTerm]);

  // Reset to page 1 whenever search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm]);

  const sortedStudents = useMemo(() => {
    if (!sortColumn || students.length === 0) {
      return students;
    }
    const sortableStudents = [...students];
    sortableStudents.sort((a, b) => {
      const aValue = (a as any)[sortColumn];
      const bValue = (b as any)[sortColumn];

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc'
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === 'asc'
          ? aValue - bValue
          : bValue - aValue;
      }
      return 0;
    });
    return sortableStudents;
  }, [students, sortColumn, sortDirection]);

  const handleSelectAll = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const allIds = sortedStudents.map(student => student.enrollNo);
      setSelectedStudentIds(allIds);
    } else {
      setSelectedStudentIds([]);
    }
  }, [sortedStudents]);

  const handleSelectStudent = useCallback((enrollNo: string, event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedStudentIds(prev => [...prev, enrollNo]);
    } else {
      setSelectedStudentIds(prev => prev.filter(id => id !== enrollNo));
    }
  }, []);

  const handleSort = useCallback((column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  }, [sortColumn, sortDirection]);

  const getSortIcon = (column: string) => {
    if (sortColumn !== column) {
      return faSort;
    }
    return sortDirection === 'asc' ? faSortUp : faSortDown;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center mb-6">
        <button
          onClick={onBack}
          className="mr-4 p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-violet-600 hover:border-violet-200 hover:bg-violet-50 transition-all duration-200 shadow-sm"
          aria-label="Back to Semesters"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">
            Student List
          </h2>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
            <span className="bg-white border text-xs font-bold border-slate-200 px-2 py-0.5 rounded-full">{selectedDepartment}</span>
            <ChevronRight className="w-3 h-3 text-slate-300" />
            <span className="bg-white border text-xs font-bold border-slate-200 px-2 py-0.5 rounded-full">Semester {selectedSemester}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
        <div className="relative w-full sm:w-1/3 group">
          <input
            type="text"
            placeholder="Search by name or enrollment no..."
            className="input-field pl-10 focus:ring-violet-500/20"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-violet-500 transition-colors" />
        </div>
        <div className="bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">Total Records</span>
          <span className="font-black text-slate-800">{totalRecords}</span>
        </div>
      </div>

      <div className="card-base overflow-hidden border border-slate-200/60 shadow-lg">
        <div className="overflow-x-auto relative" style={{ maxHeight: 'calc(100vh - 300px)' }}>
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50/80 backdrop-blur-sm sticky top-0 z-10">
              <tr>
                <th scope="col" className="table-header w-12 text-center py-4 pl-4 sticky left-0 bg-slate-50/80 backdrop-blur-sm z-20">
                  <input
                    type="checkbox"
                    className="form-checkbox h-4 w-4 text-violet-600 rounded border-gray-300 focus:ring-violet-500/50"
                    onChange={handleSelectAll}
                    checked={sortedStudents.length > 0 && selectedStudentIds.length === sortedStudents.length}
                  />
                </th>
                {[{ key: 'enrollNo', label: 'Enrollment No.' }, { key: 'name', label: 'Name' }, { key: 'branch', label: 'Branch' }, { key: 'semester', label: 'Semester' }, { key: 'batch', label: 'Batch' }].map(column => (
                  <th
                    key={column.key}
                    scope="col"
                    className="table-header cursor-pointer select-none group py-4 px-6 text-[10px] font-bold uppercase tracking-wider text-slate-500"
                    onClick={() => handleSort(column.key)}
                  >
                    <div className="flex items-center">
                      {column.label}
                      <FontAwesomeIcon icon={getSortIcon(column.key)} className="ml-2 w-3 h-3 text-slate-300 group-hover:text-violet-500 transition-colors" />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white/50 divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-24">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600 mb-2"></div>
                      <p className="text-slate-400 text-sm font-medium">Loading records...</p>
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-rose-500 font-medium bg-rose-50/10">{error}</td>
                </tr>
              ) : sortedStudents.length > 0 ? (
                sortedStudents.map((student) => (
                  <tr key={student.enrollNo} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800 text-center pl-4  border-r border-transparent group-hover:border-slate-100 sticky left-0 bg-white/40 group-hover:bg-slate-50/80 backdrop-blur-sm z-10 transition-colors">
                      <input
                        type="checkbox"
                        className="form-checkbox h-4 w-4 text-violet-600 rounded border-gray-300 focus:ring-violet-500/50"
                        onChange={(e) => handleSelectStudent(student.enrollNo, e)}
                        checked={selectedStudentIds.includes(student.enrollNo)}
                      />
                    </td>
                    <td className="table-cell font-mono font-bold text-slate-500 text-xs">{student.enrollNo}</td>
                    <td className="table-cell">
                      <div className="flex items-center">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center mr-3 text-slate-400 group-hover:bg-violet-100 group-hover:text-violet-600 transition-colors">
                          <GraduationCap className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-slate-700">{student.name}</span>
                      </div>
                    </td>
                    <td className="table-cell text-xs font-bold text-slate-500">{student.branch}</td>
                    <td className="table-cell">
                      <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-[10px] font-bold border border-slate-200">
                        Sem {student.semester}
                      </span>
                    </td>
                    <td className="table-cell text-xs text-slate-500">{student.batch}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-8">
                    <EmptyState
                      title="No Students Found"
                      description="Try adjusting your search terms or filters."
                      icon={GraduationCap}
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="bg-white/60 backdrop-blur-md px-4 py-3 flex items-center justify-between border border-slate-200 rounded-xl shadow-sm mt-4">
          {/* Pagination controls remains similar but ensure consistent styling */}
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
              disabled={currentPage === 1 || loading}
              className="relative inline-flex items-center px-4 py-2 border border-slate-200 text-sm font-medium rounded-lg text-slate-700 bg-white hover:bg-slate-50"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages || loading}
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-slate-200 text-sm font-medium rounded-lg text-slate-700 bg-white hover:bg-slate-50"
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              Showing page <span className="font-bold text-slate-800">{currentPage}</span> of <span className="font-bold text-slate-800">{totalPages}</span>
            </p>
            <div>
              <nav className="relative z-0 inline-flex shadow-sm space-x-2" aria-label="Pagination">
                <button
                  onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                  disabled={currentPage === 1 || loading}
                  className="relative inline-flex items-center px-2 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-50 transition-colors"
                >
                  <span className="sr-only">Previous</span>
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>

                <div className="flex items-center space-x-1">
                  {[...Array(Math.min(5, totalPages))].map((_, index) => {
                    const pageNum = index + 1;
                    // Ideally we'd have better logic for large page numbers
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        disabled={loading}
                        className={`relative inline-flex items-center px-3.5 py-2 border text-sm font-bold rounded-lg transition-all ${currentPage === pageNum
                          ? 'z-10 bg-violet-600 border-violet-600 text-white shadow-md shadow-violet-200'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                          }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                  disabled={currentPage === totalPages || loading}
                  className="relative inline-flex items-center px-2 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-50 transition-colors"
                >
                  <span className="sr-only">Next</span>
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentsTable;
