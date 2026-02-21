import { Outlet } from 'react-router-dom';
import Navbar from '../components/shared/Navbar';

const StudentLayout = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Outlet />
      </main>
      <footer className="bg-white border-t border-gray-200 py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-600 text-sm">
          © 2026 Pedagogies - Student Portal
        </div>
      </footer>
    </div>
  );
};

export default StudentLayout;
