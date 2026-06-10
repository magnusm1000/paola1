import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { ChevronDown } from "react-feather";
import Link from "next/link";

//Testweisee studentId
const studentId = 0; // ToDo: Später aus Authentifizierung ziehen

// Definieren Sie den Typ für ein Sheet-Objekt
interface Sheet {
  id: number;
  title: string;
}

interface SheetDropdownProps {
  currentSheetId: number;
  // studentId: number;
  sheets: { id: number; title: string }[];
}

const SheetDropdown: React.FC<SheetDropdownProps> = ({ currentSheetId, sheets }) => {
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [sheet, setSheets] = useState<Sheet[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSheets = async () => {
      // Stellen Sie sicher, dass eine studentId vorhanden ist
      console.log("StudentId in SheetDropdown: ", studentId);
      if (!studentId) {
        setIsLoading(false);
        return;
      }
      try {
        const response = await fetch(`paola/api/user/${studentId}`); // ToDo: Korrigieren der API-Route
        console.log("Response from /api/user/[id]: ", response);
        if (!response.ok) {
          throw new Error("Fehler beim Laden der Sheets.");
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
  }, [studentId]); // Fügen Sie studentId zur Dependency-Liste hinzu

  // Blendet den Button aus, wenn keine Sheets vorhanden sind oder nur eines
  //if (!sheets || sheets.length <= 1) {
  //  return null;
  //}
  if (isLoading || sheets.length <= 1) {
    return null;
  }

  // Filtert das aktuell aktive Sheet aus der Liste
  const otherSheets = sheets.filter((sheet) => sheet.id !== currentSheetId);
  if (otherSheets.length === 0) {
    return null;
  }

  return (
    <div className="relative inline-block text-left w-full">
      <div>
        <button
          type="button"
          className="inline-flex justify-center w-full rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
          onClick={() => setDropdownOpen(!dropdownOpen)}
        >
          Blatt wechseln
          <ChevronDown className="-mr-1 ml-2 h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {dropdownOpen && (
        <div className="mt-2 w-fumt-2 w-full rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5">
          <div className="py-1">
            {otherSheets.map((sheet) => (
              <a
                key={sheet.id}
                href={`/self_assessment/sheet/${sheet.id}`}
                onClick={() => setDropdownOpen(false)}
                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                {sheet.title}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SheetDropdown;
