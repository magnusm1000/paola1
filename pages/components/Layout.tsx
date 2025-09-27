import Navbar from './navbar';  
import { MainNav } from './main-nav';
import { ReactNode } from 'react';
import Link from 'next/link';

interface LayoutProps {
  children: ReactNode;
}
//  navbar oben fixieren und Inhalt darunter anzeigen
const Layout = ({ children }: LayoutProps) => {
  return (
    <>
      <div style={{ position: "sticky", top: 0, width: '100%', zIndex: 50, backgroundColor: 'white' }}>
         
                  <nav className="navbar w-full border-b bg-white shadow-sm">
        <MainNav />
        </nav>
      </div>
      <main style={{ paddingTop: '80px' }}>{children}</main> 
      
    </>
  );
};

export default Layout;
