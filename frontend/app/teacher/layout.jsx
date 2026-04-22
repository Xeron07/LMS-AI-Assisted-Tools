'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { requireTeacherRole } from '@/lib/session';

export default function TeacherLayout({ children }) {
  const router = useRouter();

  useEffect(() => {
    const session = requireTeacherRole();
    if (!session) {
      router.push('/');
    }
  }, [router]);

  return <>{children}</>;
}
