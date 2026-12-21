import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import heroback from '../assets/homepage/banner_back.png';
import logo from '../assets/logos/logo2.svg';
import apiClient from '../api/client';
// import { useAuth } from '../context/AuthContext';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../store/slices/authSlice';

const successMessage = 'Login successful! Redirecting...';

const getAssetUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http') || path.startsWith('data:')) return path;
  let baseUrl = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api/v1', '') 
    : 'http://localhost:5000';
  if (baseUrl.endsWith('/')) baseUrl = baseUrl.slice(0, -1);
  const safePath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${safePath}`;
};

const Login = () => {
  const navigate = useNavigate();
  // const { loginContext } = useAuth();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const isAdminMode = searchParams.get('mode') === 'admin';
  const { executeRecaptcha } = useGoogleReCaptcha();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [redirectPath, setRedirectPath] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [customLogo, setCustomLogo] = useState(logo);

  useEffect(() => {
    apiClient.get('/cms/section/global_general_settings')
      .then(res => {
        const dbLogo = res.data?.data?.content?.adminLoginLogo;
        if (dbLogo) setCustomLogo(getAssetUrl(dbLogo));
      })
      .catch(err => console.error('Failed to load custom logo', err));
  }, []);

  useEffect(() => {
    if (!redirectPath) return;

    const timeout = setTimeout(() => navigate(redirectPath, { replace: true }), 1500);
    return () => clearTimeout(timeout);
  }, [navigate, redirectPath]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || redirectPath) return;

    setError('');
    setLoading(true);

    if (!executeRecaptcha) {
      setError("Security verification is still loading. Please try again in a moment.");
      setLoading(false);
      return;
    }

    try {
      const recaptchaToken = await executeRecaptcha('login');

      const endpoint = isAdminMode ? '/auth/admin-login' : '/auth/login';
      const payload = {
        ...formData,
        recaptchaToken
      };

      const res = await apiClient.post(endpoint, payload);
      const { data } = res;

      const loggedInUser = data.data.user;
      const roleSlug = loggedInUser?.systemRole?.slug?.toUpperCase();
      const isAdmin = roleSlug === 'SUPER_ADMIN' || roleSlug === 'ADMIN';

      dispatch(setCredentials({ user: loggedInUser, token: data.data.accessToken }));
      setRedirectPath(isAdmin ? '/admin' : '/');
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Unable to connect to the server.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const activeColor = '#3B82F6';
  const shadowColor = 'rgba(59,130,246,0.25)';
  const isSubmitting = loading || Boolean(redirectPath);

  return (
    <div 
      className="relative flex h-dvh w-full flex-col items-center overflow-x-hidden overflow-y-auto bg-zinc-950 px-4 py-4 font-sans sm:py-6 [@media(max-height:720px)]:py-3"
      style={{
        backgroundImage: `linear-gradient(to bottom, rgba(9, 9, 11, 0.75), rgba(9, 9, 11, 0.9)), url(${heroback})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full blur-[120px]"
          style={{ backgroundColor: activeColor, opacity: 0.15 }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full blur-[120px]"
          style={{ backgroundColor: activeColor, opacity: 0.1 }}
        />
      </div>

      <div 
        className="relative my-auto flex w-full max-w-md shrink-0 flex-col items-center rounded-[2rem] border bg-zinc-950/45 p-5 text-white shadow-2xl backdrop-blur-2xl sm:px-8 sm:py-6 [@media(max-height:720px)]:py-4"
        style={{
          borderColor: 'rgba(255, 255, 255, 0.08)',
          boxShadow: `0 0 50px ${shadowColor}, inset 0 0 20px rgba(255, 255, 255, 0.02)`,
        }}
      >
        {/* Logo Section */}
        <div className="mb-4 flex max-w-full select-none flex-col items-center [@media(max-height:720px)]:mb-2">
          <Link to="/" className="flex max-w-full items-center justify-center transition-opacity hover:opacity-90">
            <img 
              src={customLogo} 
              alt="Subhaakritee Logo" 
              className="h-10 w-auto object-contain brightness-0 invert md:h-12 [@media(max-height:720px)]:h-8"
            />
          </Link>
          <div className="mt-3 text-center text-[9px] uppercase tracking-[0.22em] opacity-60 [@media(max-height:720px)]:mt-1">
            The Design People
          </div>
        </div>

        <h2 className="mb-3 text-center text-2xl font-bold tracking-wide text-zinc-100 [@media(max-height:720px)]:mb-2">
          {isAdminMode ? 'Admin Portal Sign In' : 'Welcome Back'}
        </h2>

        <div className="mb-3 grid w-full [@media(max-height:720px)]:mb-2">
          {error && (
            <div role="alert" className="col-start-1 row-start-1 flex min-h-16 items-center gap-3 rounded-2xl border border-red-500/30 bg-red-950/45 px-3 py-2 text-sm text-red-200 sm:px-4 animate-shake animate-duration-300 [@media(max-height:720px)]:min-h-14">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
          <div
            aria-hidden="true"
            className={`col-start-1 row-start-1 flex min-h-16 items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-950/45 px-3 py-2 text-sm text-emerald-200 sm:px-4 [@media(max-height:720px)]:min-h-14 ${redirectPath ? '' : 'invisible'}`}
          >
            <CheckCircle className="h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>{successMessage}</span>
          </div>
        </div>
        <div role="status" className="sr-only">{redirectPath ? successMessage : ''}</div>

        <form onSubmit={handleSubmit} className="w-full space-y-5 [@media(max-height:720px)]:space-y-3">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400 tracking-wider uppercase block">
              Email Address
            </label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500 group-focus-within:text-white transition-colors" />
              <input 
                type="email" 
                name="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                placeholder="you@example.com"
                className="w-full pl-12 pr-4 py-3.5 bg-zinc-900/60 border border-white/10 rounded-2xl text-white placeholder:text-zinc-600 focus:outline-none transition-all duration-300 text-sm [@media(max-height:720px)]:py-2.5"
                style={{ borderColor: 'rgba(255, 255, 255, 0.08)' }}
                onFocus={(e) => {
                  e.target.style.borderColor = activeColor;
                  e.target.style.boxShadow = `0 0 12px rgba(59,130,246,0.2)`;
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-400 tracking-wider uppercase block">
                Password
              </label>
              <Link 
                to="/forgot-password" 
                className="text-xs text-zinc-500 hover:text-white transition-colors"
              >
                Forgot?
              </Link>
            </div>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500 group-focus-within:text-white transition-colors" />
              <input 
                type={showPassword ? 'text' : 'password'} 
                name="password"
                required
                value={formData.password}
                onChange={handleInputChange}
                placeholder="••••••••"
                className="w-full pl-12 pr-12 py-3.5 bg-zinc-900/60 border border-white/10 rounded-2xl text-white placeholder:text-zinc-600 focus:outline-none transition-all duration-300 text-sm [@media(max-height:720px)]:py-2.5"
                style={{ borderColor: 'rgba(255, 255, 255, 0.08)' }}
                onFocus={(e) => {
                  e.target.style.borderColor = activeColor;
                  e.target.style.boxShadow = `0 0 12px rgba(59,130,246,0.2)`;
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                  e.target.style.boxShadow = 'none';
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            aria-label="Sign In"
            className="w-full py-4 px-6 rounded-2xl font-semibold text-sm tracking-wide transition-all duration-300 flex items-center justify-center gap-2 group active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none cursor-pointer mt-6 [@media(max-height:720px)]:mt-3 [@media(max-height:720px)]:py-3"
            style={{
              backgroundColor: activeColor,
              color: 'white',
              boxShadow: `0 4px 20px ${shadowColor}`,
            }}
          >
            {isSubmitting ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>
        <div className="mt-5 text-center text-sm text-zinc-400 [@media(max-height:720px)]:mt-3">
          New to subAAkritee?{' '}
          <Link to="/register" className="text-blue-500 hover:text-blue-400 font-medium transition-colors">
            Sign Up
          </Link>
        </div>

        <div className="mt-5 w-full space-y-3 border-t border-white/10 pt-4 text-center [@media(max-height:720px)]:mt-3 [@media(max-height:720px)]:space-y-2 [@media(max-height:720px)]:pt-3">
          <p className="text-[10px] text-zinc-500 leading-relaxed max-w-[280px] mx-auto">
            This site is protected by reCAPTCHA and the Google{' '}
            <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer" className="text-blue-500 hover:text-blue-400 hover:underline transition-colors">Privacy Policy</a> and{' '}
            <a href="https://policies.google.com/terms" target="_blank" rel="noreferrer" className="text-blue-500 hover:text-blue-400 hover:underline transition-colors">Terms of Service</a> apply.
          </p>
          <p className="text-[10px] text-zinc-600 leading-relaxed max-w-[280px] mx-auto">
            Secured access using corporate credentials. Managed by internal IT operations &trade;.
          </p>
        </div>
        
      </div>
    </div>
  );
};

export default Login;
