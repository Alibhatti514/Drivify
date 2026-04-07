import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const UpdateProfile: React.FC = () => {
    const { user, token } = useAuth();
    const [name, setName] = useState(user?.name || '');
    const [pictureFile, setPictureFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState('');

    const [otpOverlay, setOtpOverlay] = useState(false);
    const [otpCode, setOtpCode] = useState('');
    const [timeLeft, setTimeLeft] = useState(0);

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        if (timeLeft > 0) {
            timerRef.current = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
        }
        return () => clearTimeout(timerRef.current as ReturnType<typeof setTimeout>);
    }, [timeLeft]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setPictureFile(e.target.files[0]);
            setPreviewUrl(URL.createObjectURL(e.target.files[0]));
        }
    };

    const requestOtp = async () => {
        setError('');
        setMessage('');
        try {
            await api.post('/auth/request-profile-otp', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setOtpOverlay(true);
            setTimeLeft(60);
            setMessage('A 6-digit verification code has been sent to your email.');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to request security code.');
        }
    };

    const handleUpdateInitiation = (e: React.FormEvent) => {
        e.preventDefault();
        requestOtp();
    };

    const submitProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setMessage('');
        try {
            const formData = new FormData();
            formData.append('name', name);
            formData.append('otp_code', otpCode);
            if (pictureFile) {
                formData.append('picture', pictureFile);
            }

            await api.put('/users/me', formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOtpOverlay(false);
            setOtpCode('');
            setMessage('Profile successfully updated! Please refresh the page to see changes globally.');

            // Force a reload to let AuthContext dynamically rehydrate everywhere automatically
            setTimeout(() => {
                window.location.reload();
            }, 2000);

        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to verify OTP or update profile. Code may be invalid or expired.');
        }
    };

    return (
        <div className="card shadow-sm border-0 mb-4 position-relative">
            <div className="card-body">
                <h5 className="card-title mb-4">Update Profile</h5>

                {message && <div className="alert alert-success">{message}</div>}
                {error && <div className="alert alert-danger">{error}</div>}

                <form onSubmit={handleUpdateInitiation}>
                    <div className="row g-3">
                        <div className="col-12 text-center mb-3">
                            <div className="d-inline-block position-relative">
                                {(previewUrl || user?.profile_picture) ? (
                                    <img
                                        src={previewUrl || `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'}${user?.profile_picture}`}
                                        alt="Profile Overview"
                                        className="rounded-circle border overflow-hidden object-fit-cover shadow-sm"
                                        style={{ width: '120px', height: '120px' }}
                                    />
                                ) : (
                                    <i className="fas fa-user-circle text-muted" style={{ fontSize: '120px' }}></i>
                                )}
                            </div>
                            <div className="mt-3">
                                <label htmlFor="profilePicture" className="btn btn-outline-secondary btn-sm rounded-pill px-4">
                                    <i className="fas fa-camera me-2"></i> {pictureFile ? 'Change Photo' : 'Upload Photo'}
                                </label>
                                <input
                                    type="file"
                                    id="profilePicture"
                                    className="d-none"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                />
                            </div>
                        </div>

                        <div className="col-12">
                            <label className="form-label">Full Name</label>
                            <input
                                type="text"
                                className="form-control"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="col-12">
                            <button className="btn btn-primary w-100 py-2" type="submit">Update Profile</button>
                        </div>
                    </div>
                </form>
            </div>

            {/* OTP Overlay Modal Lock */}
            {otpOverlay && (
                <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" style={{ backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 9999 }}>
                    <div className="bg-white p-4 rounded shadow-lg mx-3" style={{ maxWidth: '400px', width: '100%' }}>
                        <h4 className="mb-3 text-center">Security Verification</h4>
                        <p className="text-muted text-center small mb-4">
                            We've sent a 6-digit confirmation code to <strong>{user?.email}</strong>.
                            <br />It expires in exactly 1 minute.
                        </p>

                        <form onSubmit={submitProfileUpdate}>
                            <div className="mb-3">
                                <input
                                    type="text"
                                    className="form-control text-center fs-4 fw-bold tracking-wide"
                                    placeholder="------"
                                    maxLength={6}
                                    value={otpCode}
                                    onChange={e => setOtpCode(e.target.value)}
                                    required
                                    autoFocus
                                />
                            </div>

                            <button type="submit" className="btn btn-primary w-100 mb-3 py-2">Verify & Save</button>

                            <div className="d-flex justify-content-between align-items-center">
                                <button type="button" className="btn btn-link text-decoration-none text-muted p-0" onClick={() => setOtpOverlay(false)}>Cancel Update</button>

                                <button
                                    type="button"
                                    className={`btn btn-sm ${timeLeft > 0 ? 'btn-secondary disabled' : 'btn-outline-primary'}`}
                                    onClick={requestOtp}
                                >
                                    {timeLeft > 0 ? `Resend Code (${timeLeft}s)` : 'Resend Code'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UpdateProfile;
