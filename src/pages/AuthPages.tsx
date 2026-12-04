import React, { useEffect, useRef, useState } from 'react';
import { SmartImage } from '../components/SmartImage';
import { useLumen } from '../context/LumenContext';
import { LUMEN_ASSETS } from '../data/lumenData';
import { authApi, setAccessToken } from '../services/api';

const AuthShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { navigate } = useLumen();

  return (
    <div className="min-h-screen flex flex-col justify-between bg-surface">
      <div className="w-full px-margin py-space-lg">
        <button
          type="button"
          onClick={() => navigate('discover')}
          className="inline-flex items-center gap-space-sm font-headline-sm text-headline-sm tracking-tight text-on-surface hover:text-primary transition-colors cursor-pointer"
        >
          LUMEN
        </button>
      </div>

      <main className="w-full flex-1 flex items-center justify-center px-margin py-space-xl bg-surface">
        {children}
      </main>

      <footer className="w-full px-margin py-space-lg text-center font-body-sm text-body-sm text-on-surface-variant">
        © 2027 Lumen. All rights reserved.
      </footer>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 1. SIGN IN PAGE                                                            */
/* -------------------------------------------------------------------------- */
export const SignInPage: React.FC = () => {
  const { navigate, signIn } = useLumen();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setSubmitting(true);
    try {
      const result = await authApi.login({ email: email.trim(), password });
      setAccessToken(result.token);
      signIn(result.user.email, result.user.displayName);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <div className="flex flex-col w-full">
        <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-stretch">
          {/* Left Atmospheric Panel */}
          <div className="lg:col-span-6 relative rounded-xl overflow-hidden bg-surface-container-lowest min-h-[420px] lg:min-h-[640px] flex flex-col justify-between p-space-xl shadow-xl">
            <SmartImage
              src={LUMEN_ASSETS.authSignInStill}
              alt="Screening room cinema still"
              className="absolute inset-0 w-full h-full object-cover opacity-65 transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-surface-container-lowest/60 via-transparent to-transparent" />

            <div className="relative z-10 flex items-center justify-between">
              <span className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-primary-container/20 text-primary font-label-sm text-label-sm tracking-widest uppercase backdrop-blur-md shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                LUMEN SCREENING ROOM
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant/80 tracking-widest uppercase">
                VOL. 04 / 2027
              </span>
            </div>

            <div className="relative z-10 flex flex-col gap-space-lg mt-auto">
              <blockquote className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                “Cinema, creators, and culture — illuminated.”
              </blockquote>
              <div className="flex items-center justify-between pt-space-md">
                <div className="flex items-center gap-space-sm">
                  <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined text-[18px]">movie</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label-md text-label-md text-on-surface">
                      Nocturne in Cobalt
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Dir. Elena Rostova • Official Selection
                    </span>
                  </div>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant/70 uppercase tracking-wider tabular-nums">
                  04:18
                </span>
              </div>
            </div>
          </div>

          {/* Right Authentication Card */}
          <div className="lg:col-span-6 bg-surface-container-low rounded-xl p-space-xl lg:p-12 flex flex-col justify-center shadow-xl">
            <div className="w-full max-w-md mx-auto flex flex-col gap-space-lg">
              {/* Mode Toggle Tabs */}
              <div
                className="grid grid-cols-2 p-1 rounded-lg bg-surface-container-lowest"
                role="tablist"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  onClick={() => setMode('signin')}
                  className={`py-space-sm px-space-md rounded-md font-label-lg text-label-lg transition-all ${
                    mode === 'signin'
                      ? 'bg-surface-container-high text-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  onClick={() => navigate('signup')}
                  className={`py-space-sm px-space-md rounded-md font-label-lg text-label-lg transition-all ${
                    mode === 'signup'
                      ? 'bg-surface-container-high text-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {/* Heading */}
              <div className="flex flex-col gap-space-xs">
                <h1 className="font-headline-md text-headline-md text-on-surface">
                  {mode === 'signin' ? 'Welcome back' : 'Create your account'}
                </h1>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {mode === 'signin'
                    ? 'Sign in to access your library, playlists, and creator studio.'
                    : 'Join Lumen to curate films, follow independent directors, and publish.'}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
                {mode === 'signup' && (
                  <div className="flex flex-col gap-space-xs">
                    <label
                      className="font-label-md text-label-md text-on-surface-variant"
                      htmlFor="signin-fullname"
                    >
                      Full Name
                    </label>
                    <input
                      id="signin-fullname"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Elena Rostova"
                      className="w-full bg-surface-container-lowest text-on-surface placeholder-outline rounded-lg px-space-md py-3 font-body-md text-body-md focus:outline-none focus:bg-surface-container transition-colors"
                    />
                  </div>
                )}

                <div className="flex flex-col gap-space-xs">
                  <label
                    className="font-label-md text-label-md text-on-surface-variant"
                    htmlFor="signin-email"
                  >
                    Email address
                  </label>
                  <input
                    id="signin-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@studio.com"
                    className="w-full bg-surface-container-lowest text-on-surface placeholder-outline rounded-lg px-space-md py-3 font-body-md text-body-md focus:outline-none focus:bg-surface-container transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-space-xs">
                  <label
                    className="font-label-md text-label-md text-on-surface-variant"
                    htmlFor="signin-password"
                  >
                    Password
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="signin-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full bg-surface-container-lowest text-on-surface placeholder-outline rounded-lg pl-space-md pr-12 py-3 font-body-md text-body-md focus:outline-none focus:bg-surface-container transition-colors"
                    />
                    <button
                      aria-label="Toggle password visibility"
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 text-on-surface-variant hover:text-on-surface transition-colors flex items-center justify-center p-1"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {showPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>

                {authError && <p role="alert" className="text-error font-body-sm text-body-sm">{authError}</p>}
                {mode === 'signin' && (
                  <div className="flex items-center justify-between pt-space-xs">
                    <label className="inline-flex items-center gap-space-sm cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="sr-only peer"
                      />
                      <span className="w-4 h-4 rounded bg-surface-container-lowest peer-checked:bg-primary-container flex items-center justify-center transition-colors">
                        {rememberMe && (
                          <span className="material-symbols-outlined text-[14px] text-on-primary-container">
                            check
                          </span>
                        )}
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant group-hover:text-on-surface transition-colors">
                        Remember me
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => navigate('forgot-password')}
                      className="font-label-md text-label-md text-primary hover:text-primary-fixed transition-colors"
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-space-xs py-3 px-space-lg rounded-lg bg-primary-container hover:bg-primary text-on-primary-container font-label-lg text-label-lg transition-all shadow-md hover:shadow-lg active:scale-[0.99] disabled:opacity-60"
                >
                  {submitting ? 'Signing in…' : 'Sign In'}
                </button>
              </form>

              <div className="relative flex items-center justify-center my-space-xs">
                <div className="w-full h-px bg-surface-container-high" />
                <span className="px-space-md bg-surface-container-low font-body-sm text-body-sm text-on-surface-variant whitespace-nowrap">
                  or continue with
                </span>
                <div className="w-full h-px bg-surface-container-high" />
              </div>

              {/* SSO Buttons */}
              <div className="grid grid-cols-3 gap-space-sm">
                <button
                  type="button"
                  onClick={() => setAuthError('Social sign-in is not configured yet. Use email and password.')}
                  className="flex items-center justify-center gap-space-xs py-2.5 px-space-md rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md transition-colors"
                >
                  <svg aria-hidden="true" className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  <span>Google</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAuthError('Social sign-in is not configured yet. Use email and password.')}
                  className="flex items-center justify-center gap-space-xs py-2.5 px-space-md rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md transition-colors"
                >
                  <svg aria-hidden="true" className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                  </svg>
                  <span>Apple</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAuthError('Social sign-in is not configured yet. Use email and password.')}
                  className="flex items-center justify-center gap-space-xs py-2.5 px-space-md rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md transition-colors"
                >
                  <svg aria-hidden="true" className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path
                      clipRule="evenodd"
                      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                      fillRule="evenodd"
                    />
                  </svg>
                  <span>GitHub</span>
                </button>
              </div>

              <p className="font-body-sm text-body-sm text-on-surface-variant text-center pt-space-xs">
                By continuing, you agree to Lumen’s{' '}
                <button
                  type="button"
                  onClick={() => navigate('settings')}
                  className="text-on-surface hover:text-primary transition-colors underline underline-offset-2"
                >
                  Terms of Service
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={() => navigate('settings')}
                  className="text-on-surface hover:text-primary transition-colors underline underline-offset-2"
                >
                  Privacy Policy
                </button>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </AuthShell>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. SIGN UP PAGE                                                            */
/* -------------------------------------------------------------------------- */
export const SignUpPage: React.FC = () => {
  const { navigate, signIn, updateUser } = useLumen();

  const [step, setStep] = useState<1 | 2>(1);
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [developmentCode, setDevelopmentCode] = useState('');
  const [fullname, setFullname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [verified, setVerified] = useState(false);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (step !== 2) return;
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, secondsLeft]);

  const goToStep = (next: 1 | 2) => {
    setStep(next);
    if (next === 2) {
      setSecondsLeft(45);
      setTimeout(() => otpRefs.current[0]?.focus(), 60);
    }
  };

  const handleOtpChange = (index: number, raw: string) => {
    const val = raw.replace(/[^0-9]/g, '').slice(-1);
    const next = [...otp];
    next[index] = val;
    setOtp(next);
    if (val && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/[^0-9]/g, '')
      .slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    pasted.split('').forEach((c, i) => {
      next[i] = c;
    });
    setOtp(next);
    const focusIdx = Math.min(pasted.length, 5);
    otpRefs.current[focusIdx]?.focus();
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setSubmitting(true);
    try {
      const result = await authApi.register({ displayName: fullname.trim(), email: email.trim(), password });
      setDevelopmentCode(result.developmentCode || '');
      setOtp(['', '', '', '', '', '']);
      goToStep(2);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setSubmitting(true);
    try {
      const result = await authApi.verifyEmail({ email: email.trim(), code: otp.join('') });
      setAccessToken(result.token);
      updateUser({
        displayName: result.user.displayName,
        email: result.user.email,
        handle: result.user.handle,
        avatar: result.user.avatar || '',
        bio: result.user.bio || '',
        location: result.user.location || '',
        signedIn: true
      });
      setVerified(true);
      window.setTimeout(() => signIn(result.user.email, result.user.displayName), 400);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Email verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell>
      <div className="flex flex-col w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-stretch w-full max-w-6xl mx-auto">
          {/* Left Panel */}
          <div className="lg:col-span-6 relative rounded-xl overflow-hidden bg-surface-container-lowest shadow-xl min-h-[540px] flex flex-col justify-between p-space-xl">
            <SmartImage
              src={LUMEN_ASSETS.authSignUpStill}
              alt="Screening room projector beam"
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/60 to-transparent pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-tertiary/10 pointer-events-none" />

            <div className="relative z-10 flex items-center justify-between gap-space-md">
              <span className="inline-flex items-center gap-space-xs bg-surface-container-high/90 backdrop-blur-md text-on-surface px-space-md py-space-xs rounded-full font-label-sm text-label-sm uppercase tracking-wider shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                Lumen Screening Room
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">
                VOL. 04 / 2027
              </span>
            </div>

            <div className="relative z-10 flex flex-col gap-space-lg mt-auto pt-space-xl">
              <blockquote className="font-headline-lg text-headline-lg text-on-surface">
                “Cinema, creators, and culture — illuminated.”
              </blockquote>
              <div className="flex items-center justify-between gap-space-md pt-space-md bg-surface-container-lowest/40 backdrop-blur-sm rounded-lg px-space-md py-space-sm">
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-primary text-lg">
                    movie
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                    Nocturne in 35mm • Dir. Elena Rostova
                  </span>
                </div>
                <span className="font-label-sm text-label-sm text-tertiary tabular-nums">
                  02:14:08
                </span>
              </div>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="w-full max-w-md bg-surface-container rounded-xl p-space-xl shadow-xl relative overflow-hidden">
              <div className="bg-primary/10 blur-3xl rounded-full w-48 h-48 absolute -top-16 -right-16 pointer-events-none" />

              {/* Step Switcher */}
              <div className="relative z-10 flex items-center justify-between mb-space-lg bg-surface-container-low p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className={`flex-1 py-space-xs px-space-sm rounded-md font-label-md text-label-md transition-all ${
                    step === 1
                      ? 'bg-surface-container-high text-on-surface'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  1. Account Details
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className={`flex-1 py-space-xs px-space-sm rounded-md font-label-md text-label-md transition-all ${
                    step === 2
                      ? 'bg-surface-container-high text-on-surface'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  2. Verify OTP
                </button>
              </div>

              {/* Step 1 Panel */}
              {step === 1 && (
                <div className="relative z-10 flex flex-col gap-space-lg">
                  <div className="flex flex-col gap-space-xs">
                    <h1 className="font-headline-md text-headline-md text-on-surface">
                      Create your account
                    </h1>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      Join independent filmmakers and curators on Lumen.
                    </p>
                  </div>

                  {authError && <p role="alert" className="text-error font-body-sm text-body-sm">{authError}</p>}
                  <form
                    onSubmit={handleRegisterSubmit}
                    className="flex flex-col gap-space-md"
                  >
                    <div className="flex flex-col gap-space-xs">
                      <label
                        className="font-label-md text-label-md text-on-surface-variant"
                        htmlFor="signup-fullname"
                      >
                        Full Name
                      </label>
                      <input
                        id="signup-fullname"
                        type="text"
                        required
                        value={fullname}
                        onChange={(e) => setFullname(e.target.value)}
                        placeholder="Elena Rostova"
                        className="w-full bg-surface-container-low text-on-surface placeholder-outline rounded-lg px-space-md py-3 font-body-md text-body-md focus:outline-none focus:bg-surface-container-high transition-colors"
                      />
                    </div>

                    <div className="flex flex-col gap-space-xs">
                      <label
                        className="font-label-md text-label-md text-on-surface-variant"
                        htmlFor="signup-email"
                      >
                        Email address
                      </label>
                      <input
                        id="signup-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="elena@lumen.film"
                        className="w-full bg-surface-container-low text-on-surface placeholder-outline rounded-lg px-space-md py-3 font-body-md text-body-md focus:outline-none focus:bg-surface-container-high transition-colors"
                      />
                    </div>

                    <div className="flex flex-col gap-space-xs">
                      <label
                        className="font-label-md text-label-md text-on-surface-variant"
                        htmlFor="signup-password"
                      >
                        Password
                      </label>
                      <div className="relative flex items-center">
                        <input
                          id="signup-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Create a strong password"
                          className="w-full bg-surface-container-low text-on-surface placeholder-outline rounded-lg pl-space-md pr-11 py-3 font-body-md text-body-md focus:outline-none focus:bg-surface-container-high transition-colors"
                        />
                        <button
                          aria-label="Toggle password visibility"
                          type="button"
                          onClick={() => setShowPassword((s) => !s)}
                          className="absolute right-3 text-on-surface-variant hover:text-on-surface transition-colors flex items-center justify-center"
                        >
                          <span className="material-symbols-outlined text-xl">
                            {showPassword ? 'visibility_off' : 'visibility'}
                          </span>
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full mt-space-xs bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary font-label-lg text-label-lg py-3 rounded-lg transition-all shadow-md flex items-center justify-center gap-space-sm"
                    >
                      <span>{submitting ? 'Creating account…' : 'Continue'}</span>
                      <span className="material-symbols-outlined text-lg">arrow_forward</span>
                    </button>
                  </form>

                  <div className="flex items-center gap-space-md my-space-xs">
                    <div className="flex-1 h-px bg-surface-container-highest" />
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Or continue with
                    </span>
                    <div className="flex-1 h-px bg-surface-container-highest" />
                  </div>

                  <div className="grid grid-cols-3 gap-space-sm">
                    <button
                      type="button"
                      onClick={() => signIn('elena@lumen.film', fullname || 'Elena Rostova')}
                      className="bg-surface-container-high hover:bg-surface-bright text-on-surface rounded-lg py-2.5 px-space-sm font-label-md text-label-md flex items-center justify-center gap-space-xs transition-colors"
                    >
                      <span className="material-symbols-outlined text-lg">globe</span>
                      <span>Google</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => signIn('elena@lumen.film', fullname || 'Elena Rostova')}
                      className="bg-surface-container-high hover:bg-surface-bright text-on-surface rounded-lg py-2.5 px-space-sm font-label-md text-label-md flex items-center justify-center gap-space-xs transition-colors"
                    >
                      <span className="material-symbols-outlined text-lg">laptop_mac</span>
                      <span>Apple</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => signIn('elena@lumen.film', fullname || 'Elena Rostova')}
                      className="bg-surface-container-high hover:bg-surface-bright text-on-surface rounded-lg py-2.5 px-space-sm font-label-md text-label-md flex items-center justify-center gap-space-xs transition-colors"
                    >
                      <span className="material-symbols-outlined text-lg">code</span>
                      <span>GitHub</span>
                    </button>
                  </div>

                  <p className="text-center font-body-sm text-body-sm text-on-surface-variant">
                    Already have an account?
                    <button
                      type="button"
                      onClick={() => navigate('signin')}
                      className="text-primary hover:text-primary-fixed font-label-md text-label-md transition-colors ml-1"
                    >
                      Sign In
                    </button>
                  </p>
                </div>
              )}

              {/* Step 2 Panel: OTP Verification */}
              {step === 2 && (
                <div className="relative z-10 flex flex-col gap-space-lg">
                  <div className="flex flex-col gap-space-xs">
                    <div className="w-10 h-10 rounded-full bg-primary/15 text-primary flex items-center justify-center mb-space-xs">
                      <span className="material-symbols-outlined">mark_email_read</span>
                    </div>
                    <h2 className="font-headline-md text-headline-md text-on-surface">
                      Verify your email
                    </h2>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      Enter the 6-digit verification code sent to{' '}
                      <span className="text-on-surface font-label-md text-label-md">
                        {email.trim() || 'elena@lumen.film'}
                      </span>
                      .
                    </p>
                  </div>

                  {developmentCode && <p className="rounded-lg bg-primary/10 text-primary p-space-sm font-body-sm text-body-sm">Development verification code: <strong>{developmentCode}</strong></p>}
                  {authError && <p role="alert" className="text-error font-body-sm text-body-sm">{authError}</p>}
                  <form onSubmit={handleVerifySubmit} className="flex flex-col gap-space-lg">
                    <div className="grid grid-cols-6 gap-space-sm">
                      {otp.map((digit, idx) => (
                        <input
                          key={idx}
                          ref={(el) => {
                            otpRefs.current[idx] = el;
                          }}
                          aria-label={`Digit ${idx + 1}`}
                          inputMode="numeric"
                          maxLength={1}
                          type="text"
                          value={digit}
                          onChange={(e) => handleOtpChange(idx, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                          onPaste={handleOtpPaste}
                          className="w-full h-12 text-center bg-surface-container-low text-on-surface font-headline-md text-headline-md rounded-lg focus:outline-none focus:bg-surface-container-high transition-all tabular-nums"
                        />
                      ))}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || otp.join('').length !== 6}
                      className={`w-full font-label-lg text-label-lg py-3 rounded-lg transition-all shadow-md flex items-center justify-center gap-space-sm disabled:opacity-60 ${
                        verified
                          ? 'bg-primary text-on-primary'
                          : 'bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary'
                      }`}
                    >
                      <span>{verified ? 'Account Verified' : submitting ? 'Verifying…' : 'Verify & Create Account'}</span>
                      <span className="material-symbols-outlined text-lg">
                        {verified ? 'verified' : 'check_circle'}
                      </span>
                    </button>
                  </form>

                  <div className="flex items-center justify-between pt-space-xs">
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className="inline-flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant hover:text-on-surface transition-colors"
                    >
                      <span className="material-symbols-outlined text-base">arrow_back</span>
                      <span>Back to details</span>
                    </button>
                    <button
                      type="button"
                      disabled={secondsLeft > 0 || submitting}
                      onClick={async () => {
                        setAuthError('');
                        try {
                          const result = await authApi.resendVerification(email.trim());
                          setDevelopmentCode(result.developmentCode || '');
                          setSecondsLeft(45);
                        } catch (error) {
                          setAuthError(error instanceof Error ? error.message : 'Could not resend the code.');
                        }
                      }}
                      className="font-label-md text-label-md text-on-surface-variant disabled:opacity-60 hover:text-primary transition-colors tabular-nums"
                    >
                      {secondsLeft > 0
                        ? `Resend code in 00:${String(secondsLeft).padStart(2, '0')}`
                        : 'Resend code'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AuthShell>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. FORGOT PASSWORD PAGE                                                    */
/* -------------------------------------------------------------------------- */
export const ForgotPasswordPage: React.FC = () => {
  const { navigate } = useLumen();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [resetEmail, setResetEmail] = useState('curator@lumen.film');
  const [otp, setOtp] = useState<string[]>(['4', '8', '2', '9', '1', '0']);
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [mismatchError, setMismatchError] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (step !== 2 || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, secondsLeft]);

  const goToStep = (next: 1 | 2 | 3) => {
    setStep(next);
    if (next === 2) {
      setSecondsLeft(45);
    }
  };

  const handleOtpChange = (idx: number, raw: string) => {
    const val = raw.replace(/[^0-9]/g, '').slice(-1);
    const next = [...otp];
    next[idx] = val;
    setOtp(next);
    if (val && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const passwordScore = (() => {
    let score = 0;
    if (newPassword.length >= 6) score += 1;
    if (newPassword.length >= 10) score += 1;
    if (/[A-Z]/.test(newPassword) && /[0-9]/.test(newPassword)) score += 1;
    if (/[^A-Za-z0-9]/.test(newPassword)) score += 1;
    return score;
  })();

  const strengthLabels = ['Enter password', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthText = newPassword.length === 0 ? strengthLabels[0] : strengthLabels[passwordScore];

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmPassword && newPassword !== confirmPassword) {
      setMismatchError(true);
      return;
    }
    setMismatchError(false);
    setResetSuccess(true);
    setTimeout(() => {
      navigate('signin');
    }, 1400);
  };

  return (
    <AuthShell>
      <div className="flex flex-col w-full">
        <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-stretch">
          {/* Left Panel */}
          <div className="lg:col-span-6 relative rounded-xl overflow-hidden bg-surface-container-lowest shadow-xl min-h-[420px] lg:min-h-[640px] flex flex-col justify-between p-space-xl">
            <SmartImage
              src={LUMEN_ASSETS.authForgotStill}
              alt="Screening room volumetric projector still"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/60 to-surface-container-lowest/30" />

            <div className="relative z-10 flex items-center justify-between gap-space-md">
              <span className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-surface-container/80 backdrop-blur-md font-label-sm text-label-sm uppercase tracking-wider text-primary">
                <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                LUMEN SCREENING ROOM
              </span>
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">
                VOL. 04 / 2027
              </span>
            </div>

            <div className="relative z-10 flex flex-col gap-space-lg mt-auto">
              <blockquote className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                “Cinema, creators, and culture — illuminated.”
              </blockquote>
              <div className="flex items-center justify-between gap-space-md pt-space-md">
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm uppercase text-tertiary">
                    Featured Selection
                  </span>
                  <span className="font-body-md text-body-md text-on-surface">
                    Nocturne in Obsidian — Dir. Elena Vance
                  </span>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant">
                  movie_filter
                </span>
              </div>
            </div>
          </div>

          {/* Right Recovery Card */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="w-full max-w-md bg-surface-container rounded-xl shadow-xl p-space-xl flex flex-col gap-space-lg">
              {/* Step Tabs */}
              <div
                aria-label="Password reset steps"
                className="flex items-center justify-between gap-space-xs bg-surface-container-low p-space-xs rounded-lg"
                role="tablist"
              >
                {(
                  [
                    { id: 1, label: '01. Request' },
                    { id: 2, label: '02. Verify' },
                    { id: 3, label: '03. Reset' },
                  ] as { id: 1 | 2 | 3; label: string }[]
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => goToStep(t.id)}
                    className={`flex-1 py-space-xs px-space-sm rounded-md font-label-sm text-label-sm uppercase transition-colors ${
                      step === t.id
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Step 1: Request Code */}
              {step === 1 && (
                <div className="flex flex-col gap-space-lg">
                  <div className="flex flex-col gap-space-xs">
                    <h1 className="font-headline-md text-headline-md text-on-surface">
                      Reset your password
                    </h1>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      Enter the email address associated with your Lumen account. We’ll send a
                      6-digit verification code.
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      goToStep(2);
                    }}
                    className="flex flex-col gap-space-md"
                  >
                    <div className="flex flex-col gap-space-xs">
                      <label
                        className="font-label-md text-label-md text-on-surface-variant"
                        htmlFor="reset-email"
                      >
                        Email address
                      </label>
                      <div className="relative flex items-center">
                        <span className="material-symbols-outlined absolute left-space-md text-on-surface-variant text-[20px]">
                          mail
                        </span>
                        <input
                          id="reset-email"
                          type="email"
                          required
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                          placeholder="you@domain.com"
                          className="w-full bg-surface-container-low text-on-surface placeholder:text-outline rounded-lg py-3 pl-11 pr-space-md font-body-md text-body-md focus:outline-none focus:bg-surface-container-high transition-colors"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container font-label-lg text-label-lg py-3 px-space-lg rounded-lg transition-colors flex items-center justify-center gap-space-sm shadow-md"
                    >
                      <span>Send Verification Code</span>
                      <span className="material-symbols-outlined text-[18px]">
                        arrow_forward
                      </span>
                    </button>
                  </form>

                  <div className="flex items-center justify-center pt-space-xs">
                    <button
                      type="button"
                      onClick={() => navigate('signin')}
                      className="inline-flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                      <span>Back to Sign In</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: OTP Verification */}
              {step === 2 && (
                <div className="flex flex-col gap-space-lg">
                  <div className="flex flex-col gap-space-xs">
                    <h2 className="font-headline-md text-headline-md text-on-surface">
                      Enter verification code
                    </h2>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      We sent a 6-digit code to{' '}
                      <span className="text-on-surface font-medium">
                        {resetEmail || 'curator@lumen.film'}
                      </span>
                      .
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      goToStep(3);
                    }}
                    className="flex flex-col gap-space-lg"
                  >
                    <div className="grid grid-cols-6 gap-space-sm">
                      {otp.map((digit, idx) => (
                        <input
                          key={idx}
                          ref={(el) => {
                            otpRefs.current[idx] = el;
                          }}
                          aria-label={`Digit ${idx + 1}`}
                          inputMode="numeric"
                          maxLength={1}
                          type="text"
                          value={digit}
                          onChange={(e) => handleOtpChange(idx, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                          className="w-full h-12 text-center bg-surface-container-low text-on-surface rounded-lg font-headline-sm text-headline-sm focus:outline-none focus:bg-surface-container-high transition-colors tabular-nums"
                        />
                      ))}
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container font-label-lg text-label-lg py-3 px-space-lg rounded-lg transition-colors flex items-center justify-center gap-space-sm shadow-md"
                    >
                      <span>Verify Code</span>
                      <span className="material-symbols-outlined text-[18px]">verified</span>
                    </button>
                  </form>

                  <div className="flex items-center justify-between font-body-sm text-body-sm">
                    <button
                      type="button"
                      onClick={() => setSecondsLeft(45)}
                      className="text-on-surface-variant hover:text-primary transition-colors tabular-nums"
                    >
                      Resend code in{' '}
                      <span className="text-on-surface font-medium">
                        {secondsLeft > 0
                          ? `00:${String(secondsLeft).padStart(2, '0')}`
                          : 'Now'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className="text-primary hover:underline font-label-md text-label-md"
                    >
                      Change email
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: New Password */}
              {step === 3 && (
                <div className="flex flex-col gap-space-lg">
                  <div className="flex flex-col gap-space-xs">
                    <h2 className="font-headline-md text-headline-md text-on-surface">
                      Create new password
                    </h2>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      Choose a strong password of at least 8 characters to secure your screening
                      room.
                    </p>
                  </div>

                  <form onSubmit={handleResetSubmit} className="flex flex-col gap-space-md">
                    <div className="flex flex-col gap-space-xs">
                      <label
                        className="font-label-md text-label-md text-on-surface-variant"
                        htmlFor="new-password"
                      >
                        New Password
                      </label>
                      <div className="relative flex items-center">
                        <input
                          id="new-password"
                          type={showNewPw ? 'text' : 'password'}
                          required
                          value={newPassword}
                          onChange={(e) => {
                            setNewPassword(e.target.value);
                            setMismatchError(false);
                          }}
                          placeholder="Enter new password"
                          className="w-full bg-surface-container-low text-on-surface placeholder:text-outline rounded-lg py-3 pl-space-md pr-11 font-body-md text-body-md focus:outline-none focus:bg-surface-container-high transition-colors"
                        />
                        <button
                          aria-label="Toggle password visibility"
                          type="button"
                          onClick={() => setShowNewPw((s) => !s)}
                          className="absolute right-space-md text-on-surface-variant hover:text-on-surface transition-colors"
                        >
                          <span className="material-symbols-outlined text-[20px]">
                            {showNewPw ? 'visibility_off' : 'visibility'}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Password Strength Indicator */}
                    <div className="flex flex-col gap-space-xs">
                      <div className="grid grid-cols-4 gap-space-xs">
                        {[0, 1, 2, 3].map((idx) => (
                          <div
                            key={idx}
                            className={`h-1.5 rounded-full transition-colors ${
                              idx < passwordScore
                                ? passwordScore >= 3
                                  ? 'bg-primary'
                                  : 'bg-tertiary'
                                : 'bg-surface-container-high'
                            }`}
                          />
                        ))}
                      </div>
                      <div className="flex items-center justify-between font-label-sm text-label-sm">
                        <span className="text-on-surface-variant">Password strength</span>
                        <span
                          className={
                            passwordScore >= 3
                              ? 'text-primary'
                              : passwordScore >= 1
                                ? 'text-tertiary'
                                : 'text-on-surface-variant'
                          }
                        >
                          {strengthText}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-space-xs">
                      <label
                        className="font-label-md text-label-md text-on-surface-variant"
                        htmlFor="confirm-password"
                      >
                        Confirm Password
                      </label>
                      <div className="relative flex items-center">
                        <input
                          id="confirm-password"
                          type={showConfirmPw ? 'text' : 'password'}
                          required
                          value={confirmPassword}
                          onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            setMismatchError(false);
                          }}
                          placeholder="Re-enter new password"
                          className="w-full bg-surface-container-low text-on-surface placeholder:text-outline rounded-lg py-3 pl-space-md pr-11 font-body-md text-body-md focus:outline-none focus:bg-surface-container-high transition-colors"
                        />
                        <button
                          aria-label="Toggle confirm password visibility"
                          type="button"
                          onClick={() => setShowConfirmPw((s) => !s)}
                          className="absolute right-space-md text-on-surface-variant hover:text-on-surface transition-colors"
                        >
                          <span className="material-symbols-outlined text-[20px]">
                            {showConfirmPw ? 'visibility_off' : 'visibility'}
                          </span>
                        </button>
                      </div>
                      {mismatchError && (
                        <span className="font-body-sm text-body-sm text-error">
                          Passwords do not match.
                        </span>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container font-label-lg text-label-lg py-3 px-space-lg rounded-lg transition-colors flex items-center justify-center gap-space-sm shadow-md mt-space-xs"
                    >
                      <span>Reset Password</span>
                      <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    </button>
                  </form>

                  {resetSuccess && (
                    <div className="flex items-center gap-space-sm bg-surface-container-high text-primary p-space-md rounded-lg font-body-sm text-body-sm">
                      <span
                        className="material-symbols-outlined text-[20px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        check_circle
                      </span>
                      <span>Password updated. Redirecting you to Sign In…</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AuthShell>
  );
};
