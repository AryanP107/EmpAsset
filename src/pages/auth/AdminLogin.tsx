import React, { useState } from 'react';
import '../../bootstrap-custom.scss';
import { useAuth } from '@/src/context/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '@/src/services/api';

export default function Login() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const onSubmit = async (data: any) => {
        setIsLoading(true);
        setError('');
        try {
            const response = await api.post('/auth/login', {
                email: data.email,
                password: data.password
            });
            login(response.data.user, response.data.token);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Invalid credentials or account inactive.');
        } finally {
            setIsLoading(false);
        }
    };
    return (
        <article className="container-fluid vh-100 d-flex justify-content-center align-items-center bg-dark text-light" style={{ minHeight: '100vh', backgroundColor: '#0f172a' }}>
            <section className="row w-100 justify-content-center">
                <div className="col-12 col-md-8 col-lg-5 col-xl-4">
                    <div className="card shadow-lg border-0" style={{ backgroundColor: 'rgba(30, 41, 59, 0.7)', backdropFilter: 'blur(10px)', color: '#f8fafc', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                        <div className="card-body p-5">

                            <header className="mb-4 text-center">
                                <div className="mb-3 d-flex justify-content-center align-items-center bg-primary rounded-circle" style={{ width: '48px', height: '48px', margin: '0 auto' }}>
                                    <span className="text-white fw-bold">A</span>
                                </div>
                                <h2 className="fw-bold mb-2">Welcome Back</h2>
                                <p className="text-secondary" style={{ color: '#94a3b8' }}>Please enter your details to sign in.</p>
                            </header>

                            <form>
                                <div className="mb-4">
                                    <label htmlFor="emailInput" className="form-label fw-semibold">Email address</label>
                                    <input
                                        type="email"
                                        className="form-control bg-dark border-secondary text-light shadow-none"
                                        id="emailInput"
                                        placeholder="name@example.com"
                                        required
                                        style={{ backgroundColor: '#0f172a', borderColor: '#334155' }}
                                    />
                                </div>

                                <div className="mb-4">
                                    <label htmlFor="passwordInput" className="form-label fw-semibold">Password</label>
                                    <input
                                        type="password"
                                        className="form-control bg-dark border-secondary text-light shadow-none"
                                        id="passwordInput"
                                        placeholder="••••••••"
                                        required
                                        style={{ backgroundColor: '#0f172a', borderColor: '#334155' }}
                                    />
                                </div>

                                <div className="d-flex justify-content-between align-items-center mb-4">
                                    <div className="form-check">
                                        <input className="form-check-input" type="checkbox" id="rememberMe" style={{ borderColor: '#334155' }} />
                                        <label className="form-check-label text-secondary" htmlFor="rememberMe" style={{ color: '#94a3b8' }}>
                                            Remember me
                                        </label>
                                    </div>
                                    <a href="#" className="text-primary text-decoration-none">Forgot password?</a>
                                </div>

                                <div className="d-grid gap-3">
                                    <button className="btn btn-primary btn-lg" type="submit">Sign In</button>
                                    <button className="btn btn-outline-light btn-lg d-flex justify-content-center align-items-center" type="button" style={{ borderColor: '#334155' }}>
                                        <svg className="me-2" width="20" height="20" viewBox="0 0 24 24" fill="none">
                                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                        </svg>
                                        Continue with Google
                                    </button>
                                </div>
                            </form>

                            <footer className="mt-5 text-center">
                                <p className="mb-0 text-secondary" style={{ color: '#94a3b8' }}>
                                    Don't have an account? <a href="#" className="text-white text-decoration-none fw-semibold">Sign Up</a>
                                </p>
                            </footer>

                        </div>
                    </div>
                </div>
            </section>
        </article>
    );
}
