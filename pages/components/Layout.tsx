import Navbar from './navbar';

import { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <>
      <div style={{ position: 'fixed', top: 0, width: '100%', zIndex: 10, backgroundColor: 'white' }}>
        <Navbar /> {/* Schritt B */}
      </div>
      <main style={{ paddingTop: '40px' }}>{children}</main> {/* Adjust padding to match Navbar height */}
    </>
  );
};

export default Layout;
