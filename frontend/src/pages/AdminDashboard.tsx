import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import ManageCars from '../components/admin/ManageCars';
import ManageRentals from '../components/admin/ManageRentals';
import ManageUsers from '../components/admin/ManageUsers';
import UpdateProfile from '../components/dashboard/UpdateProfile';

const AdminDashboard: React.FC = () => {
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState<'cars' | 'rentals' | 'users'>('cars');

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div>
            <div className="container-fluid bg-dark text-white p-4 mb-4">
                <div className="container d-flex justify-content-between align-items-center">
                    <h2 className="mb-0">Admin Panel</h2>
                    <button className="btn btn-outline-light btn-sm" onClick={logout}>Logout</button>
                </div>
            </div>

            <div className="container mb-5">
                <div className="row">
                    <div className="col-md-3">
                        <div className="card shadow-sm border-0 mb-4 text-center p-3">
                            <div className="mb-2 d-flex justify-content-center">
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
                            <h5 className="card-title mb-1">{user?.name || 'Admin'}</h5>
                            <p className="card-text text-muted small">{user?.email}</p>
                        </div>
                        <div className="list-group">
                            <button
                                className={`list-group-item list-group-item-action ${activeTab === 'cars' ? 'active' : ''}`}
                                onClick={() => setActiveTab('cars')}
                            >
                                Manage Cars
                            </button>
                            <button
                                className={`list-group-item list-group-item-action ${activeTab === 'rentals' ? 'active' : ''}`}
                                onClick={() => setActiveTab('rentals')}
                            >
                                Manage Rentals
                            </button>
                            <button
                                className={`list-group-item list-group-item-action ${activeTab === 'users' ? 'active' : ''}`}
                                onClick={() => setActiveTab('users')}
                            >
                                Manage Users
                            </button>
                        </div>
                    </div>
                    <div className="col-md-9">
                        <UpdateProfile />
                        {activeTab === 'cars' && <ManageCars />}
                        {activeTab === 'rentals' && <ManageRentals />}
                        {activeTab === 'users' && <ManageUsers />}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
