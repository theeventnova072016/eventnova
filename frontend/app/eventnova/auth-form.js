'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { safeNextPath } from '@/lib/safe-next';

function firstFieldErrors(errors) {
  const fieldErrors = {};
  if (errors && typeof errors === 'object') {
    for (const [field, messages] of Object.entries(errors)) {
      if (Array.isArray(messages) && messages.length > 0) fieldErrors[field] = String(messages[0]);
      else if (typeof messages === 'string') fieldErrors[field] = messages;
    }
  }
  return fieldErrors;
}

async function postJson(url, payload) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
    cache: 'no-store',
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, data };
}

function FieldError({ id, message }) {
  if (!message) return null;
  return <p className="auth-field-error" id={id}>{message}</p>;
}

function PasswordField({ id, label, value, onChange, autoComplete, error, required = true }) {
  const [visible, setVisible] = useState(false);
  const errorId = `${id}-error`;
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-password-wrap">
        <input
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required={required}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        <button
          type="button"
          className="auth-password-toggle"
          onClick={() => setVisible((current) => !current)}
          aria-pressed={visible}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  );
}

function TextField({ id, label, type = 'text', value, onChange, autoComplete, error, readOnly = false }) {
  const errorId = `${id}-error`;
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required
        readOnly={readOnly}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}

// Login / Register with a mode switch. initialMode comes from the URL
// (?register=1); switching tabs keeps the URL in sync via replaceState.
export function AuthForm({ initialMode = 'login', nextPath }) {
  const router = useRouter();
  const next = safeNextPath(nextPath);
  const [mode, setMode] = useState(initialMode === 'register' ? 'register' : 'login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';

  function switchMode(nextMode) {
    setMode(nextMode);
    setFieldErrors({});
    setFormError('');
    try {
      const params = new URLSearchParams();
      if (nextMode === 'register') params.set('register', '1');
      if (next !== '/personalize') params.set('next', next);
      const query = params.toString();
      window.history.replaceState(null, '', query ? `/login?${query}` : '/login');
    } catch {
      // URL sync is a nicety; the form works without it.
    }
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    setFieldErrors({});
    setFormError('');

    if (isRegister && password !== passwordConfirmation) {
      setFieldErrors({ password_confirmation: 'Passwords do not match.' });
      return;
    }

    setSubmitting(true);
    try {
      const payload = isRegister
        ? { name: name.trim(), email: email.trim(), password, password_confirmation: passwordConfirmation }
        : { email: email.trim(), password };
      const { ok, data } = await postJson(`/api/customer/${isRegister ? 'register' : 'login'}`, payload);
      if (!ok) {
        setFieldErrors(firstFieldErrors(data.errors));
        setFormError(data.message || 'Something went wrong. Please try again.');
        return;
      }
      router.push(next);
      router.refresh();
    } catch {
      setFormError('We could not reach the account service. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const forgotHref = next === '/personalize' ? '/forgot-password' : `/forgot-password?next=${encodeURIComponent(next)}`;

  return (
    <div className="auth-card">
      <span className="auth-eyebrow">EVENTNOVA ACCOUNT</span>
      <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
      <p className="auth-intro">
        {isRegister
          ? 'Register for unlimited invitation personalization — guests get 2 free previews.'
          : 'Log in to personalize invitations without limits.'}
      </p>

      <div className="auth-tabs" role="group" aria-label="Login or register">
        <button type="button" className={!isRegister ? 'is-active' : ''} aria-pressed={!isRegister} onClick={() => switchMode('login')}>
          Login
        </button>
        <button type="button" className={isRegister ? 'is-active' : ''} aria-pressed={isRegister} onClick={() => switchMode('register')}>
          Register
        </button>
      </div>

      {formError && <p className="auth-form-error" role="alert">{formError}</p>}

      <form className="auth-form" onSubmit={onSubmit} noValidate={false}>
        {isRegister && (
          <TextField id="name" label="Full name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" error={fieldErrors.name} />
        )}
        <TextField id="email" label="Email address" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" error={fieldErrors.email} />
        <PasswordField
          id="password"
          label="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          error={fieldErrors.password}
        />
        {isRegister && (
          <PasswordField
            id="password_confirmation"
            label="Confirm password"
            value={passwordConfirmation}
            onChange={(event) => setPasswordConfirmation(event.target.value)}
            autoComplete="new-password"
            error={fieldErrors.password_confirmation}
          />
        )}

        {!isRegister && (
          <p className="auth-forgot"><Link href={forgotHref}>Forgot your password?</Link></p>
        )}

        <button type="submit" className="auth-submit" disabled={submitting} aria-busy={submitting}>
          {submitting ? (isRegister ? 'Creating account…' : 'Signing in…') : isRegister ? 'Create account' : 'Login'}
        </button>
      </form>

      <p className="auth-switch">
        {isRegister ? (
          <>Already have an account? <button type="button" onClick={() => switchMode('login')}>Login</button></>
        ) : (
          <>New to EventNova? <button type="button" onClick={() => switchMode('register')}>Create an account</button></>
        )}
      </p>
    </div>
  );
}

export function ForgotPasswordForm({ nextPath }) {
  const next = safeNextPath(nextPath);
  const [email, setEmail] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const loginHref = next === '/personalize' ? '/login' : `/login?next=${encodeURIComponent(next)}`;

  async function onSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    setFieldErrors({});
    setFormError('');
    setSubmitting(true);
    try {
      const { ok, data } = await postJson('/api/customer/forgot-password', { email: email.trim() });
      if (!ok) {
        setFieldErrors(firstFieldErrors(data.errors));
        setFormError(data.message || 'Something went wrong. Please try again.');
        return;
      }
      setSent(true);
    } catch {
      setFormError('We could not reach the account service. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-card">
      <span className="auth-eyebrow">EVENTNOVA ACCOUNT</span>
      <h1>Forgot your password?</h1>
      <p className="auth-intro">Enter your account email and we will send you a link to reset your password.</p>

      {sent ? (
        <>
          <p className="auth-success" role="status">
            If an account exists for that email, we have sent password reset instructions. Please check your inbox (and spam folder).
          </p>
          <p className="auth-switch"><Link href={loginHref}>Back to login</Link></p>
        </>
      ) : (
        <>
          {formError && <p className="auth-form-error" role="alert">{formError}</p>}
          <form className="auth-form" onSubmit={onSubmit}>
            <TextField id="email" label="Email address" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" error={fieldErrors.email} />
            <button type="submit" className="auth-submit" disabled={submitting} aria-busy={submitting}>
              {submitting ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
          <p className="auth-switch"><Link href={loginHref}>Back to login</Link></p>
        </>
      )}
    </div>
  );
}

export function ResetPasswordForm({ email: initialEmail = '', token = '', nextPath }) {
  const next = safeNextPath(nextPath);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const loginHref = next === '/personalize' ? '/login' : `/login?next=${encodeURIComponent(next)}`;

  async function onSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    setFieldErrors({});
    setFormError('');
    if (password !== passwordConfirmation) {
      setFieldErrors({ password_confirmation: 'Passwords do not match.' });
      return;
    }
    setSubmitting(true);
    try {
      const { ok, data } = await postJson('/api/customer/reset-password', {
        email: email.trim(),
        token,
        password,
        password_confirmation: passwordConfirmation,
      });
      if (!ok) {
        setFieldErrors(firstFieldErrors(data.errors));
        setFormError(data.message || 'We could not reset your password. Please request a new reset link and try again.');
        return;
      }
      setDone(true);
    } catch {
      setFormError('We could not reach the account service. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!token) {
    return (
      <div className="auth-card">
        <span className="auth-eyebrow">EVENTNOVA ACCOUNT</span>
        <h1>Reset link incomplete</h1>
        <p className="auth-intro">This password reset link is missing its security token. Please request a new reset link and open it from your email.</p>
        <p className="auth-switch"><Link href="/forgot-password">Request a new reset link</Link></p>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <span className="auth-eyebrow">EVENTNOVA ACCOUNT</span>
      <h1>Set a new password</h1>
      <p className="auth-intro">Choose a new password for your EventNova account.</p>

      {done ? (
        <>
          <p className="auth-success" role="status">Your password has been reset. You can now log in with your new password.</p>
          <Link className="auth-submit auth-submit-link" href={loginHref}>Go to login</Link>
        </>
      ) : (
        <>
          {formError && <p className="auth-form-error" role="alert">{formError}</p>}
          <form className="auth-form" onSubmit={onSubmit}>
            <TextField id="email" label="Email address" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" error={fieldErrors.email} readOnly={Boolean(initialEmail)} />
            <PasswordField id="password" label="New password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" error={fieldErrors.password} />
            <PasswordField
              id="password_confirmation"
              label="Confirm new password"
              value={passwordConfirmation}
              onChange={(event) => setPasswordConfirmation(event.target.value)}
              autoComplete="new-password"
              error={fieldErrors.password_confirmation}
            />
            <button type="submit" className="auth-submit" disabled={submitting} aria-busy={submitting}>
              {submitting ? 'Resetting…' : 'Reset password'}
            </button>
          </form>
          <p className="auth-switch"><Link href={loginHref}>Back to login</Link></p>
        </>
      )}
    </div>
  );
}
