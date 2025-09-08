import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { ChevronDown } from 'react-feather';
import Link from 'next/link';

// Definieren Sie den Typ für ein Sheet-Objekt
// Passen Sie dies an Ihre tatsächliche Datenstruktur an
interface Sheet {
  id: number;
  title: string;
}

interface SheetDropdownProps {
  currentSheetId: number;
}

const SheetDropdown: React.FC<SheetDropdownProps> = ({ currentSheetId }) => {
  const router = useRouter();
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSheets = async () => {
      try {
        const response = await fetch('/api/sheet/'); // Ihre API-Route
        if (!response.ok) {
          throw new Error('Fehler beim Laden der Sheets.');
        }
        const data = await response.json();
        setSheets(data.sheets);
      } catch (error) {
        console.error("Fehler:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchSheets();
  }, []);

  // Blendet den Button aus, wenn keine Sheets vorhanden oder das Laden noch im Gange ist
  if (isLoading || sheets.length <= 1) { 
    return null; 
  }

  // Filtert das aktuell aktive Sheet aus der Liste
  const otherSheets = sheets.filter(sheet => sheet.id !== currentSheetId);
  
  // Da die obere Bedingung sheets.length <= 1 prüft, ist diese Zeile nicht zwingend notwendig,
  // schadet aber auch nicht, wenn man ganz sicher gehen will.
  if (otherSheets.length === 0) {
      return null;
  }

  return (
    <div className="relative inline-block text-left">
      <div>
        <button
          type="button"
          className="inline-flex justify-center w-full rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
          onClick={() => setDropdownOpen(!dropdownOpen)}
        >
          Wechseln zu anderem Sheet
          <ChevronDown className="-mr-1 ml-2 h-5 w-5" aria-hidden="true" />
        </button>
      </div>

        {dropdownOpen && (
        <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none">
          <div className="py-1">
            {otherSheets.map(sheet => (
                <Link
                  key={sheet.id}
                  href={`/sheet/${sheet.id}`}
                  onClick={() => setDropdownOpen(false)}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  {sheet.title}
                </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SheetDropdown;

/* Bootstrap Dropdown Beispiel
<div className="dropdown">
  <a className="btn btn-secondary dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
    Dropdown link
  </a>

  <ul className="dropdown-menu">
    <li><a className="dropdown-item" href="#">Action</a></li>
    <li><a className="dropdown-item" href="#">Another action</a></li>
    <li><a className="dropdown-item" href="#">Something else here</a></li>
  </ul>
</div>
*/
