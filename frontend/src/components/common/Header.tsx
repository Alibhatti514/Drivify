import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import NotificationTray from './NotificationTray';
import { useAuth } from '../../context/AuthContext';

const Header: React.FC = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };
    return (
        <>
            {/* Topbar Start */}
            <div className="container-fluid topbar bg-secondary d-none d-xl-block w-100">
                <div className="container">
                    <div className="row gx-0 align-items-center" style={{ height: '45px' }}>
                        <div className="col-lg-6 text-center text-lg-start mb-lg-0">
                            <div className="d-flex flex-wrap">
                                <a href="#" className="text-muted me-4"><i className="fas fa-map-marker-alt text-primary me-2"></i>Thokar Niaz baig, Lahore</a>
                                <a href="https://wa.me/923252003786" target="_blank" rel="noreferrer" className="text-muted me-4"><i className="fas fa-phone-alt text-primary me-2"></i>+92352003786</a>
                                <a href="mailto:support.drivify@gmail.com" className="text-muted me-0"><i className="fas fa-envelope text-primary me-2"></i>support.drivify@gmail.com</a>
                            </div>
                        </div>
                        <div className="col-lg-6 text-center text-lg-end">
                            <div className="d-flex align-items-center justify-content-end">
                                <a href="#" className="btn btn-light btn-sm-square rounded-circle me-3"><i className="fab fa-facebook-f"></i></a>
                                <a href="#" className="btn btn-light btn-sm-square rounded-circle me-3"><i className="fab fa-twitter"></i></a>
                                <a href="#" className="btn btn-light btn-sm-square rounded-circle me-3"><i className="fab fa-instagram"></i></a>
                                <a href="#" className="btn btn-light btn-sm-square rounded-circle me-0"><i className="fab fa-linkedin-in"></i></a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* Topbar End */}

            {/* Navbar Start */}
            <div className="container-fluid nav-bar sticky-top px-0 px-lg-4 py-2 py-lg-0">
                <div className="container">
                    <nav className="navbar navbar-expand-lg navbar-light">
                        <Link to="/" className="navbar-brand p-0">
                            <h1 className="display-6 text-primary"><i className="fas fa-car-alt me-3"></i>Drivify</h1>
                        </Link>
                        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarCollapse">
                            <span className="fa fa-bars"></span>
                        </button>
                        <div className="collapse navbar-collapse" id="navbarCollapse">
                            <div className="navbar-nav mx-auto py-0">
                                <NavLink to="/" className={({ isActive }) => `nav-item nav-link ${isActive ? 'active' : ''}`}>Home</NavLink>
                                <NavLink to="/about" className={({ isActive }) => `nav-item nav-link ${isActive ? 'active' : ''}`}>About</NavLink>
                                <NavLink to="/vehicles" className={({ isActive }) => `nav-item nav-link ${isActive ? 'active' : ''}`}>Vehicles</NavLink>
                                <a href="https://thedrivifyblog.blogspot.com/" target="_blank" rel="noreferrer" className="nav-item nav-link">Blog</a>
                                <NavLink to="/contact" className={({ isActive }) => `nav-item nav-link ${isActive ? 'active' : ''}`}>Contact</NavLink>
                            </div>

                            {isAuthenticated ? (
                                <div className="d-flex align-items-center">
                                    <NotificationTray />
                                    <div className="nav-item dropdown">
                                        <a href="#" className="nav-link dropdown-toggle btn btn-primary text-white rounded-pill py-2 px-4 d-flex align-items-center" data-bs-toggle="dropdown">
                                            {user?.profile_picture ? (
                                                <img src={`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'}${user.profile_picture}`} alt="Avatar" className="rounded-circle me-2 object-fit-cover" style={{ width: '24px', height: '24px' }} />
                                            ) : (
                                                <i className="fas fa-user-circle me-2"></i>
                                            )}
                                            {user?.name || (user?.is_admin ? 'Admin' : 'User')}
                                        </a>
                                        <div className="dropdown-menu m-0">
                                            <Link to={user?.is_admin ? "/admin" : "/dashboard"} className="dropdown-item">
                                                {user?.is_admin ? "Admin Panel" : "User Panel"}
                                            </Link>
                                            <button onClick={handleLogout} className="dropdown-item text-danger">Logout</button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <Link to="/login" className="btn btn-primary rounded-pill py-2 px-4">Login / Sign up</Link>
                            )}
                        </div>
                    </nav>
                </div>
            </div>
            {/* Navbar End */}
        </>
    );
};

export default Header;
