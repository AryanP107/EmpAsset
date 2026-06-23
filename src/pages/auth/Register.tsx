import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Package,
  Phone,
  Shield,
  User,
  UserCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { cn } from '../../lib/utils';
import api from '../../services/api';

export default function Register() {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid }
  } = useForm({
    mode: 'onChange'
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  // Password strength logic
  const password = useWatch({ control, name: 'password', defaultValue: '' });
  const [strength, setStrength] = useState(0);

  const requirements = [
    { label: 'At least 6 characters', met: password.length >= 6 },
    { label: 'Includes Uppercase', met: /[A-Z]/.test(password) },
    { label: 'Includes Number', met: /[0-9]/.test(password) },
    { label: 'Special Character', met: /[^A-Za-z0-9]/.test(password) },
  ];

  useEffect(() => {
    const metCount = requirements.filter(r => r.met).length;
    setStrength(metCount);
  }, [password]);

  const strengthColor = strength <= 2 ? 'bg-red-500' : strength <= 4 ? 'bg-orange-500' : 'bg-green-500';
  const strengthText = strength <= 2 ? 'Weak' : (strength <= 4 ? 'Fair' : 'Strong');

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    setError('');
    try {
      await api.post('/auth/register', {
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        contactNumber: data.contactNumber,
        gender: data.gender,
        address: data.address,
        role: data.role
      });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      // <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-6">
      <div className="min-h-screen bg-black/40 backdrop-blur-sm flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          // className="w-full max-w-md bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-blue-100 border border-gray-100 text-center"
          className="bg-white/80 backdrop-blur-lg py-12 px-10 shadow-2xl shadow-black/20 sm:rounded-[3rem] border border-white/40"
        >
          <div className="inline-flex h-24 w-24 items-center justify-center rounded-full bg-green-50 text-green-600 mb-6 border-4 border-white shadow-lg">
            <CheckCircle2 size={48} />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Account Created!</h2>
          <p className="text-gray-500 leading-relaxed">
            Welcome to the team. You're being redirected to the login page to start your journey.
          </p>
          <div className="mt-8">
            <Loader2 className="animate-spin mx-auto text-green-600" />
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-6 py-12">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-10">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-xl shadow-blue-200 mb-4 cursor-pointer"
          >
            <Package size={32} />
          </motion.div>
          <h1 className="text-4xl font-black tracking-tight text-gray-900">Get Started</h1>
          <p className="mt-2 text-gray-500 font-medium">Create your corporate asset management profile</p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2.5rem] shadow-2xl shadow-gray-200 border border-gray-100 overflow-hidden"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="p-8 md:p-12 space-y-8">
            {error && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-medium"
              >
                <AlertCircle size={20} />
                <span>{error}</span>
              </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Personal Info */}
              <div className="space-y-6">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest px-1">Personal Details</h3>

                <div className="space-y-1">
                  <div className="relative group">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                    <input
                      {...register('fullName', { required: 'Full name is required' })}
                      className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 transition-all outline-none text-gray-900 font-medium placeholder:text-gray-400"
                      placeholder="John Doe"
                    />
                  </div>
                  {errors.fullName && <p className="text-xs text-red-500 ml-2 animate-pulse">{errors.fullName.message as string}</p>}
                </div>

                <div className="space-y-1">
                  <div className="relative group">
                    <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                    <select
                      {...register('gender', { required: 'Please select gender' })}
                      className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 transition-all outline-none text-gray-900 font-medium appearance-none"
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  {errors.gender && <p className="text-xs text-red-500 ml-2 animate-pulse">{errors.gender.message as string}</p>}
                </div>

                <div className="space-y-1">
                  <div className="relative group">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                    <input
                      {...register('contactNumber', {
                        required: 'Contact number is required',
                        pattern: { value: /^[0-9+ ]+$/, message: 'Invalid phone format' }
                      })}
                      className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 transition-all outline-none text-gray-900 font-medium placeholder:text-gray-400"
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                  {errors.contactNumber && <p className="text-xs text-red-500 ml-2 animate-pulse">{errors.contactNumber.message as string}</p>}
                </div>
              </div>

              {/* Account Info */}
              <div className="space-y-6">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest px-1">Account & Location</h3>

                <div className="space-y-1">
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                    <input
                      {...register('email', {
                        required: 'Email is required',
                        pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' }
                      })}
                      className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 transition-all outline-none text-gray-900 font-medium placeholder:text-gray-400"
                      placeholder="john@company.com"
                    />
                  </div>
                  {errors.email && <p className="text-xs text-red-500 ml-2 animate-pulse">{errors.email.message as string}</p>}
                </div>

                <div className="space-y-1">
                  <div className="relative group">
                    <Shield className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                    <select
                      {...register('role', { required: 'Please select account type' })}
                      className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 transition-all outline-none text-gray-900 font-medium appearance-none"
                    >
                      <option value="Employee">Employee Account</option>
                      <option value="Admin">Administrator Account</option>
                    </select>
                  </div>
                  {errors.role && <p className="text-xs text-red-500 ml-2 animate-pulse">{errors.role.message as string}</p>}
                </div>

                <div className="space-y-1">
                  <div className="relative group">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                    <input
                      {...register('address', { required: 'Address is required' })}
                      className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 transition-all outline-none text-gray-900 font-medium placeholder:text-gray-400"
                      placeholder="Principal Office, Tower B"
                    />
                  </div>
                  {errors.address && <p className="text-xs text-red-500 ml-2 animate-pulse">{errors.address.message as string}</p>}
                </div>

                <div className="space-y-1">
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={20} />
                    <input
                      {...register('password', {
                        required: 'Password is required',
                        minLength: { value: 6, message: 'Minimum 6 characters' }
                      })}
                      type="password"
                      className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 transition-all outline-none text-gray-900 font-medium placeholder:text-gray-400"
                      placeholder="Create Password"
                    />
                  </div>
                  {errors.password && <p className="text-xs text-red-500 ml-2 animate-pulse">{errors.password.message as string}</p>}

                  {/* Password Strength Indicator */}
                  {password && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 px-1 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-gray-400 uppercase">Security: {strengthText}</span>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4].map((step) => (
                            <div
                              key={step}
                              className={cn(
                                "h-1 w-6 rounded-full transition-all duration-500",
                                strength >= step ? strengthColor : "bg-gray-100"
                              )}
                            />
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {requirements.map((req, i) => (
                          <div key={i} className="flex items-center gap-1.5">
                            <div className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              req.met ? "bg-green-500" : "bg-gray-200"
                            )} />
                            <span className={cn(
                              "text-[9px] font-bold uppercase tracking-wider",
                              req.met ? "text-green-600" : "text-gray-400"
                            )}>
                              {req.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-6">
              <button
                disabled={isLoading || !isValid}
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-5 rounded-[1.5rem] transition-all shadow-xl shadow-blue-100 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2 group relative overflow-hidden"
              >
                {isLoading ? (
                  <Loader2 size={24} className="animate-spin" />
                ) : (
                  <>
                    <span>Create Profile</span>
                    <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>

            <p className="text-center font-medium text-gray-500">
              Already have an account?{' '}
              <Link to="/login" className="text-blue-600 hover:text-blue-700 underline underline-offset-4 decoration-2 font-bold transition-colors">
                Log in here
              </Link>
            </p>
          </form>
        </motion.div>

        <p className="text-center mt-10 text-xs text-gray-400 font-bold tracking-widest uppercase">
          EmpAsset Security Compliance &copy; 2024
        </p>
      </div>
    </div>
  );
}
