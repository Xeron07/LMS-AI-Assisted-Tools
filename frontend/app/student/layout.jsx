'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { requireStudentRole } from '@/lib/session';

export default function StudentLayout({ children }) {
  const router = useRouter();

  useEffect(() => {
    const session = requireStudentRole();
    if (!session) {
      router.push('/');
    }
  }, [router]);

  return <>{children}</>;
}
