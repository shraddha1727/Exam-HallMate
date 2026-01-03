import React, { useState, useEffect } from 'react';
import { fetchTeachersApi } from '../services/teachers';
import { fetchExamsApi } from '../services/exams';
import { fetchRoomsApi } from '../services/rooms';
import { fetchStudentsAllApi } from '../services/students';
import { fetchInvigilationsApi, assignInvigilatorApi, bulkSaveInvigilationsApi, clearInvigilationsApi } from '../services/invigilation';
import { generateInvigilationSchedule } from '../services/invigilationAlgorithm';
import { generateSeatingForExam } from '../services/seatingAlgorithm';
import { Teacher, Exam, Room, Invigilation, Student } from '../types';
import { Plus, UserCheck, Zap, AlertTriangle, User, Calendar, MapPin } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import Alert from '../components/Alert';
import ConfirmationModal from '../components/ConfirmationModal';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';
import EmptyState from '../components/EmptyState';

const InvigilationPage: React.FC = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [invig, setInvig] = useState<Invigilation[]>([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    examId: '',
    roomId: '',
    teacherId: '',
    dutyType: 'Supervisor' as const
  });
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info' | 'warning', message: string } | null>(null);
  const [showAutoAssignConfirm, setShowAutoAssignConfirm] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [teachersRes, examsRes, roomsRes, invigilationsRes, studentsRes] = await Promise.all([
        fetchTeachersApi(),
        fetchExamsApi(),
        fetchRoomsApi(),
        fetchInvigilationsApi(),
        fetchStudentsAllApi(),
      ]);
      setTeachers(teachersRes);
      setExams(examsRes);
      setRooms(roomsRes);
      setInvig(invigilationsRes);
      setStudents(studentsRes);
    } catch (error) {
      setMessage({ type: 'error', message: 'Failed to load data from server.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.examId || !form.roomId || !form.teacherId) {
      setMessage({ type: 'error', message: 'All fields required' });
      return;
    }

    const newAssignment: Invigilation = {
      id: uuidv4(), // Use uuid for unique ID
      examId: form.examId,
      roomId: form.roomId,
      teacherId: form.teacherId,
      dutyType: form.dutyType,
      assignedAt: new Date().toISOString()
    };

    try {
      setLoading(true);
      await assignInvigilatorApi(newAssignment);
      await loadData();
      setMessage({ type: 'success', message: 'Teacher assigned successfully' });
      setForm({ examId: '', roomId: '', teacherId: '', dutyType: 'Supervisor' }); // Clear form
    } catch (error) {
      setMessage({ type: 'error', message: 'Failed to assign teacher.' });
    } finally {
      setLoading(false);
    }
  };

  const handleAutoAssignConfirm = async () => {
    setShowAutoAssignConfirm(false); // Close the modal

    setLoading(true);
    setMessage({ type: 'info', message: 'Running allocation algorithm... This may take a moment.' });

    // The algorithm expects slightly different shaped inputs, so we adapt them here.
    const algoTeachers = teachers.map(t => ({
      ...t,
      teacherId: t.id,
      gender: (t as any).gender || 'Male'
    }));

    const algoExams = exams.map(e => {
      const duration = (new Date(e.endTime).getTime() - new Date(e.startTime).getTime()) / (1000 * 60 * 60);
      return {
        examId: e.id,
        subject: e.subjectName,
        department: e.branch[0] || 'GENERAL',
        duration: duration,
        date: e.examDate,
        shift: new Date(e.startTime).getHours() < 12 ? 1 : 2,
      }
    });

    const algoRooms = rooms.map(r => ({ ...r, roomId: r.id }));

    // Determine which rooms are used for each exam
    const roomsForExams: Record<string, any[]> = {};
    for (const exam of exams) {
      const seating = generateSeatingForExam(exam, students, rooms);
      if (seating.success && seating.result) {
        const usedRoomIds = [...new Set(seating.result.assignments.map(a => a.roomId))];
        roomsForExams[exam.id] = rooms
          .filter(r => usedRoomIds.includes(r.id))
          .map(r => ({ ...r, roomId: r.id }));
      } else {
        roomsForExams[exam.id] = [];
      }
    }

    try {
      const { assignments, unassignedSlots } = generateInvigilationSchedule(
        algoTeachers,
        algoRooms,
        algoExams,
        roomsForExams
      );

      const newInvigilations: Invigilation[] = assignments.map(a => ({
        id: uuidv4(),
        examId: a.slot.exam.examId,
        roomId: a.slot.room.roomId,
        teacherId: a.teacher.teacherId,
        dutyType: a.slot.dutyType === 'Main' ? 'Supervisor' : 'Assistant',
        assignedAt: new Date().toISOString(),
      }));

      await clearInvigilationsApi(); // Clear existing invigilations before bulk save
      await bulkSaveInvigilationsApi(newInvigilations);
      await loadData(); // Reload all data including new assignments

      if (unassignedSlots.length > 0) {
        setMessage({
          type: 'warning',
          message: `Auto-allocation complete. ${assignments.length} assignments made, but ${unassignedSlots.length} slots could not be filled.`
        });
      } else {
        setMessage({
          type: 'success',
          message: `Auto-allocation completed successfully! ${assignments.length} assignments made.`
        });
      }

    } catch (error) {
      console.error("Auto-allocation error:", error);
      setMessage({ type: 'error', message: 'An unexpected error occurred during auto-allocation.' });
    } finally {
      setLoading(false);
    }
  }


  // Helper to get exam, room, teacher details for display
  const getAssignmentDetails = (assignment: Invigilation) => {
    const exam = exams.find(e => e.id === assignment.examId);
    const room = rooms.find(e => e.id === assignment.roomId);
    const teacher = teachers.find(e => e.id === assignment.teacherId);
    return { exam, room, teacher };
  };

  // Group invigilations by exam for better display
  const invigilationsByExam: Record<string, Invigilation[]> = {};
  invig.forEach(i => {
    if (!invigilationsByExam[i.examId]) invigilationsByExam[i.examId] = [];
    invigilationsByExam[i.examId].push(i);
  });


  return (
    <div className="page-container space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200/60">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Duty Allocation</h1>
          <p className="text-slate-400 font-medium mt-1">Assign faculty to supervision duties.</p>
        </div>
        <div>
          <button
            onClick={() => setShowAutoAssignConfirm(true)} // Open confirmation modal
            disabled={loading}
            className="btn-primary flex items-center gap-2 shadow-lg shadow-indigo-500/20 h-10 px-4 scale-100 hover:scale-[1.02] transition-transform"
          >
            {loading ? (
              <FontAwesomeIcon icon={faSpinner} spin className="w-4 h-4 mr-2" />
            ) : (
              <Zap className="w-4 h-4" />
            )} Auto-Assign All Duties
          </button>
        </div>
      </div>

      <Alert alert={message} onClose={() => setMessage(null)} />

      {/* Manual Assignment Form */}
      <div className="card-base p-6 bg-white/80 backdrop-blur-xl border-violet-100 shadow-xl relative overflow-hidden">
        {/* Background Decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-violet-100 rounded-bl-full opacity-50 -mr-10 -mt-10"></div>

        <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 relative z-10">Manual Duty Assignment</h2>
        <form onSubmit={handleAssign} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end relative z-10">
          <div>
            <label htmlFor="examId" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Example</label>
            <div className="relative">
              <select
                id="examId"
                className="input-field appearance-none font-semibold"
                value={form.examId}
                onChange={e => setForm({ ...form, examId: e.target.value })}
                disabled={loading}
              >
                <option value="">-- Choose Exam --</option>
                {exams.map(e => <option key={e.id} value={e.id}>{e.subjectCode} ({e.examDate})</option>)}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
          </div>
          <div>
            <label htmlFor="roomId" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Room</label>
            <div className="relative">
              <select
                id="roomId"
                className="input-field appearance-none font-semibold"
                value={form.roomId}
                onChange={e => setForm({ ...form, roomId: e.target.value })}
                disabled={loading}
              >
                <option value="">-- Choose Room --</option>
                {rooms.filter(r => r.isActive).map(r => <option key={r.id} value={r.id}>{r.roomNumber}</option>)}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                <MapPin className="w-4 h-4" />
              </div>
            </div>
          </div>
          <div>
            <label htmlFor="teacherId" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Faculty</label>
            <div className="relative">
              <select
                id="teacherId"
                className="input-field appearance-none font-semibold"
                value={form.teacherId}
                onChange={e => setForm({ ...form, teacherId: e.target.value })}
                disabled={loading}
              >
                <option value="">-- Choose Faculty --</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.name} ({t.department})</option>)}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                <User className="w-4 h-4" />
              </div>
            </div>
          </div>
          <div>
            <label htmlFor="dutyType" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Duty Role</label>
            <select
              id="dutyType"
              className="input-field font-semibold"
              value={form.dutyType}
              onChange={e => setForm({ ...form, dutyType: e.target.value as any })}
              disabled={loading}
            >
              <option value="Supervisor">Supervisor</option>
              <option value="Assistant">Assistant</option>
            </select>
          </div>
          <button type="submit" className="btn-primary flex items-center justify-center gap-2 h-[45px] hover:shadow-md" disabled={loading}>
            {loading ? <FontAwesomeIcon icon={faSpinner} spin /> : <Plus className="w-4 h-4" />} Assign
          </button>
        </form>
      </div>

      {/* Current Assignments Display */}
      <div className="card-base bg-white border border-slate-200 overflow-hidden shadow-lg">
        <h3 className="p-6 bg-slate-50/50 font-bold border-b border-slate-100 text-lg text-slate-800 flex items-center backdrop-blur-sm sticky top-0 z-10">
          <UserCheck className="w-5 h-5 mr-2 text-indigo-500" />
          Active Duty Roster
        </h3>

        {loading && !Object.keys(invigilationsByExam).length ? (
          <div className="p-16 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600 mx-auto mb-2"></div>
            <p className="text-slate-400">Loading assignments...</p>
          </div>
        ) : Object.keys(invigilationsByExam).length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No Duties Assigned"
              description="Use the manual form above or the Auto-Assign button to generate the invigilation schedule."
              icon={UserCheck}
            />
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {Object.keys(invigilationsByExam).sort().map(examId => {
              const exam = exams.find(e => e.id === examId);
              const assignments = invigilationsByExam[examId];

              // Local conflict check
              const hasLocalConflict = assignments.some((assign, idx, arr) =>
                arr.findIndex(a => a.teacherId === assign.teacherId && a.roomId === assign.roomId && a.dutyType === assign.dutyType && a.id !== assign.id) !== -1
              );


              return (
                <div key={examId} className="p-6 hover:bg-slate-50/50 transition-colors">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                    <h4 className="flex items-center gap-2 text-md font-bold text-slate-700">
                      {exam?.subjectName} <span className="font-medium text-slate-400">({exam?.subjectCode})</span>
                      <span className="text-xs font-medium bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full border border-slate-200">{exam?.examDate}</span>
                    </h4>
                    {hasLocalConflict && (
                      <span className="ml-auto px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-bold flex items-center animate-pulse">
                        <AlertTriangle className="w-3 h-3 mr-1" /> Potential Conflict
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {assignments.map(assignment => {
                      const { room, teacher } = getAssignmentDetails(assignment);
                      const isConflictedAssignment = assignments.filter(a =>
                        a.teacherId === assignment.teacherId && a.roomId === assignment.roomId
                      ).length > 1;

                      return (
                        <div key={assignment.id}
                          className={`group p-4 rounded-xl border shadow-sm transition-all hover:shadow-md ${isConflictedAssignment ? 'bg-rose-50 border-rose-200' : 'bg-white border-slate-100 hover:border-indigo-200'}`}>
                          <div className="flex justify-between items-start mb-2">
                            <p className="text-sm font-bold text-slate-800 flex items-center">
                              {teacher?.name || 'Unknown Teacher'}
                            </p>
                            <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${assignment.dutyType === 'Supervisor' ? 'bg-purple-50 text-purple-700 border-purple-100' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                              {assignment.dutyType}
                            </span>
                          </div>

                          <div className="flex items-center text-xs text-slate-500">
                            <MapPin className="w-3 h-3 mr-1" />
                            Room <span className="font-bold text-slate-700 ml-1">{room?.roomNumber || 'Unknown'}</span>
                          </div>

                          {isConflictedAssignment && (
                            <p className="text-xs text-rose-600 flex items-center mt-2 font-bold">
                              <AlertTriangle className="w-3 h-3 mr-1" /> Duplicate assignment!
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={showAutoAssignConfirm}
        onClose={() => setShowAutoAssignConfirm(false)}
        onConfirm={handleAutoAssignConfirm}
        title="Confirm Auto-Allocation"
        message="Running auto-allocation will clear ALL existing manual and auto-generated invigilation assignments and generate a new schedule. Are you sure you want to proceed?"
        confirmText="Yes, Auto-Assign"
        cancelText="Cancel"
      />
    </div>
  );
};

export default InvigilationPage;