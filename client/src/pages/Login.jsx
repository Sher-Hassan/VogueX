import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getErrorMessage } from '../api/axios.js';
import FormField from '../components/FormField.jsx';

// Sign in / Create account page (two tabs).
// After signing in: admins go to the admin panel, customers go back to the
// page they came from (e.g. checkout), or to the home page.
export default function Login() {
  const { user, login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') === 'register' ? 'register' : 'login';

  const from = location.state?.from || '/';
  const goNext = (signedInUser) =>
    navigate(signedInUser.role === 'admin' ? '/admin/products' : from, { replace: true });

  // Already signed in → no need to show this page
  if (user) return <Navigate to={user.role === 'admin' ? '/admin/products' : from} replace />;

  const switchTab = (name) => setSearchParams(name === 'register' ? { tab: 'register' } : {}, { replace: true, state: location.state });

  return (
    <div className="flex min-h-screen flex-wrap">
      {/* Left: brand panel */}
      <section className="relative flex flex-[1_1_560px] flex-col justify-between gap-10 overflow-hidden bg-sand px-16 py-12">
        <Link to="/" className="relative flex flex-col leading-none hover:text-ink">
          <span className="font-display text-[30px] font-semibold tracking-[.06em]">
            VOGUE<span className="text-gold-dark">X</span>
          </span>
          <span className="mt-1 text-[9.5px] tracking-[.32em] text-muted">FASHION &amp; APPAREL</span>
        </Link>
        <svg viewBox="0 0 400 400" className="absolute -right-10 top-[150px] w-[460px]" aria-hidden="true">
          <g transform="translate(40,20) scale(1.6)">
            <path
              d="M66 30 L42 40 L24 140 L44 144 L56 96 L56 172 L144 172 L144 96 L156 144 L176 140 L158 40 L134 30 L116 46 L100 36 L84 46 Z"
              fill="#D9C3A5"
            />
            <path d="M100 40 L100 172" stroke="#BFA582" strokeWidth="1.2" />
          </g>
        </svg>
        <div className="relative flex max-w-[420px] flex-col gap-[18px]">
          <span className="section-label">MEMBERS</span>
          <h2 className="font-display text-[52px] font-semibold leading-[1.08]">Dressed well, every day.</h2>
          <p className="text-[16px] leading-[1.6] text-body">
            Save your wishlist, track your orders and get 10% off your first purchase.
          </p>
        </div>
      </section>

      {/* Right: forms */}
      <section className="flex flex-[1_1_560px] items-center justify-center px-16 py-12">
        <div className="flex w-full max-w-[440px] flex-col gap-7">
          <div role="tablist" className="flex border-b border-line">
            {[
              ['login', 'SIGN IN'],
              ['register', 'CREATE ACCOUNT'],
            ].map(([name, label]) => (
              <button
                key={name}
                role="tab"
                aria-selected={tab === name}
                onClick={() => switchTab(name)}
                className={`h-[52px] flex-1 border-b-2 text-[13px] font-semibold tracking-[.14em] ${
                  tab === name ? 'border-ink text-ink' : 'border-transparent text-strike hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'login' ? (
            <SignInForm
              onSubmit={login}
              onDone={(u) => {
                showToast(`Welcome back, ${u.name.split(' ')[0]}`);
                goNext(u);
              }}
            />
          ) : (
            <RegisterForm
              onSubmit={register}
              onDone={(u) => {
                showToast(`Account created. Welcome, ${u.name.split(' ')[0]}!`);
                goNext(u);
              }}
            />
          )}
        </div>
      </section>
    </div>
  );
}

function SignInForm({ onSubmit, onDone }) {
  const [form, setForm] = useState({ email: '', password: '', remember: false });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [forgotNote, setForgotNote] = useState(false);

  const change = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const user = await onSubmit(form.email, form.password, form.remember);
      onDone(user);
    } catch (err) {
      setError(getErrorMessage(err)); // e.g. "Invalid email or password"
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-[18px]" noValidate>
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-[36px] font-semibold">Welcome back</h1>
        <span className="text-[15px] text-muted">Sign in to continue shopping.</span>
      </div>

      {error && <ErrorBox message={error} />}

      <FormField id="le" label="Email" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={change} required autoComplete="email" />
      <FormField
        id="lp"
        label="Password"
        name="password"
        type="password"
        placeholder="••••••••"
        value={form.password}
        onChange={change}
        required
        autoComplete="current-password"
        labelExtra={
          <button type="button" onClick={() => setForgotNote(true)} className="text-[13px] underline underline-offset-[3px] hover:text-gold-dark">
            Forgot password?
          </button>
        }
      />
      {forgotNote && <span className="-mt-2 text-[13px] text-muted">Password reset is not part of this demo.</span>}

      <label className="flex cursor-pointer items-center gap-2.5 text-[14px]">
        <input type="checkbox" name="remember" checked={form.remember} onChange={change} className="h-[18px] w-[18px] accent-ink" />
        Keep me signed in
      </label>

      <button type="submit" disabled={busy} className="btn-dark h-[54px] tracking-[.14em] disabled:opacity-70">
        {busy ? 'SIGNING IN…' : 'SIGN IN'}
      </button>

      <div className="flex flex-col gap-1 bg-card px-[18px] py-4 text-[13.5px] leading-[1.5]">
        <b className="font-semibold">Admin?</b>
        <span className="text-body">
          Accounts with the admin role are sent to the{' '}
          <Link to="/admin/products" className="text-ink underline underline-offset-[3px]">
            admin panel
          </Link>{' '}
          after signing in.
        </span>
      </div>
    </form>
  );
}

function RegisterForm({ onSubmit, onDone }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', offers: false });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
    setErrors({ ...errors, [name]: '' });
  };

  // Simple checks before calling the API (the server checks again)
  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Please enter your name';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Please enter a valid email';
    if (form.password.length < 6) next.password = 'At least 6 characters';
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;
    setBusy(true);
    try {
      const user = await onSubmit(form.name.trim(), form.email, form.password);
      onDone(user);
    } catch (err) {
      setApiError(getErrorMessage(err)); // e.g. "An account with this email already exists"
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-[18px]" noValidate>
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-[36px] font-semibold">Create an account</h1>
        <span className="text-[15px] text-muted">It takes less than a minute.</span>
      </div>

      {apiError && <ErrorBox message={apiError} />}

      <FormField id="rn" label="Full name" name="name" placeholder="Your name" value={form.name} onChange={change} error={errors.name} autoComplete="name" />
      <FormField id="re" label="Email" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={change} error={errors.email} autoComplete="email" />
      <div className="grid grid-cols-2 gap-3.5">
        <FormField id="rp" label="Password" name="password" type="password" placeholder="••••••••" value={form.password} onChange={change} error={errors.password} autoComplete="new-password" />
        <FormField id="rc" label="Confirm" name="confirm" type="password" placeholder="••••••••" value={form.confirm} onChange={change} error={errors.confirm} autoComplete="new-password" />
      </div>

      <label className="flex cursor-pointer items-start gap-2.5 text-[14px] leading-[1.45]">
        <input type="checkbox" name="offers" checked={form.offers} onChange={change} className="mt-px h-[18px] w-[18px] accent-ink" />
        Send me new arrivals and offers
      </label>

      <button type="submit" disabled={busy} className="btn-dark h-[54px] tracking-[.14em] disabled:opacity-70">
        {busy ? 'CREATING ACCOUNT…' : 'CREATE ACCOUNT'}
      </button>

      <span className="text-center text-[13px] text-muted">Passwords are hashed with bcrypt and sessions use JWT.</span>
    </form>
  );
}

function ErrorBox({ message }) {
  return (
    <div role="alert" className="border border-danger/30 bg-[#FBEAE8] px-4 py-3 text-[14px] text-danger">
      {message}
    </div>
  );
}
