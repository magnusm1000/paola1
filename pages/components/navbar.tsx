import React from 'react';
import Link from 'next/link';

// Einfache Navigationsleiste - Links setzen auf Seiten, die noch erstellt werden müssen
const Navbar: React.FC = () => {
  return (
    <nav className="navbar fixed-bottom bg-body-tertiary">
        <form className="container-fluid justify-content-center gap-2">
    
    <button className="btn btn-outline-success" type="button"><Link href="/">Home</Link></button>
    <button className="btn btn-sm btn-outline-secondary" type="button"><Link href="/about">Über uns </Link></button>
    <button className="btn btn-sm btn-outline-secondary" type="button"><Link href="/contact">Kontakt</Link></button>
   
  </form>
    </nav>
  );
};

export default Navbar;
// Über Icons arbeiten
/*        <Link href="/" passHref>
          <button className="btn btn-outline-success me-2" type="button">
            <i className="bi bi-house text-white"></i>
          </button>
        </Link> 
        
        // Hinweis auf Änderung!
         <button type="button" className="btn btn-primary position-relative">
  Alerts <span className="position-absolute top-0 start-100 translate-middle badge border border-light rounded-circle bg-danger p-2"><span className="visually-hidden">unread messages</span></span>
</button>
        */