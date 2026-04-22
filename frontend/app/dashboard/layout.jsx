import Link from 'next/link';

const navItems = [
  { href: '/dashboard/questions', label: 'Question Bank', icon: '◈' },
  { href: '/dashboard/submissions', label: 'Submissions', icon: '◎' },
  { href: '/dashboard/solutions', label: 'Solutions', icon: '◉' },
  { href: '/dashboard/feedback', label: 'Student Feedback', icon: '◍' },
  { href: '/dashboard/grading', label: 'Bulk Grading', icon: '◐' },
];

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#0f1117] flex">
      {/* Sidebar */}
      <aside className="w-56 shrink-0 border-r border-[#1e2535] flex flex-col py-8 px-4">
        {/* Logo */}
        <div className="mb-10 px-2">
          <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#6ee7b7] mb-0.5">
            Neo Nexor
          </p>
          <p className="text-white font-bold text-lg leading-tight">LMS</p>
          <p className="text-[#4a5568] text-[10px] font-mono mt-1">AI · Section 2.6</p>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-[#94a3b8]
                         hover:bg-[#1a1f2e] hover:text-white transition-colors group"
            >
              <span className="text-[#4a5568] group-hover:text-[#6ee7b7] transition-colors font-mono">
                {item.icon}
              </span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Bottom info */}
        <div className="mt-auto px-2">
          <div className="border-t border-[#1e2535] pt-4">
            <p className="text-[10px] font-mono text-[#4a5568]">Teacher Dashboard</p>
            <p className="text-[10px] font-mono text-[#2d3748] mt-0.5">SRS v1.0 · Apr 2026</p>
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
