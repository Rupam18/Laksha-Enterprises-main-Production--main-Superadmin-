import React, { useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Card, Input, Button, LoadingSpinner } from '../../components/common';
import authApi from '../../services/authApi';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    phone: '',
    companyName: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [step, setStep] = useState('email'); // 'email', 'otp', 'details'
  const [otp, setOtp] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);
  const [resendDisabled, setResendDisabled] = useState(false);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handlePhoneChange = e => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10); // Remove all non-digits and limit to 10 digits
    setForm(prev => ({ ...prev, phone: value }));
  };

  const handleOtpChange = e => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(value);
  };

  // OTP Timer effect
  React.useEffect(() => {
    let interval = null;
    if (otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer(timer => timer - 1);
      }, 1000);
    } else if (otpTimer === 0) {
      setResendDisabled(false);
    }
    return () => clearInterval(interval);
  }, [otpTimer]);

  const startOtpTimer = () => {
    setOtpTimer(60);
    setResendDisabled(true);
  };

  const sendOTP = async () => {
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Please enter a valid email address');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await authApi.sendRegistrationOTP(form.email);
      setStep('otp');
      startOtpTimer();
    } catch (err) {
      // Debug logging
      console.error('Send OTP Error:', err);
      
      // Handle specific error cases
      if (err.message?.includes('already registered')) {
        setError('This email is already registered. Please use a different email or try logging in.');
      } else if (err.message?.includes('Invalid email')) {
        setError('Please enter a valid email address.');
      } else {
        setError(err.message || 'Failed to send OTP. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const verifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await authApi.verifyRegistrationOTP({ email: form.email, otp });
      setOtpVerified(true);
      setStep('details');
    } catch (err) {
      // Handle specific OTP error cases
      if (err.message?.includes('expired')) {
        setError('OTP code has expired. Please request a new one.');
      } else if (err.message?.includes('Invalid OTP')) {
        setError('Invalid OTP code. Please check and try again.');
      } else {
        setError(err.message || 'Invalid OTP. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const resendOTP = async () => {
    if (resendDisabled) return;
    await sendOTP();
  };

  const passwordChecks = useMemo(() => {
    const value = String(form.password || '');
    return {
      minLength: value.length >= 8,
      hasUpper: /[A-Z]/.test(value),
      hasLower: /[a-z]/.test(value),
      hasNumberOrSymbol: /[0-9]|[^A-Za-z0-9]/.test(value),
    };
  }, [form.password]);

  const passwordStrength = useMemo(() => {
    const score = [
      passwordChecks.minLength,
      passwordChecks.hasUpper,
      passwordChecks.hasLower,
      passwordChecks.hasNumberOrSymbol,
    ].filter(Boolean).length;
    return Math.min(score, 4);
  }, [passwordChecks]);

  const canSubmit = useMemo(() => {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email || '');
    const phoneOk = (form.phone || '').trim().length >= 7;
    const passwordOk = passwordStrength >= 3;
    const passwordsMatch = (form.confirmPassword || '') === (form.password || '');
    return (
      form.fullName.trim().length >= 2 &&
      form.username.trim().length >= 3 &&
      form.companyName.trim().length >= 2 &&
      emailOk &&
      phoneOk &&
      passwordOk && passwordsMatch &&
      acceptTerms &&
      !submitting
    );
  }, [form, submitting, passwordStrength, acceptTerms]);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!canSubmit || !otpVerified) return;
    setSubmitting(true);
    setError('');
    try {
      // Remove confirmPassword from the request as it's only for frontend validation
      const { confirmPassword, ...registrationData } = form;
      await authApi.register(registrationData);
      navigate('/login');
    } catch (err) {
      // Handle specific registration error cases
      if (err.message?.includes('not verified')) {
        setError('Please complete email verification first.');
      } else if (err.message?.includes('already registered')) {
        setError('This email is already registered. Please try logging in.');
      } else {
        setError(err.message || 'Registration failed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-amber-50 flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Right-side illustration panel (shown on md+) */}
        <div className="hidden md:block rounded-2xl relative overflow-hidden shadow-xl border border-amber-100">
          <div
            className="absolute inset-0 bg-center bg-cover z-0"
            style={{ backgroundImage: `url(${process.env.PUBLIC_URL}/images/register-side.jpg)` }}
          />
          {/* Subtle dark overlay to increase logo contrast */}
          <div className="absolute inset-0 bg-black/35 z-10" />
          <img
            src={`${process.env.PUBLIC_URL}/images/logo-square.png`}
            alt="Logo"
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
            style={{ width: '512px', height: '512px' }}
          />
          <div className="pb-[65%]" />
        </div>

        {/* Right: form */}
        <Card className="p-6 md:p-8 border border-amber-100 shadow-xl">
          {/* Back to Website Button */}
          <div className="mb-6">
            <Link 
              to="/" 
              className="inline-flex items-center gap-2 text-gray-600 hover:text-amber-600 transition-all duration-300 group"
            >
              <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center group-hover:bg-amber-100 transition-all duration-300">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </div>
              <span className="text-sm font-medium">Back to Website</span>
            </Link>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Create Account</h1>
              {step === 'email' && <p className="text-sm text-gray-600 mt-1">Enter your email to get started</p>}
              {step === 'otp' && <p className="text-sm text-gray-600 mt-1">Enter the OTP sent to {form.email}</p>}
              {step === 'details' && <p className="text-sm text-gray-600 mt-1">Complete your registration details</p>}
            </div>
            <Link to="/login" className="text-sm text-amber-600 hover:text-amber-700 hover:underline">Already have an account?</Link>
          </div>

          {error && <div className="mt-4 rounded-md bg-red-50 border border-red-100 text-red-700 text-sm p-3">{error}</div>}

          {/* Step 1: Email Input */}
          {step === 'email' && (
            <div className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <Input 
                  name="email" 
                  type="email" 
                  placeholder="you@company.com" 
                  value={form.email} 
                  onChange={handleChange} 
                  required 
                />
              </div>
              <Button 
                type="button" 
                onClick={sendOTP} 
                disabled={submitting || !form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)}
                className="w-full h-11 rounded-full bg-amber-500 hover:bg-amber-600 text-white"
              >
                {submitting ? <LoadingSpinner size="sm" /> : 'Send OTP'}
              </Button>
            </div>
          )}

          {/* Step 2: OTP Verification */}
          {step === 'otp' && (
            <div className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Enter OTP</label>
                <Input 
                  name="otp" 
                  type="text" 
                  placeholder="123456" 
                  value={otp} 
                  onChange={handleOtpChange} 
                  maxLength={6}
                  className="text-center text-2xl tracking-widest"
                />
                <p className="text-xs text-gray-500 mt-1">Enter the 6-digit code sent to your email</p>
              </div>
              <div className="flex gap-2">
                <Button 
                  type="button" 
                  onClick={verifyOTP} 
                  disabled={submitting || otp.length !== 6}
                  className="flex-1 h-11 rounded-full bg-amber-500 hover:bg-amber-600 text-white"
                >
                  {submitting ? <LoadingSpinner size="sm" /> : 'Verify OTP'}
                </Button>
                <Button 
                  type="button" 
                  onClick={resendOTP} 
                  disabled={resendDisabled || submitting}
                  variant="outline"
                  className="h-11 px-4"
                >
                  {resendDisabled ? `${otpTimer}s` : 'Resend'}
                </Button>
              </div>
              {!otpVerified && (
                <button 
                  type="button" 
                  onClick={() => setStep('email')}
                  className="text-sm text-amber-600 hover:text-amber-700 hover:underline"
                >
                  ← Change email address
                </button>
              )}
            </div>
          )}

          {/* Step 3: Registration Details */}
          {step === 'details' && (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full name</label>
                <div className="relative">
                  <Input name="fullName" placeholder="e.g. Neeraj Kumar" value={form.fullName} onChange={handleChange} required />
                  {form.fullName.trim().length >= 2 && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600 text-sm">✓</span>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                <div className="relative">
                  <Input name="companyName" placeholder="e.g. Laksha Enterprises" value={form.companyName} onChange={handleChange} required />
                  {form.companyName.trim().length >= 2 && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600 text-sm">✓</span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <div className="relative">
                  <Input name="username" placeholder="e.g. neeraj" value={form.username} onChange={handleChange} required />
                  {form.username.trim().length >= 3 && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600 text-sm">✓</span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <div className="relative">
                  <Input 
                    name="email" 
                    type="email" 
                    placeholder="you@company.com" 
                    value={form.email} 
                    onChange={handleChange} 
                    required 
                    disabled={otpVerified}
                    className={otpVerified ? 'bg-gray-100 cursor-not-allowed' : ''}
                  />
                  {otpVerified ? (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600 text-sm">✓</span>
                  ) : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email || '') ? (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600 text-sm">✓</span>
                  ) : null}
                </div>
                {otpVerified && (
                  <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Email verified and locked
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <div className="relative">
                  <Input 
                    name="phone" 
                    type="tel"
                    placeholder="Enter 10-digit phone number" 
                    value={form.phone} 
                    onChange={handlePhoneChange} 
                    required 
                  />
                  {(form.phone || '').trim().length === 10 && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600 text-sm">✓</span>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <Input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="At least 8 characters"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(s => !s)}
                  className="absolute inset-y-0 right-2 my-auto px-2 text-gray-500 hover:text-gray-700"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {/* Strength meter */}
              <div className="mt-2 flex items-center gap-2">
                {[0,1,2,3].map(i => (
                  <div key={i} className={`h-1.5 w-1/4 rounded ${i < passwordStrength ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                ))}
                <span className="text-xs text-gray-500 ml-2">Password strength</span>
              </div>
              {/* Password requirements */}
              <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-600">
                <li className={`flex items-center gap-2 ${passwordChecks.minLength ? 'text-green-600' : ''}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${passwordChecks.minLength ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                  At least 8 characters
                </li>
                <li className={`flex items-center gap-2 ${passwordChecks.hasUpper ? 'text-green-600' : ''}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${passwordChecks.hasUpper ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                  Uppercase letter
                </li>
                <li className={`flex items-center gap-2 ${passwordChecks.hasLower ? 'text-green-600' : ''}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${passwordChecks.hasLower ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                  Lowercase letter
                </li>
                <li className={`flex items-center gap-2 ${passwordChecks.hasNumberOrSymbol ? 'text-green-600' : ''}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${passwordChecks.hasNumberOrSymbol ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                  Number or symbol
                </li>
              </ul>
            </div>

            {/* Confirm password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Re-type password</label>
              <div className="relative">
                <Input
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Re-enter password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />
                {form.confirmPassword && form.confirmPassword === form.password ? (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600 text-sm">✓</span>
                ) : null}
              </div>
              {form.confirmPassword && form.confirmPassword !== form.password && (
                <div className="text-xs text-red-600 mt-1">Passwords do not match</div>
              )}
            </div>

            {/* Terms */}
            <div className="pt-1">
              <label className="inline-flex items-start gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  className="mt-1 accent-amber-500"
                  checked={acceptTerms}
                  onChange={e => setAcceptTerms(e.target.checked)}
                />
                <span>I accept the <a href="#" className="text-amber-600 hover:underline">Privacy Policy</a> and <a href="#" className="text-amber-600 hover:underline">Terms</a>.</span>
              </label>
            </div>

            <Button type="submit" disabled={!canSubmit || !otpVerified} className="w-full h-11 rounded-full bg-amber-500 hover:bg-amber-600 text-white">
              {submitting ? <LoadingSpinner size="sm" /> : 'Create account'}
            </Button>
            <Button type="button" variant="outline" className="w-full h-11" onClick={() => navigate('/login')}>Back to Login</Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;


