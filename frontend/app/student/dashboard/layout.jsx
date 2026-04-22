'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { logout } from '@/lib/session';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/student/dashboard/home', label: 'Home', icon: '⌂' },
  { href: '/student/dashboard/questions', label: 'Questions', icon: '◈' },
  { href: '/student/dashboard/submissions', label: 'My Submissions', icon: '◎' },
  { href: '/student/dashboard/results', label: 'Results & Feedback', icon: '◉' },
];

export default function StudentDashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-[#0f1117] flex">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 border-r border-[#1e2535] flex flex-col py-8 px-4">
        {/* Logo */}
        <div className="mb-10 px-2">
          <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#a78bfa] mb-0.5">
            Neo Nexor
          </p>
          <p className="text-white font-bold text-lg leading-tight">LMS</p>
          <p className="text-[#4a5568] text-[10px] font-mono mt-1">Student · Portal</p>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors group ${
                  isActive
                    ? 'bg-[#a78bfa]/10 text-[#a78bfa]'
                    : 'text-[#94a3b8] hover:bg-[#1a1f2e] hover:text-white'
                }`}
              >
                <span className={`font-mono transition-colors ${
                  isActive ? 'text-[#a78bfa]' : 'text-[#4a5568] group-hover:text-[#a78bfa]'
                }`}>
                  {item.icon}
                </span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Bottom info & Logout */}
        <div className="mt-auto px-2">
          <div className="border-t border-[#1e2535] pt-4">
            <p className="text-[10px] font-mono text-[#4a5568] mb-3">Student Dashboard</p>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-[#94a3b8]
                         hover:bg-[#1a1f2e] hover:text-red-400 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
            <p className="text-[10px] font-mono text-[#2d3748] mt-3">SRS v1.0 · Apr 2026</p>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
}
