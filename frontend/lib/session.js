/**
 * Session Management for Demo LMS
 * Uses localStorage to simulate authentication
 */

export function loginStudent(student) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('lms_session', JSON.stringify({
    role: 'student',
    studentId: student.id,
    studentName: student.name,
    loginTime: new Date().toISOString(),
  }));
}

export function loginTeacher() {
  if (typeof window === 'undefined') return;
  localStorage.setItem('lms_session', JSON.stringify({
    role: 'teacher',
    loginTime: new Date().toISOString(),
  }));
}

export function logout() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('lms_session');
}

export function getCurrentSession() {
  if (typeof window === 'undefined') return null;
  const sessionStr = localStorage.getItem('lms_session');
  if (!sessionStr) return null;
  try {
    return JSON.parse(sessionStr);
  } catch {
    return null;
  }
}

export function requireStudentRole() {
  const session = getCurrentSession();
  if (!session || session.role !== 'student') {
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
    return null;
  }
  return session;
}

export function requireTeacherRole() {
  const session = getCurrentSession();
  if (!session || session.role !== 'teacher') {
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
    return null;
  }
  return session;
}
