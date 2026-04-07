import React from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import RentalHistory from '../components/dashboard/RentalHistory';
import UpdateProfile from '../components/dashboard/UpdateProfile';

const Dashboard: React.FC = () => {
    const { user, logout } = useAuth();

    React.useEffect(() => {
        api.post('/rentals/check-fines', {}, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        }).catch(err => console.log('Fine scan check failed', err));
    }, []);

    return (
        <div>
            {/* Header Start */}
            <div className="container-fluid bg-breadcrumb mb-5">
                <div className="container text-center py-5" style={{ maxWidth: '900px' }}>
                    <h4 className="text-white display-4 mb-4 wow fadeInDown">Dashboard</h4>
                </div>
            </div>
            {/* Header End */}

            <div className="container pb-5">
                <div className="row">
                    <div className="col-md-3 mb-4">
                        <div className="card shadow-sm border-0 h-100">
                            <div className="card-body text-center">
                                <div className="mb-3 d-flex justify-content-center">
                                    {(user?.profile_picture) ? (
                                        <img
                                            src={`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'}${user.profile_picture}`}
                                            alt="Profile"
                                            className="rounded-circle border overflow-hidden object-fit-cover shadow-sm"
                                            style={{ width: '80px', height: '80px' }}
                                        />
                                    ) : (
                                        <i className="fas fa-user-circle text-primary" style={{ fontSize: '4rem' }}></i>
                                    )}
                                </div>
                                <h5 className="card-title">{user?.name || 'Account'}</h5>
                                <p className="card-text text-muted">{user?.email}</p>
                                <button className="btn btn-outline-danger w-100 mt-3" onClick={logout}>
                                    Logout
                                </button>
                                {user?.is_admin && (
                                    <a href="/admin" className="btn btn-outline-primary w-100 mt-2">
                                        Admin Panel
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="col-md-9">
                        <UpdateProfile />
                        <RentalHistory />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
