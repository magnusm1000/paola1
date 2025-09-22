import Navbar from './navbar';
import { MainNav } from './main-nav';
import { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
}
//  navbar oben fixieren und Inhalt darunter anzeigen
const Layout = ({ children }: LayoutProps) => {
  return (
    <>
      <div style={{ position: 'fixed', top: 0, width: '100%', zIndex: 50, backgroundColor: 'white' }}>
         <MainNav /> {/* Schritt A */}
      </div>
      <main style={{ paddingTop: '80px' }}>{children}</main> {/* Adjust padding to match Navbar height */}
      
    </>
  );
};

export default Layout;
