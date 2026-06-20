import { useState } from "react";
import { ChevronDown } from "react-feather";
import { useTranslation } from "../hooks/useTranslation";

interface Sheet {
  id: number;
  title: string;
}

interface SheetDropdownProps {
  currentSheetId: number;
  sheets: Sheet[];
}

const SheetDropdown: React.FC<SheetDropdownProps> = ({ currentSheetId, sheets }) => {
  const { t } = useTranslation();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const otherSheets = sheets.filter((sheet) => sheet.id !== currentSheetId);
  if (otherSheets.length === 0) {
    return null;
  }

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        className="inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
        onClick={() => setDropdownOpen(!dropdownOpen)}
      >
        {t.sheetSwitchSheet}
        <ChevronDown className="-mr-1 ml-2 h-5 w-5" aria-hidden="true" />
      </button>

      {dropdownOpen && (
        <div className="absolute z-50 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5">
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
