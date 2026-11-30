// Login for customers and reviewers + sign-up for new customers.
import { useState } from 'react';
import { Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLES, homeFor } from '../utils/constants';
import FormField from '../components/FormField';
import Button from '../components/Button';
import Alert from '../components/Alert';

const EMPTY = { name: '', email: '', password: '' };

export default function LoginPage() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [values, setValues] = useState(EMPTY);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const rawFrom = location.state?.from;
  const targetPath = typeof rawFrom === 'string' ? rawFrom : rawFrom?.pathname;
  const isSessionExpired = location.search.includes('expired=1');

  // Compute destination taking user role into account
  const getDestination = (role) => {
    if (targetPath && targetPath !== '/login' && targetPath !== '/') {
      if (role === ROLES.REVIEWER && targetPath.startsWith('/reviewer')) {
        return targetPath;
      }
      if (role === ROLES.CUSTOMER && (targetPath.startsWith('/apply') || targetPath.startsWith('/status'))) {
        return targetPath;
      }
    }
    return homeFor(role);
  };

  if (user) return <Navigate to={getDestination(user.role)} replace />;

  const isRegister = mode === 'register';

  const handleChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  const switchMode = () => {
    setMode(isRegister ? 'login' : 'register');
    setError('');
  };

  const validate = () => {
    if (isRegister && values.name.trim().length < 2) return 'Please enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(values.email)) return 'Please enter a valid email.';
    if (isRegister && !/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(values.password)) {
      return 'Password needs at least 8 characters, with a letter and a number.';
    }
    if (!values.password) return 'Please enter your password.';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem = validate();
    if (problem) return setError(problem);

    setError('');
    setLoading(true);
    try {
      const loggedIn = isRegister
        ? await register(values.name.trim(), values.email.trim(), values.password)
        : await login(values.email.trim(), values.password);
      navigate(getDestination(loggedIn.role), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-2xl font-bold text-blue-700">SmartOnboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          {isRegister ? 'Create an account to open a savings account.' : 'Log in to continue.'}
        </p>

        {isSessionExpired && (
          <div className="mt-4">
            <Alert type="warning">Your session has expired. Please log in again.</Alert>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {isRegister && (
            <FormField label="Full name" name="name" value={values.name} onChange={handleChange} autoComplete="name" />
          )}
          <FormField label="Email" name="email" type="email" value={values.email} onChange={handleChange} autoComplete="email" />
          <FormField
            label="Password"
            name="password"
            type="password"
            value={values.password}
            onChange={handleChange}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            hint={isRegister ? 'At least 8 characters, with a letter and a number' : undefined}
          />

          <Alert type="error">{error}</Alert>

          <Button type="submit" loading={loading} className="w-full">
            {isRegister ? 'Create account' : 'Log in'}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          {isRegister ? 'Already have an account?' : 'New customer?'}{' '}
          <button type="button" onClick={switchMode} className="font-medium text-blue-700 hover:underline">
            {isRegister ? 'Log in' : 'Create an account'}
          </button>
        </p>
      </div>
    </div>
  );
}
