import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './AuthPage.css';

const AuthPage: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    
    // Determine active side based on URL natively
    const isSignupRoute = location.pathname === '/signup';
    const [isActive, setIsActive] = useState(isSignupRoute);

    useEffect(() => {
        setIsActive(location.pathname === '/signup');
    }, [location.pathname]);

    // --- Login State ---
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [loginError, setLoginError] = useState('');
    const [loginLoading, setLoginLoading] = useState(false);

    // --- Signup State ---
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [signupEmail, setSignupEmail] = useState('');
    const [signupPassword, setSignupPassword] = useState('');
    const [signupError, setSignupError] = useState('');
    const [signupSuccess, setSignupSuccess] = useState('');
    const [resendStatus, setResendStatus] = useState('');
    const [registeredEmail, setRegisteredEmail] = useState('');
    const [signupLoading, setSignupLoading] = useState(false);
    
    // --- Forgot Password / Reset State ---
    const [showForgotModal, setShowForgotModal] = useState(false);
    const [resetStep, setResetStep] = useState<1 | 2>(1);
    const [forgotEmail, setForgotEmail] = useState('');
    const [resetToken, setResetToken] = useState('');
    const [resetNewPassword, setResetNewPassword] = useState('');
    const [forgotMessage, setForgotMessage] = useState('');
    const [forgotError, setForgotError] = useState('');
    const [forgotLoading, setForgotLoading] = useState(false);

    const handleLoginSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoginError('');
        setLoginLoading(true);
        try {
            await new Promise(res => setTimeout(res, 800)); // Artificial latency for visual flair
            const payload = { email: loginEmail, password: loginPassword };
            const res = await api.post('/auth/login', payload);
            const token = res.data.access_token;
            
            const userRes = await api.get('/users/me', {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            const loggedInUser = userRes.data;
            loggedInUser.is_admin = loggedInUser.role === 'ADMIN';
            
            login(token, loggedInUser);
            navigate('/');
        } catch (err: any) {
            setLoginError(err.response?.data?.detail || 'Login failed');
        } finally {
            setLoginLoading(false);
        }
    };

    const handleSignupSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSignupError('');
        setSignupSuccess('');
        setSignupLoading(true);
        try {
            await new Promise(res => setTimeout(res, 800)); // Artificial latency for visual flair
            await api.post('/auth/signup', {
                email: signupEmail,
                password: signupPassword,
                name: `${firstName} ${lastName}`.trim()
            });

            setRegisteredEmail(signupEmail);
            setSignupSuccess('Verification email sent. Please verify your email before logging in.');
            setFirstName(''); setLastName(''); setSignupEmail(''); setSignupPassword('');
        } catch (err: any) {
            const rawError = err.response?.data?.detail || 'Signup failed';
            setSignupError(rawError);
        } finally {
            setSignupLoading(false);
        }
    };

    const handleResend = async () => {
        if (!registeredEmail) return;
        setResendStatus('Sending...');
        try {
            const res = await api.post('/auth/resend-verification', { email: registeredEmail });
            setResendStatus(res.data.message || 'Verification link resent successfully!');
        } catch (err: any) {
            setResendStatus(err.response?.data?.detail || 'Failed to resend verification link.');
        }
    };

    const handleForgotPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setForgotError('');
        setForgotMessage('');
        setForgotLoading(true);
        try {
            await new Promise(res => setTimeout(res, 800)); // Artificial latency
            await api.post(`/auth/forgot-password?email=${encodeURIComponent(forgotEmail)}`);
            setForgotMessage(''); // clear generic message so the UI renders Step 2
            setResetStep(2);
        } catch (err: any) {
            setForgotError(err.response?.data?.detail || 'Failed to process request.');
        } finally {
            setForgotLoading(false);
        }
    };

    const handleResetPasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setForgotError('');
        setForgotMessage('');
        setForgotLoading(true);
        try {
            await new Promise(res => setTimeout(res, 800)); // Artificial latency
            const res = await api.post(`/auth/reset-password?token=${encodeURIComponent(resetToken)}&new_password=${encodeURIComponent(resetNewPassword)}`);
            setForgotMessage(res.data.message || 'Password updated successfully!');
            // After success, give them a moment before closing or letting them close
            // So we don't reset step immediately.
            setResetStep(1); // Although resetStep=1, having forgotMessage means it shows the success UI
        } catch (err: any) {
            setForgotError(err.response?.data?.detail || 'Invalid or expired token.');
        } finally {
            setForgotLoading(false);
        }
    };

    return (
        <div className="auth-page-wrapper">
            <div className={`auth-container ${isActive ? 'active' : ''}`}>
                
                {/* LOGIN FORM */}
                <div className="form-box login">
                    <form onSubmit={handleLoginSubmit}>
                        <h1 className="text-primary mb-4">Login</h1>
                        {loginError && <div className="alert alert-danger p-2 small">{loginError}</div>}
                        
                        <div className="auth-input-box">
                            <input type="email" placeholder="Email" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} required />
                            <i className="bx bxs-envelope text-primary"></i>
                        </div>
                        <div className="auth-input-box">
                            <input type="password" placeholder="Password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} required />
                            <i className="bx bxs-lock-alt text-primary"></i>
                        </div>
                        <div className="forgot-link">
                            <Link to="#" onClick={(e) => { e.preventDefault(); setShowForgotModal(true); setResetStep(1); setForgotError(''); setForgotMessage(''); setForgotEmail(loginEmail); setResetToken(''); setResetNewPassword(''); }}>Forgot Password?</Link>
                        </div>
                        <button type="submit" className="auth-btn" disabled={loginLoading}>
                            {loginLoading ? (
                                <div className="dots-loader">
                                    <span></span><span></span><span></span>
                                </div>
                            ) : 'Login'}
                        </button>
                    </form>
                </div>

                {/* REGISTER FORM */}
                <div className="form-box register">
                    <form onSubmit={handleSignupSubmit}>
                        <h1 className="text-primary mb-3">Registration</h1>
                        {signupError && <div className="alert alert-danger p-2 small">{signupError}</div>}
                        {signupSuccess && (
                            <div className="alert alert-success p-2 small text-center mb-0">
                                {signupSuccess}
                                <br />
                                <button type="button" className="btn btn-link py-0 text-decoration-none small" onClick={handleResend}>
                                    Resend email
                                </button>
                                {resendStatus && <div className="text-success mt-1 fw-bold">{resendStatus}</div>}
                            </div>
                        )}
                        
                        <div className="d-flex gap-2">
                            <div className="auth-input-box my-2">
                                <input type="text" placeholder="First Name" value={firstName} onChange={e => setFirstName(e.target.value)} required />
                            </div>
                            <div className="auth-input-box my-2">
                                <input type="text" placeholder="Last Name" value={lastName} onChange={e => setLastName(e.target.value)} required />
                            </div>
                        </div>
                        <div className="auth-input-box my-2">
                            <input type="email" placeholder="Email Address" value={signupEmail} onChange={e => setSignupEmail(e.target.value)} required />
                            <i className="bx bxs-envelope text-primary"></i>
                        </div>
                        <div className="auth-input-box mt-2 mb-4">
                            <input type="password" placeholder="Password" value={signupPassword} onChange={e => setSignupPassword(e.target.value)} required />
                            <i className="bx bxs-lock-alt text-primary"></i>
                        </div>
                        
                        <button type="submit" className="auth-btn mt-2" disabled={signupLoading}>
                            {signupLoading ? (
                                <div className="dots-loader">
                                    <span></span><span></span><span></span>
                                </div>
                            ) : 'Register'}
                        </button>
                    </form>
                </div>

                {/* TOGGLE PANEL OVELLAY */}
                <div className="toggle-box">
                    <div className="toggle-panel toggle-left">
                        <h1>Hello, Welcome!</h1>
                        <p>Don't have an account on Drivify?</p>
                        <button type="button" className="auth-btn register-btn" onClick={() => navigate('/signup')}>
                            Register
                        </button>
                    </div>

                    <div className="toggle-panel toggle-right">
                        <h1>Welcome Back!</h1>
                        <p>Already have an account?</p>
                        <button type="button" className="auth-btn login-btn" onClick={() => navigate('/login')}>
                            Login
                        </button>
                    </div>
                </div>

            </div>
            
            {/* FORGOT PASSWORD MODAL */}
            {showForgotModal && (
                <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(3px)' }} tabIndex={-1}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content shadow-lg border-0">
                            <div className="modal-header bg-primary text-white border-0">
                                <h5 className="modal-title fw-bold">Reset Password</h5>
                                <button type="button" className="btn-close btn-close-white" onClick={() => setShowForgotModal(false)}></button>
                            </div>
                            <div className="modal-body p-4">
                                {forgotError && <div className="alert alert-danger">{forgotError}</div>}
                                {forgotMessage && resetStep === 1 ? (
                                    <div className="text-center py-3">
                                        <i className="fas fa-check-circle text-success" style={{ fontSize: '4rem' }}></i>
                                        <p className="fw-bold mt-3">{forgotMessage}</p>
                                        <button className="btn btn-outline-primary mt-2 w-100" onClick={() => setShowForgotModal(false)}>Back to Login</button>
                                    </div>
                                ) : resetStep === 1 ? (
                                    <form onSubmit={handleForgotPassword}>
                                        <p className="text-muted small mb-4">Enter your registered email address and we'll securely drop a 6-character recovery OTP directly to your inbox.</p>
                                        <div className="mb-4 text-start">
                                            <label className="form-label text-muted fw-bold">Email Address</label>
                                            <input type="email" className="form-control form-control-lg" placeholder="user@example.com" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} required autoFocus />
                                        </div>
                                        <div className="d-grid mt-2 shadow-sm">
                                            <button type="submit" className="btn btn-primary btn-lg" disabled={forgotLoading}>
                                                {forgotLoading ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="fas fa-paper-plane me-2"></i>}
                                                {forgotLoading ? 'Dispatching Transport...' : 'Request Reset Code'}
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <form onSubmit={handleResetPasswordSubmit}>
                                        <p className="text-muted small text-center mb-4">Auth code dispatched to <b>{forgotEmail}</b></p>
                                        <div className="mb-3 text-start">
                                            <label className="form-label text-muted fw-bold">6-Digit Reset Code</label>
                                            <input type="text" className="form-control form-control-lg text-center tracking-wide fw-bold" placeholder="------" maxLength={6} value={resetToken} onChange={e => setResetToken(e.target.value)} required autoFocus />
                                        </div>
                                        <div className="mb-4 text-start">
                                            <label className="form-label text-muted fw-bold">New Password</label>
                                            <input type="password" className="form-control form-control-lg" placeholder="••••••••" value={resetNewPassword} onChange={e => setResetNewPassword(e.target.value)} required />
                                        </div>
                                        <div className="d-grid mt-2 shadow-sm">
                                            <button type="submit" className="btn btn-primary btn-lg" disabled={forgotLoading}>
                                                {forgotLoading ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="fas fa-lock me-2"></i>}
                                                {forgotLoading ? 'Verifying & Saving...' : 'Update Password'}
                                            </button>
                                        </div>
                                        <button type="button" className="btn btn-link text-decoration-none shadow-none text-muted mt-2 w-100" onClick={() => setResetStep(1)}>Back</button>
                                    </form>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AuthPage;
