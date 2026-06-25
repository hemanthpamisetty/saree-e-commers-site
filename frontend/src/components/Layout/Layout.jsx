import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import CouponWidget from '../ui/CouponWidget';

const Layout = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <>
      {!isAdmin && <Header />}
      <main className="main-content" style={isAdmin ? { padding: 0, margin: 0 } : {}}>
        <Outlet />
      </main>
      {!isAdmin && <CouponWidget />}
      {!isAdmin && <Footer />}
    </>
  );
};

export default Layout;
