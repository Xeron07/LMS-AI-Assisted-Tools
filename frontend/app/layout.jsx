import './globals.css';

export const metadata = {
  title: 'LMS AI - Neo Nexor',
  description: 'AI-Powered Learning Management System',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head />
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
