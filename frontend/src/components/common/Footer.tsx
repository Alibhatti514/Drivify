import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const Footer: React.FC = () => {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE');

    const handleSubscribe = async () => {
        if (!email) return;
        setStatus('LOADING');
        try {
            await api.post('/auth/subscribe', { email });
            setStatus('SUCCESS');
            setEmail('');
            setTimeout(() => setStatus('IDLE'), 3000);
        } catch (err) {
            setStatus('ERROR');
            setTimeout(() => setStatus('IDLE'), 3000);
        }
    };
    return (
        <>
            {/* Footer Start */}
            <div className="container-fluid footer py-5 mt-5 wow fadeIn" data-wow-delay="0.2s">
                <div className="container py-5">
                    <div className="row g-5">
                        <div className="col-md-6 col-lg-6 col-xl-3">
                            <div className="footer-item d-flex flex-column">
                                <div className="footer-item">
                                    <h4 className="text-white mb-4">About Us</h4>
                                    <p className="mb-3">Drivify connects you with the best car rentals, offering premium selections with intuitive service.</p>
                                </div>
                                <div className="position-relative mt-3">
                                    <input 
                                        className={`form-control rounded-pill w-100 py-3 ps-4 pe-5 ${status === 'SUCCESS' ? 'border-success' : status === 'ERROR' ? 'border-danger' : ''}`} 
                                        type="email" 
                                        placeholder={status === 'SUCCESS' ? 'Subscribed Successfully!' : 'Enter your email'} 
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        disabled={status === 'LOADING' || status === 'SUCCESS'}
                                    />
                                    <button 
                                        type="button" 
                                        onClick={handleSubscribe} 
                                        disabled={status === 'LOADING' || status === 'SUCCESS' || !email}
                                        className={`btn ${status === 'SUCCESS' ? 'btn-success' : 'btn-secondary'} rounded-pill position-absolute top-0 end-0 py-2 mt-2 me-2`}
                                    >
                                        {status === 'LOADING' ? <span className="spinner-border spinner-border-sm"></span> : status === 'SUCCESS' ? <i className="fas fa-check"></i> : 'Subscribe'}
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6 col-lg-6 col-xl-3">
                            <div className="footer-item d-flex flex-column">
                                <h4 className="text-white mb-4">Quick Links</h4>
                                <Link to="/about"><i className="fas fa-angle-right me-2"></i> About</Link>
                                <Link to="/vehicles"><i className="fas fa-angle-right me-2"></i> Cars</Link>
                                <a href="https://wa.me/923252003786" target="_blank" rel="noreferrer" className="text-muted me-4"><i className="fas fa-angle-right me-2"></i> Contact us</a>
                            </div>
                        </div>
                        <div className="col-md-6 col-lg-6 col-xl-3">
                            <div className="footer-item d-flex flex-column">
                                <h4 className="text-white mb-4">Business Hours</h4>
                                <div className="mb-3">
                                    <h6 className="text-muted mb-0">Mon - Friday:</h6>
                                    <p className="text-white mb-0">09.00 am to 07.00 pm</p>
                                </div>
                                <div className="mb-3">
                                    <h6 className="text-muted mb-0">Saturday:</h6>
                                    <p className="text-white mb-0">10.00 am to 05.00 pm</p>
                                </div>
                                <div className="mb-3">
                                    <h6 className="text-muted mb-0">Vacation:</h6>
                                    <p className="text-white mb-0">All Sunday is our vacation</p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6 col-lg-6 col-xl-3">
                            <div className="footer-item d-flex flex-column">
                                <h4 className="text-white mb-4">Contact Info</h4>
                                <a href="#"><i className="fa fa-map-marker-alt me-2"></i> Thokar Niaz baig Lahore,Pakistan 53700</a>
                                <a href="mailto:support.drivify@gmail.com"><i className="fas fa-envelope me-2"></i> support.drivify@gmail.com</a>
                                <a href="https://wa.me/923252003786" target="_blank" rel="noreferrer"><i className="fas fa-phone me-2"></i> +92352003786</a>
                                <div className="d-flex">
                                    <a className="btn btn-secondary btn-md-square rounded-circle me-3" href=""><i className="fab fa-facebook-f text-white"></i></a>
                                    <a className="btn btn-secondary btn-md-square rounded-circle me-3" href=""><i className="fab fa-twitter text-white"></i></a>
                                    <a className="btn btn-secondary btn-md-square rounded-circle me-3" href=""><i className="fab fa-instagram text-white"></i></a>
                                    <a className="btn btn-secondary btn-md-square rounded-circle me-0" href=""><i className="fab fa-linkedin-in text-white"></i></a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* Footer End */}

            {/* Copyright Start */}
            <div className="container-fluid copyright py-4">
                <div className="container">
                    <div className="row g-4 align-items-center">
                        <div className="col-md-6 text-center text-md-start mb-md-0">
                            <span className="text-body"><Link to="/" className="border-bottom text-white"><i className="fas fa-copyright text-light me-2"></i>Drivify</Link>, All right reserved.</span>
                        </div>
                    </div>
                </div>
            </div>
            {/* Copyright End */}

            {/* Back to Top */}
            <a href="#" className="btn btn-secondary btn-lg-square rounded-circle back-to-top"><i className="fa fa-arrow-up"></i></a>
        </>
    );
};

export default Footer;
