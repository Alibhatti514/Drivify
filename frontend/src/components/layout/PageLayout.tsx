import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../common/Header';
import Footer from '../common/Footer';

const PageLayout: React.FC = () => {
    return (
        <div className="app-container">
            <Header />
            <Outlet />
            <Footer />
        </div>
    );
};

export default PageLayout;
