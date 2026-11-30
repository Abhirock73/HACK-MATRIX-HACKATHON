import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homeFor } from '../utils/constants';
import Button from '../components/Button';

export default function NotFoundPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center text-center px-4">
      <h1 className="text-4xl font-extrabold text-slate-800">404</h1>
      <p className="mt-2 text-lg font-medium text-slate-700">Page not found</p>
      <p className="mt-1 text-sm text-slate-500">The page you are looking for does not exist or has been moved.</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button variant="secondary" onClick={() => navigate(-1)}>
          ← Go back
        </Button>
        <Link
          to={user ? homeFor(user.role) : '/login'}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          Return to home
        </Link>
      </div>
    </div>
  );
}
