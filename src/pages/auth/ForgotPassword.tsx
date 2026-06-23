import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Mail, Loader2, AlertCircle, CheckCircle2, ChevronLeft, Package } from 'lucide-react';
import { motion } from 'motion/react';

export default function ForgotPassword() {
    const { register, handleSubmit, formState: { errors } } = useForm();
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const onSubmit = async (data: any) => {
        setIsLoading(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        setSuccess(true);
        setIsLoading(false);
    };

    return (
        <div className="min-h-screen bg-black/40 backdrop-blur-sm flex items-center justify-center  p-6">
        {/* <div className="min-h-screen bg-black/40 backdrop-blur-sm flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans"> */}
            <div className="w-full max-w-md">
                <div className="text-center mb-10">
                    <Link to="/login" className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-xl shadow-blue-200 mb-4 transition-transform hover:scale-105">
                        <Package size={32} />
                    </Link>
                    <h1 className="text-3xl font-black tracking-tight text-green-100">Reset Password</h1>
                    <p className="mt-2 text-gray-50 font-medium">We'll send you a link to recover your account</p>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white/80 backdrop-blur-lg p-8 md:p-12 rounded-[2.5rem] shadow-2xl shadow-gray-200 border border-gray-100"
                    // className="bg-white/80 backdrop-blur-lg py-12 px-10 shadow-2xl shadow-black/20 sm:rounded-[3rem] border border-white/40"
                >
                    {success ? (
                        <div className="text-center">
                            <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-600 mb-6 border-4 border-white shadow-lg">
                                <CheckCircle2 size={40} />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900 mb-2">Check your email</h2>
                            <p className="text-gray-500 text-sm leading-relaxed mb-8">
                                If an account exists for that email, we've sent instructions to reset your password.
                            </p>
                            <Link to="/login" className="flex items-center justify-center gap-2 text-blue-600 font-bold hover:text-blue-700 transition-colors">
                                <ChevronLeft size={20} />
                                <span>Back to Login</span>
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Workspace Email</label>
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

                            <button
                                disabled={isLoading}
                                type="submit"
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-5 rounded-[1.5rem] transition-all shadow-xl shadow-blue-100 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {isLoading ? <Loader2 size={24} className="animate-spin" /> : 'Send Reset Link'}
                            </button>

                            <Link to="/login" className="flex items-center justify-center gap-2 text-gray-400 font-bold hover:text-gray-600 transition-colors">
                                <ChevronLeft size={20} />
                                <span>Return to Sign In</span>
                            </Link>
                        </form>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
