import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Reports: React.FC = () => {
  const data = [
    { name: 'Computer', exams: 12, students: 120 },
    { name: 'Electrical', exams: 8, students: 85 },
    { name: 'Mechanical', exams: 10, students: 95 },
    { name: 'Civil', exams: 6, students: 70 },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Analytical Reports</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-700 mb-4">Exam Distribution by Branch</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="exams" fill="#4f46e5" name="Exams" />
                <Bar dataKey="students" fill="#f59e0b" name="Students" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-700 mb-4">Upcoming Schedule</h3>
          <div className="flex items-center justify-center h-64 text-slate-400 italic">
            Detailed reporting module integration in progress...
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
