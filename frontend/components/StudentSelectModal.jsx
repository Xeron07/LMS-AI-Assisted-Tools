'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authenticatedFetch } from '@/lib/fetch';
import { loginStudent } from '@/lib/session';

export default function StudentSelectModal({ isOpen, onClose }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const router = useRouter();

  useEffect(() => {
    if (!isOpen) return;
    fetchStudents();
  }, [isOpen]);

  const fetchStudents = async () => {
    try {
      const res = await authenticatedFetch(`${process.env.NEXT_PUBLIC_API_URL}/api/students`);
      setStudents(res.data.students || []);
    } catch (err) {
      console.error('Failed to load students:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectStudent = (student) => {
    loginStudent(student);
    onClose();
    router.push('/student/dashboard/home');
  };

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email?.toLowerCase().includes(search.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1a1f2e] border border-[#2d3748] rounded-xl max-w-md w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#2d3748]">
          <h2 className="text-xl font-bold text-white">Select Student</h2>
          <p className="text-sm text-[#94a3b8] mt-1">
            Choose a student to continue (Demo Mode)
          </p>
        </div>

        {/* Search */}
        <div className="px-6 py-4">
          <input
            type="text"
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0f1117] border border-[#2d3748] rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#6ee7b7] transition-colors"
            autoFocus
          />
        </div>

        {/* Student List */}
        <div className="px-6 pb-6 overflow-y-auto max-h-[400px]">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin inline-block w-8 h-8 border-2 border-[#6ee7b7] border-t-transparent rounded-full mb-4"></div>
              <p className="text-sm text-[#94a3b8]">Loading students...</p>
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-sm text-[#94a3b8]">
                {search ? 'No students found' : 'No students available'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredStudents.map((student) => (
                <button
                  key={student.id}
                  onClick={() => handleSelectStudent(student)}
                  className="w-full bg-[#0f1117] border border-[#2d3748] rounded-lg px-4 py-3 text-left hover:border-[#6ee7b7]/50 transition-colors group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white group-hover:text-[#6ee7b7] transition-colors truncate">
                        {student.name}
                      </p>
                      {student.email && (
                        <p className="text-xs text-[#94a3b8] truncate">
                          {student.email}
                        </p>
                      )}
                    </div>
                    <svg
                      className="w-5 h-5 text-[#4a5568] group-hover:text-[#6ee7b7] transition-colors shrink-0 ml-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Cancel Button */}
        <div className="px-6 py-4 border-t border-[#2d3748]">
          <button
            onClick={onClose}
            className="w-full px-4 py-2.5 border border-[#2d3748] rounded-lg text-sm text-[#94a3b8] hover:border-[#4a5568] hover:text-white transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
