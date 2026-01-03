import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Exam } from '../types';
import { fetchExamsApi, bulkUpsertExamsApi, deleteExamApi, saveExamApi } from '../services/exams';
import { parseCSV } from '../utils/csvParser';
import Alert from '../components/Alert';
import { Calendar, Clock, Download, Trash2, Plus, Edit2, Search, Filter } from 'lucide-react';
import SkeletonLoader from '../components/SkeletonLoader';
import EmptyState from '../components/EmptyState';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSort, faSortUp, faSortDown, faSpinner } from '@fortawesome/free-solid-svg-icons';

const Exams: React.FC = () => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [loading, setLoading] = useState(true);

  // Sorting State
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [selectedExamIds, setSelectedExamIds] = useState<string[]>([]);

  // Modal State
  const [isEditing, setIsEditing] = useState(false);
  const [currentExam, setCurrentExam] = useState<Partial<Exam>>({});

  useEffect(() => {
    loadExams();
  }, []);

  const loadExams = async () => {
    try {
      setLoading(true);
      const data = await fetchExamsApi();
      setExams(data);
    } catch (error) {
      setMessage({ type: 'error', message: 'Failed to load exams from server.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSort = useCallback((column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  }, [sortColumn, sortDirection]);

  const sortedExams = useMemo(() => {
    if (!sortColumn || exams.length === 0) {
      return exams;
    }
    const sortableExams = [...exams];
    sortableExams.sort((a, b) => {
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
      // Special handling for 'branch' which is an array
      if (sortColumn === 'branch') {
        const aBranch = (a.branch || []).join(', ');
        const bBranch = (b.branch || []).join(', ');
        return sortDirection === 'asc'
          ? aBranch.localeCompare(bBranch)
          : bBranch.localeCompare(aBranch);
      }
      return 0;
    });
    return sortableExams;
  }, [exams, sortColumn, sortDirection]);

  const getSortIcon = (column: string) => {
    if (sortColumn !== column) {
      return faSort;
    }
    return sortDirection === 'asc' ? faSortUp : faSortDown;
  };

  const handleSelectAll = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const allIds = sortedExams.map(exam => exam.id);
      setSelectedExamIds(allIds);
    } else {
      setSelectedExamIds([]);
    }
  }, [sortedExams]);

  const handleSelectExam = useCallback((examId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedExamIds(prev => [...prev, examId]);
    } else {
      setSelectedExamIds(prev => prev.filter(id => id !== examId));
    }
  }, []);

  const handleTimetableUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const data = await parseCSV(file);
      const newExams: Exam[] = [];

      data.forEach((row: any, i: number) => {
        const branches = row.branch ? row.branch.split(',').map((b: string) => b.trim()) : [];
        if (branches.length && row.subjectCode && row.examDate) {
          newExams.push({
            id: `${row.subjectCode}-${row.examDate}-${i}`, // Deterministic ID
            subjectCode: row.subjectCode,
            subjectName: row.subjectName || 'Unknown Subject',
            examDate: row.examDate,
            startTime: row.startTime || '10:00',
            endTime: row.endTime || '13:00',
            branch: branches,
            semester: row.semester || '1'
          });
        }
      });

      if (newExams.length > 0) {
        await bulkUpsertExamsApi(newExams);
        await loadExams();
        setMessage({ type: 'success', message: `Imported ${newExams.length} exams successfully.` });
      } else {
        setMessage({ type: 'error', message: 'No valid records found in CSV.' });
      }

    } catch (err: any) {
      console.error('CSV Processing Error:', err);
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setMessage({ type: 'error', message: `Failed to process CSV file: ${msg}` });
    }
    e.target.value = '';
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this exam entry?')) return;
    try {
      await deleteExamApi(id);
      await loadExams();
    } catch (error) {
      setMessage({ type: 'error', message: 'Failed to delete exam.' });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentExam.subjectName || !currentExam.subjectCode || !currentExam.examDate) return;

    // Format branch to array if it is not already
    let branchData = currentExam.branch;
    if (typeof currentExam.branch === 'string') {
      branchData = (currentExam.branch as string).split(',').map((b: string) => b.trim());
    }

    const examToSave: Partial<Exam> = {
      ...currentExam,
      branch: branchData
    };

    if (!examToSave.id) delete examToSave.id;

    try {
      setLoading(true);
      await saveExamApi(examToSave);
      setMessage({ type: 'success', message: 'Exam saved successfully.' });
      setIsEditing(false);
      setCurrentExam({});
      await loadExams();
    } catch (error: any) {
      setMessage({ type: 'error', message: error.message || 'Failed to save exam.' });
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (exam: Exam) => {
    setCurrentExam({
      ...exam
    });
    setIsEditing(true);
  };


  return (
    <div className="page-container space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200/60">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Exam Management</h1>
          <p className="text-slate-400 font-medium mt-1">Schedule and manage examinations.</p>
        </div>
        <div className="flex gap-2">
          <label className="btn-secondary cursor-pointer flex items-center shadow-sm hover:shadow h-10 px-4">
            <Download className="w-4 h-4 mr-2" />
            Import CSV
            <input type="file" accept=".csv" className="hidden" onChange={handleTimetableUpload} />
          </label>
          <button
            onClick={() => { setIsEditing(true); setCurrentExam({}); }}
            className="btn-primary shadow-lg shadow-violet-500/20 h-10 px-4"
          >
            <Plus className="w-4 h-4 mr-2" /> Agender Exam
          </button>
        </div>
      </div>

      <Alert alert={message} onClose={() => setMessage(null)} />

      {/* Modal Form */}
      {isEditing && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white/90 backdrop-blur-xl p-8 rounded-2xl border border-white/50 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto transform transition-all scale-100">
            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <div className="p-2 bg-violet-100 rounded-lg text-violet-600">
                <Calendar className="w-5 h-5" />
              </div>
              {currentExam.id ? 'Edit Exam Details' : 'Schedule New Exam'}
            </h3>

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Subject Name</label>
                  <input
                    type="text"
                    required
                    className="input-field font-semibold"
                    placeholder="e.g. Data Structures"
                    value={currentExam.subjectName || ''}
                    onChange={(e) => setCurrentExam({ ...currentExam, subjectName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Subject Code</label>
                  <input
                    type="text"
                    required
                    className="input-field font-semibold"
                    placeholder="e.g. CS301"
                    value={currentExam.subjectCode || ''}
                    onChange={(e) => setCurrentExam({ ...currentExam, subjectCode: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Exam Date</label>
                  <input
                    type="date"
                    required
                    className="input-field font-semibold"
                    value={currentExam.examDate || ''}
                    onChange={(e) => setCurrentExam({ ...currentExam, examDate: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Semester</label>
                  <input
                    type="text"
                    required
                    className="input-field font-semibold"
                    placeholder="e.g. 5"
                    value={currentExam.semester || ''}
                    onChange={(e) => setCurrentExam({ ...currentExam, semester: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Start Time</label>
                  <input
                    type="time"
                    required
                    className="input-field font-semibold"
                    value={currentExam.startTime || ''}
                    onChange={(e) => setCurrentExam({ ...currentExam, startTime: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">End Time</label>
                  <input
                    type="time"
                    required
                    className="input-field font-semibold"
                    value={currentExam.endTime || ''}
                    onChange={(e) => setCurrentExam({ ...currentExam, endTime: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Applicable Branches (comma separated)</label>
                  <input
                    type="text"
                    required
                    className="input-field font-semibold"
                    placeholder="e.g. CE, IT, ME"
                    value={Array.isArray(currentExam.branch) ? currentExam.branch.join(', ') : (currentExam.branch || '')}
                    onChange={(e) => setCurrentExam({ ...currentExam, branch: e.target.value as any })}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-6 border-t border-slate-200/50">
                <button type="submit" className="btn-primary flex-1 h-10" disabled={loading}>
                  {loading ? (
                    <FontAwesomeIcon icon={faSpinner} spin className="w-4 h-4 mr-2" />
                  ) : null}
                  Save Exam
                </button>
                <button type="button" onClick={() => setIsEditing(false)} className="btn-secondary flex-1 h-10" disabled={loading}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading && !isEditing ? (
        <div className="card-base p-6">
          <SkeletonLoader count={5} height="h-8" className="mb-4" />
          <SkeletonLoader count={1} height="h-4" width="w-1/2" />
        </div>
      ) : exams.length === 0 ? (
        <EmptyState
          title="Timetable Empty"
          description="Get started by scheduling a new exam or importing a CSV file."
          icon={Calendar}
          action={
            <button
              onClick={() => { setIsEditing(true); setCurrentExam({}); }}
              className="btn-primary mt-4"
            >
              <Plus className="w-4 h-4 mr-2" /> Agender Exam
            </button>
          }
        />
      ) : (
        <div className="card-base overflow-hidden border border-slate-200/60 shadow-xl">
          <div className="overflow-x-auto min-h-[400px]">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50/80 backdrop-blur-sm border-b border-slate-200/60 sticky top-0 z-10">
                <tr>
                  <th scope="col" className="w-14 text-center py-4 pl-4 sticky left-0 bg-slate-50/80 backdrop-blur-sm z-20">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-violet-600 shadow-sm focus:border-violet-300 focus:ring focus:ring-violet-200 focus:ring-opacity-50"
                      onChange={handleSelectAll}
                      checked={sortedExams.length > 0 && selectedExamIds.length === sortedExams.length}
                    />
                  </th>
                  {[{ key: 'examDate', label: 'Date & Time' }, { key: 'subjectName', label: 'Subject' }, { key: 'branch', label: 'Branch / Sem' }, { key: 'action', label: 'Action' }].map(column => (
                    <th
                      key={column.key}
                      scope="col"
                      className={`text-[10px] font-bold uppercase tracking-wider text-slate-500 py-4 px-6 ${column.key !== 'action' ? 'cursor-pointer select-none group' : 'text-right pr-8'}`}
                      onClick={() => column.key !== 'action' && handleSort(column.key)}
                    >
                      <div className={`flex items-center ${column.key === 'action' ? 'justify-end' : ''}`}>
                        {column.label}
                        {column.key !== 'action' && <FontAwesomeIcon icon={getSortIcon(column.key)} className="ml-2 w-3 h-3 text-slate-300 group-hover:text-violet-500 transition-colors" />}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/50">
                {sortedExams.map((exam) => (
                  <tr key={exam.id} className="group hover:bg-slate-50/80 transition-colors duration-200">
                    <td className="py-4 text-center pl-4 border-r border-transparent group-hover:border-slate-100 sticky left-0 bg-white/40 group-hover:bg-slate-50/80 backdrop-blur-sm z-10">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-violet-600 shadow-sm focus:border-violet-300 focus:ring focus:ring-violet-200 focus:ring-opacity-50"
                        onChange={(e) => handleSelectExam(exam.id, e)}
                        checked={selectedExamIds.includes(exam.id)}
                      />
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-700">{exam.examDate}</div>
                      <div className="text-xs text-slate-500 flex items-center mt-1 font-medium bg-slate-100/50 w-fit px-2 py-0.5 rounded-full border border-slate-100">
                        <Clock className="w-3 h-3 mr-1.5 text-slate-400" /> {exam.startTime} - {exam.endTime}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-sm font-bold text-slate-900 group-hover:text-violet-700 transition-colors">{exam.subjectName}</div>
                      <div className="text-[10px] font-mono font-bold text-violet-600 bg-violet-50 inline-block px-1.5 py-0.5 rounded border border-violet-100 mt-1">
                        {exam.subjectCode}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex flex-wrap gap-1.5">
                        {exam.branch.map(b => (
                          <span key={b} className="text-[10px] font-bold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded shadow-sm">
                            {b}
                          </span>
                        ))}
                        <span className="text-[10px] font-bold text-cyan-700 bg-cyan-50 border border-cyan-100 px-2 py-0.5 rounded shadow-sm">
                          S{exam.semester}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right pr-8">
                      <div className="flex items-center justify-end gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => startEdit(exam)}
                          className="text-slate-400 hover:text-violet-600 p-2 rounded-lg hover:bg-violet-50 transition-colors border border-transparent hover:border-violet-100 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                          title="Edit Exam">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(exam.id)}
                          className="text-slate-400 hover:text-rose-600 p-2 rounded-lg hover:bg-rose-50 transition-colors border border-transparent hover:border-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                          title="Delete Exam"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Exams;