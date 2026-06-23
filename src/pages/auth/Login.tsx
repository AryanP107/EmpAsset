import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  Package,
  Mail,
  Lock,
  Loader2,
  AlertCircle,
  ChevronRight,
  ShieldCheck,
  Eye,
  EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';

export default function Login() {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid }
  } = useForm({
    mode: 'onChange'
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/";

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    setError('');
    try {
      const response = await api.post('/auth/login', {
        email: data.email,
        password: data.password
      });
      login(response.data.user, response.data.token);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid credentials or account inactive.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black/40 backdrop-blur-sm sm:px-6 p-6 lg:p-12">
    {/* <div className="min-h-screen bg-black/40 backdrop-blur-sm flex flex-col justify-center flex items-centerpy-12 sm:px-6 lg:px-8 font-sans"> */}
      <div className="w-full max-w-[1100px] grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[3rem] shadow-2xl shadow-blue-100/50 overflow-hidden border border-gray-100">

        {/* Left Side: Illustration & Welcome */}
        <div className="hidden lg:flex flex-col justify-between p-16 bg-blue-600 text-white relative overflow-hidden">
          <div className="relative z-10">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md mb-8"
            >
              <Package size={32} />
            </motion.div>
            <h1 className="text-5xl font-black tracking-tight leading-tight">
              Manage your <br /> assets with <br /> confidence.
            </h1>
            <p className="mt-6 text-blue-100 text-lg font-medium max-w-sm">
              The unified platform for inventory tracking, borrowing requests, and system auditing.
            </p>
          </div>

          <div className="relative z-10 space-y-4">
            <div className="flex -space-x-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 w-12 rounded-full border-4 border-blue-600 bg-blue-400 overflow-hidden shadow-lg">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=avatar_${i}`} alt="user" />
                </div>
              ))}
              <div className="h-12 w-12 rounded-full border-4 border-blue-600 bg-white/10 backdrop-blur-md flex items-center justify-center text-xs font-bold text-white shadow-lg">
                +2k
              </div>
            </div>
            <p className="text-sm font-bold text-blue-100 tracking-wide uppercase">Trusted by 2,000+ employees</p>
          </div>

          {/* Decorative Circles */}
          <div className="absolute -top-24 -left-24 h-64 w-64 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -right-24 h-64 w-64 bg-blue-500/30 rounded-full blur-3xl" />
        </div>

        {/* Right Side: Login Form */}
        <div className="p-8 md:p-16 lg:p-20 relative">
          <div className="text-center lg:text-left mb-12">
            <h2 className="text-3xl font-black tracking-tight text-gray-900">Sign In</h2>
            <p className="mt-2 text-gray-500 font-medium">Please enter your workspace credentials</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-medium"
                >
                  <AlertCircle size={20} />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-6">
              <div className="space-y-1">
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                  <input
                    {...register('email', {
                      required: 'Email is required',
                      pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' }
                    })}
                    className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 transition-all outline-none text-gray-900 font-medium placeholder:text-gray-400"
                    placeholder="Workspace Email"
                  />
                </div>
                {errors.email && <p className="text-xs text-red-500 ml-2 animate-pulse">{errors.email.message as string}</p>}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center mb-1.5 px-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Password</label>
                  <Link to="/forgot-password" title="Coming Soon" className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors">Forgot Password?</Link>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                  <input
                    {...register('password', { required: 'Password is required', minLength: 6 })}
                    type={showPassword ? "text" : "password"}
                    className="w-full pl-12 pr-12 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 transition-all outline-none text-gray-900 font-medium placeholder:text-gray-400"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-red-500 ml-2 animate-pulse">{errors.password.message as string}</p>}
              </div>
            </div>

            <div className="flex items-center gap-2 px-1">
              <input type="checkbox" id="remember" className="rounded-lg text-blue-600 focus:ring-blue-500" />
              <label htmlFor="remember" className="text-sm font-medium text-gray-500 cursor-pointer">Remember this device</label>
            </div>

            <div className="pt-2">
              <button
                disabled={isLoading || !isValid}
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-5 rounded-[1.5rem] transition-all shadow-xl shadow-blue-100 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2 group"
              >
                {isLoading ? (
                  <Loader2 size={24} className="animate-spin" />
                ) : (
                  <>
                    <span>Sign In to Workflow</span>
                    <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </form>

          <p className="text-center mt-12 font-medium text-gray-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-600 hover:text-blue-700 underline underline-offset-4 decoration-2 font-bold transition-colors">
              Get Started
            </Link>
          </p>

          <div className="mt-16 flex items-center justify-center gap-6 text-gray-300">
            <div className="flex items-center gap-1.5 grayscale">
              <ShieldCheck size={18} />
              <span className="text-[10px] uppercase font-black tracking-widest leading-none">OAuth Enabled</span>
            </div>
            <div className="h-4 w-px bg-gray-100" />
            <div className="flex items-center gap-1.5 grayscale">
              <span className="text-[10px] uppercase font-black tracking-widest leading-none">EmpAsset Core v1.4</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
