import React, { useState, useEffect } from 'react';
import { Exam, SeatingResult, SeatAssignment, Student, Room } from '../types';
import { fetchRoomsApi } from '../services/rooms';
import { fetchStudentsAllApi } from '../services/students';
import { fetchExamsApi } from '../services/exams';
import { generateSeatingForExam } from '../services/seatingAlgorithm';
import { fetchSeatingApi, saveSeatingApi } from '../services/seating';
import Alert from '../components/Alert';
import { Layers, Printer, RefreshCw, CheckCircle, ChevronRight, User, AlertTriangle } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import SkeletonLoader from '../components/SkeletonLoader';
import EmptyState from '../components/EmptyState';

const Seating: React.FC = () => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string>('');
  const [currentSeating, setCurrentSeating] = useState<SeatingResult | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'warning'; message: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [loadedExams, loadedStudents, loadedRooms] = await Promise.all([
          fetchExamsApi(),
          fetchStudentsAllApi(),
          fetchRoomsApi(),
        ]);
        setExams(loadedExams);
        setStudents(loadedStudents);
        setRooms(loadedRooms);
        if (loadedExams.length > 0) {
          setSelectedExamId(loadedExams[0].id);
        }
      } catch (error) {
        setMessage({ type: 'error', message: 'Failed to load data from server.' });
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    const loadSeating = async () => {
      if (selectedExamId) {
        try {
          const saved = await fetchSeatingApi(selectedExamId);
          setCurrentSeating(saved);
          setMessage(null);
        } catch (error) {
          setCurrentSeating(null);
        }
      } else {
        setCurrentSeating(null);
      }
    };
    loadSeating();
  }, [selectedExamId]);

  const handleGenerate = async () => {
    const exam = exams.find(e => e.id === selectedExamId);
    if (!exam) return;

    if (currentSeating && !confirm('A seating arrangement already exists for this exam. Do you want to overwrite it?')) {
      return;
    }

    const result = generateSeatingForExam(exam, students, rooms);
    if (result.success && result.result) {
      try {
        await saveSeatingApi(result.result);
        setCurrentSeating(result.result);
        setMessage({ type: 'success', message: 'Seating plan generated successfully!' });
      } catch (error) {
        setMessage({ type: 'error', message: 'Failed to save seating plan.' });
      }
    } else {
      setMessage({ type: 'error', message: result.error || 'Generation failed' });
    }
  };

  const selectedExam = exams.find(e => e.id === selectedExamId);

  // Group assignments by Room
  const assignmentsByRoom: Record<string, SeatAssignment[]> = {};
  if (currentSeating) {
    currentSeating.assignments.forEach(a => {
      if (!assignmentsByRoom[a.roomId]) assignmentsByRoom[a.roomId] = [];
      assignmentsByRoom[a.roomId].push(a);
    });
  }

  return (
    <div className="page-container space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200/60 no-print">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Seating Arrangement</h1>
          <p className="text-slate-400 font-medium mt-1">Generate and view automated seating plans.</p>
        </div>
      </div>

      {/* Controls */}
      <div className="no-print p-6 rounded-2xl border border-slate-200 bg-white/60 backdrop-blur-xl shadow-lg shadow-slate-200/50">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow w-full md:w-auto">
            <div className="w-full">
              <label htmlFor="exam-select" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Select Examination</label>
              <div className="relative group">
                <select
                  id="exam-select"
                  className="w-full h-11 pl-4 pr-10 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 text-slate-700 font-medium appearance-none cursor-pointer shadow-sm transition-all hover:border-violet-300 font-semibold"
                  value={selectedExamId}
                  onChange={(e) => setSelectedExamId(e.target.value)}
                >
                  {exams.length === 0 && <option value="">No exams scheduled</option>}
                  {exams.map(e => (
                    <option key={e.id} value={e.id}>
                      {e.subjectCode} - {e.subjectName}
                    </option>
                  ))}
                </select>
                <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 rotate-90 pointer-events-none group-hover:text-violet-500 transition-colors" />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Plan Status</label>
              {currentSeating ? (
                <div className="w-full h-11 flex items-center px-4 bg-emerald-50/80 text-emerald-800 rounded-xl border border-emerald-200/60 font-bold shadow-sm backdrop-blur-sm">
                  <CheckCircle className="w-5 h-5 mr-2 text-emerald-500" />
                  <div className="flex flex-col leading-none">
                    <span className="text-[10px] text-emerald-600 uppercase tracking-wider font-extrabold mb-0.5">Ready</span>
                    <span className="text-xs">Generated {new Date(currentSeating.generatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ) : (
                <div className="w-full h-11 flex items-center px-4 bg-slate-100/50 text-slate-400 rounded-xl border border-slate-200 font-medium italic">
                  No plan generated yet.
                </div>
              )}
            </div>
          </div>

          <div className="flex-shrink-0 flex gap-3 w-full md:w-auto mt-4 md:mt-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200">
            <button
              onClick={handleGenerate}
              disabled={!selectedExamId || loading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed group h-11 px-6 shadow-lg shadow-violet-500/20"
            >
              {loading ? (
                <FontAwesomeIcon icon={faSpinner} spin className="w-4 h-4 mr-2" />
              ) : (
                <RefreshCw className="w-4 h-4 mr-2 group-hover:rotate-180 transition-transform duration-500" />
              )}
              {currentSeating ? 'Regenerate Plan' : 'Generate Plan'}
            </button>
            <button
              onClick={() => window.print()}
              disabled={!currentSeating}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed h-11 px-6 bg-white border-slate-200 shadow-sm hover:shadow-md"
            >
              <Printer className="w-4 h-4 mr-2" /> Print
            </button>
          </div>
        </div>
      </div>

      <div className="no-print">
        <Alert alert={message} onClose={() => setMessage(null)} />
      </div>

      {loading && (
        <div className="text-center py-24 no-print animate-fade-in">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600 mx-auto mb-4"></div>
          <p className="text-slate-500 font-medium">Loading Examination Data...</p>
        </div>
      )}

      {!currentSeating && selectedExam && !loading && (
        <div className="no-print">
          <EmptyState
            title="Ready to Generate"
            description={`Generate a seating plan for ${selectedExam.subjectName} (${selectedExam.subjectCode}). This will distribute students across available rooms based on capacity.`}
            icon={Layers}
            action={
              <button onClick={handleGenerate} className="btn-primary mt-4">
                <RefreshCw className="w-4 h-4 mr-2" /> Generate Plan Now
              </button>
            }
          />
        </div>
      )}

      {/* VISUALIZATION & PRINT AREA */}
      {currentSeating && selectedExam && (
        <div className="space-y-12 print:space-y-0 print:block">
          {Object.keys(assignmentsByRoom).sort().map((roomId, idx) => {
            const roomAssignments = assignmentsByRoom[roomId];
            const room = rooms.find(r => r.id === roomId);
            if (!room) return null;

            const roomCapacity = room.capacity;
            const studentAssignmentsMap = new Map(roomAssignments.map(a => [a.seatNumber, a]));
            const seats = Array.from({ length: roomCapacity }, (_, i) => i + 1);

            return (
              <div
                key={roomId}
                className="p-10 print:shadow-none print:border-none print-break-before print:p-0 print:mb-0 print:rounded-none bg-white rounded-2xl shadow-xl border border-slate-200/60 animate-slide-up"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                {/* Room Header */}
                <div className="border-b-2 border-slate-900 pb-6 mb-8 flex justify-between items-end print:border-black">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h2 className="text-4xl font-black text-slate-900 tracking-tight print:text-black">Room {room.roomNumber}</h2>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xl font-bold text-slate-700 print:text-black">
                        {selectedExam.subjectName} <span className="text-slate-400 font-normal print:text-gray-600">({selectedExam.subjectCode})</span>
                      </p>
                      <div className="flex items-center text-sm font-semibold text-slate-500 gap-4 print:text-black">
                        <span className="flex items-center"><div className="w-2 h-2 bg-indigo-500 rounded-full mr-2 print:bg-black"></div>{selectedExam.examDate}</span>
                        <span className="flex items-center"><div className="w-2 h-2 bg-teal-500 rounded-full mr-2 print:bg-black"></div>{selectedExam.startTime} - {selectedExam.endTime}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="bg-slate-900 text-white px-5 py-3 rounded-xl inline-block text-center min-w-[120px] print:bg-white print:text-black print:border-2 print:border-black shadow-lg shadow-slate-900/20 print:shadow-none">
                      <span className="block text-3xl font-extrabold leading-none">{roomAssignments.length}</span>
                      <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Students Assigned</span>
                    </div>
                  </div>
                </div>

                {/* Grid-based Seat Visualization */}
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 print:bg-transparent print:p-0 print:border-none">
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-4">
                    {seats.map(seatNumber => {
                      const assignment = studentAssignmentsMap.get(seatNumber);
                      const student = assignment ? students.find(s => s.enrollNo === assignment.studentId) : null;
                      const hasConflict = false; // logic would go here if we tracked conflicts in seating

                      return (
                        <div
                          key={seatNumber}
                          className={`relative flex flex-col items-center justify-center p-2 rounded-xl text-center h-24 transition-all duration-200 border-2 ${assignment
                            ? hasConflict
                              ? 'bg-rose-50 border-rose-200 text-rose-800 shadow-sm print:bg-white print:border-black'
                              : 'bg-white border-emerald-100/50 text-emerald-800 shadow-sm print:bg-white print:border-black print:text-black'
                            : 'bg-slate-100/50 border-transparent text-slate-300 print:hidden'
                            }`}
                        >
                          <div className="text-[10px] font-bold uppercase text-slate-400 absolute top-1 left-1 print:text-black">
                            {seatNumber}
                          </div>
                          {assignment ? (
                            <>
                              <User className="w-6 h-6 mb-1 text-emerald-500 print:hidden" />
                              <p className="text-sm font-bold truncate w-full px-1">{student?.name || assignment.studentName}</p>
                              <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-1 rounded print:border print:border-gray-300 print:mt-1">{assignment.studentId}</p>
                              {hasConflict && (
                                <span className="absolute bottom-1 right-1 text-rose-600 text-[10px] font-bold flex items-center bg-rose-100 px-1 rounded">
                                  <AlertTriangle className="w-3 h-3 mr-1" /> Conflict!
                                </span>
                              )}
                            </>
                          ) : (
                            <>
                              <div className="w-1.5 h-1.5 bg-slate-300 rounded-full mb-1"></div>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Print Footer */}
                <div className="mt-12 pt-8 border-t border-slate-200 flex justify-between items-center text-xs text-slate-400 print:text-slate-600 print:border-black">
                  <div className="flex items-center">
                    <span className="font-bold mr-2 text-slate-600 print:text-black">Academia ERP</span>
                    <span className="w-1 h-1 rounded-full bg-slate-300 mx-2 print:bg-black"></span>
                    <span>System Generated on {new Date(currentSeating.generatedAt).toLocaleString()}</span>
                  </div>
                  <div className="flex gap-16 text-right">
                    <div>
                      <div className="h-px w-32 bg-slate-300 mb-2 print:bg-black"></div>
                      <p className="font-bold text-[10px] uppercase tracking-wider print:text-black">Invigilator Name</p>
                    </div>
                    <div>
                      <div className="h-px w-32 bg-slate-300 mb-2 print:bg-black"></div>
                      <p className="font-bold text-[10px] uppercase tracking-wider print:text-black">Signature</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Seating;