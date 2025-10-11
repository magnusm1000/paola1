import Link from 'next/link';
import { useRouter } from 'next/router';

const navLinks = [
  { href: './', label: 'Home' },
  { href: '/self_assessment', label: 'Self-Assessment Dashbaord' },
  { href: '/teach', label: 'Lehrer Funktionen' },
  { href: '/survey', label: 'Umfragen' }, 
  { href: './', label: 'Profil' }, // ToDo: Placeholder for future profile page
];

const Navbar = () => {
  const router = useRouter();

  return (
    // Immer am unteren Rand fixiert, größer (h-20) und mit einem deutlicheren Schatten (abstand fix über mt-6)
    <nav className="fixed top-0 left-0 z-50 w-full border-t bg-white shadow-t-lg"> 
      {/* Zentrierter Inhalt mit erhöhter Höhe */}
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-around px-4">
        {navLinks.map((link) => {
          const isActive = router.pathname.startsWith(link.href);
          
          return (
            <Link key={link.href} href={link.href}>
              <Link 
  key={link.href} 
  href={link.href} 
  className={`...`} 
  title={link.label}>
  <span>{link.label}</span>
</Link>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default Navbar;
