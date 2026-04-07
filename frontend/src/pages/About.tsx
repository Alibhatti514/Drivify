import React from 'react';

const About: React.FC = () => {
    return (
        <div>
            {/* Header Start */}
            <div className="container-fluid bg-breadcrumb">
                <div className="container text-center py-5" style={{ maxWidth: '900px' }}>
                    <h4 className="text-white display-4 mb-4 wow fadeInDown" data-wow-delay="0.1s">About Us</h4>
                </div>
            </div>
            {/* Header End */}

            {/* About Start */}
            <div className="container-fluid overflow-hidden about py-5">
                <div className="container">
                    <div className="row g-5">
                        <div className="col-xl-6 wow fadeInLeft" data-wow-delay="0.2s">
                            <div className="about-item">
                                <div className="pb-5">
                                    <h1 className="display-5 text-capitalize">Drivify <span className="text-primary">About</span></h1>
                                    <p className="mb-0">Drivify connects you with the best car rentals. We give you premium experience.
                                    </p>
                                </div>
                                <div className="row g-4">
                                    <div className="col-lg-6">
                                        <div className="about-item-inner border p-4">
                                            <div className="about-icon mb-4">
                                                <img src="/img/about-icon-1.png" className="img-fluid w-50 h-50" alt="Icon" />
                                            </div>
                                            <h5 className="mb-3">Our Vision</h5>
                                            <p className="mb-0">A world where getting a car is just a click.</p>
                                        </div>
                                    </div>
                                    <div className="col-lg-6">
                                        <div className="about-item-inner border p-4">
                                            <div className="about-icon mb-4">
                                                <img src="/img/about-icon-2.png" className="img-fluid h-50 w-50" alt="Icon" />
                                            </div>
                                            <h5 className="mb-3">Our Mission</h5>
                                            <p className="mb-0">Always offer the highest degree of safety and comfort.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* About End */}
        </div>
    );
};

export default About;
