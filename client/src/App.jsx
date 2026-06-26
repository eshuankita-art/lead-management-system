import { Routes, Route, Link, useLocation } from 'react-router-dom';
import LeadForm from './pages/LeadForm';
import Dashboard from './pages/Dashboard';

function Nav() {
  const location = useLocation();

  const linkClass = (path) =>
    `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
      location.pathname === path
        ? 'bg-blue-600 text-white'
        : 'text-gray-600 hover:bg-gray-100'
    }`;

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-gray-900">
          Lead<span className="text-blue-600">Track</span>
        </Link>
        <div className="flex gap-2">
          <Link to="/" className={linkClass('/')}>
            Submit Lead
          </Link>
          <Link to="/dashboard" className={linkClass('/dashboard')}>
            Dashboard
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Nav />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<LeadForm />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </main>
    </div>
  );
}
