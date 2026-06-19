import axios from "axios";
import { Dispatch, FormEvent, SetStateAction, useState } from "react";
import { X } from "react-feather";
//import { Button } from '../components/ui/button';

// Mood barometer - ToDo... erneuter Zugriff ermöglichen!
// Mood = Selbsteinschätzung
// Daumenbewertung eintragen/anzeigen -> Rating (w)
import { Check, Minus, Plus, Laugh, Smile, Meh, Frown, Angry } from "lucide-react";
import { useTranslation } from "../hooks/useTranslation";
import { Mood } from "../types/db";

interface MoodBarometerProps {
  exerciseID: number;
  endAction: Dispatch<SetStateAction<number>>;
  // Aktuell gespeicherte Selbsteinschätzung, damit das Popup den vorhandenen Stand zeigt
  initialMood?: Mood;
  initialNotes?: string;
}

// Reihenfolge wie unten in `moods`: 0 = perfekt ... 4 = miserabel
const moodNameToIndex = (name?: string) => {
  const order = ["perfekt", "gut", "normal", "schlecht", "miserabel"];
  const i = name ? order.indexOf(name) : -1;
  return i >= 0 ? i : 2; // Default: neutral
};

/*const RatingControl = ({ rating, onRate }: { rating: Rating, onRate: (newRating: Rating) => void }) => {
  const ratingOptions: { value: Rating; icon: React.ReactNode }[] = [
    { value: 'thumbs-up-2', icon: <div className="flex"><ThumbsUp className="h-5 w-5 text-green-600" /><ThumbsUp className="h-5 w-5 text-green-600" /></div> },
    { value: 'thumbs-up-1', icon: <ThumbsUp className="h-5 w-5 text-green-500" /> },
    { value: 'neutral', icon: <Minus className="h-5 w-5 text-gray-500" /> },
    { value: 'thumbs-down-1', icon: <ThumbsDown className="h-5 w-5 text-orange-500" /> },
    { value: 'thumbs-down-2', icon: <div className="flex"><ThumbsDown className="h-5 w-5 text-red-600" /><ThumbsDown className="h-5 w-5 text-red-600" /></div> },
  ];

  return (
    <div className="flex items-center gap-2">
      {ratingOptions.map(opt => (
        <Button
          key={opt.value}
          variant={rating === opt.value ? 'secondary' : 'ghost'}
          size="icon"
          onClick={() => onRate(opt.value)}
          className={`rounded-full transition-transform transform hover:scale-110 ${rating === opt.value ? 'border-2 border-primary' : ''}`}
        >
          {opt.icon}
        </Button>
      ))}
    </div>
  );
};*/

const MoodBarometer = ({ exerciseID, endAction, initialMood, initialNotes }: MoodBarometerProps) => {
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;
  const { t } = useTranslation();
  // Vorhandene Selbsteinschätzung übernehmen, sonst neutral (Index 2 = "normal").
  const [selectedMood, setSelectedMood] = useState(() => moodNameToIndex(initialMood?.name));
  const [thoughts, setThoughts] = useState(initialNotes ?? "");
  const [message, setMessage] = useState("");

  const moods = [
    { name: "perfekt", color: "teal", meaning: "Sehr gut / Alles klar" },
    { name: "gut", color: "green", meaning: "Gut" },
    { name: "normal", color: "yellow", meaning: "Befriedigend / Einige Herausforderungen" },
    { name: "schlecht", color: "amber", meaning: "Ausreichend / Großteil geschafft" },
    { name: "miserabel", color: "red", meaning: "Durchgefallen / Das meiste nicht geschafft" },
  ];

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!(0 <= selectedMood && selectedMood < 5)) {
      return endAction(0);
    }

    const data = {
      exercise_id: exerciseID,
      answers: JSON.stringify({
        mood: moods[selectedMood],
      }),
      notes: thoughts,
    };

    try {
      const response = await axios.post(rootURL + "/paola/api/exercise_log/create", data);
      setMessage(t.moodSavedSuccess);
    } catch (err) {
      if (err instanceof Error) {
        setMessage(`Error ${err.name}: ${err.message}`);
      } else {
        console.error("unexpected error", err);
        setMessage(`Unexpected Error: ${err}`);
      }
    }

    setTimeout(() => endAction(0), 3777);
  };

  // Smileys von glücklich (Index 0 = perfekt) bis traurig (Index 4 = miserabel)
  const moodIcons = [Laugh, Smile, Meh, Frown, Angry];
  const moodColors = ["text-teal-500", "text-green-500", "text-yellow-500", "text-amber-500", "text-red-500"];
  const moodLabels = [t.moodLabelPerfect, t.moodLabelGood, t.moodLabelNeutral, t.moodLabelBad, t.moodLabelTerrible];
  const CurrentMoodIcon = moodIcons[selectedMood];
  // "Besser" = glücklicher (kleinerer Index), "Schlechter" = trauriger (größerer Index)
  const increaseMood = () => setSelectedMood((m) => Math.max(0, m - 1));
  const decreaseMood = () => setSelectedMood((m) => Math.min(moods.length - 1, m + 1));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={() => endAction(0)}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-green-700 px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <Smile size={24} />
            <span className="text-lg font-semibold">{t.moodQuestion}</span>
          </div>
          <X
            size={24}
            className="cursor-pointer transition-opacity hover:opacity-70"
            onClick={() => endAction(0)}
          />
        </div>

        {/* Inhalt */}
        <form className="flex flex-col gap-6 overflow-y-auto px-6 py-6" onSubmit={handleSubmit}>
          <div className="flex items-center justify-center gap-8">
            {/* Minus (links) = Stimmung verschlechtern */}
            <button
              type="button"
              onClick={decreaseMood}
              disabled={selectedMood >= moods.length - 1}
              className={`transition-colors ${selectedMood >= moods.length - 1 ? "cursor-not-allowed text-gray-300" : "cursor-pointer text-gray-500 hover:text-green-700"}`}
              title={t.moodDecrease}
            >
              <Minus size={36} />
            </button>

            {/* Aktueller Smiley */}
            <div className="flex flex-col items-center gap-2">
              <div className="rounded-full bg-gray-100 p-4">
                <CurrentMoodIcon size={64} className={moodColors[selectedMood]} />
              </div>
              <span className="text-lg font-medium text-gray-700">{moodLabels[selectedMood]}</span>
            </div>

            {/* Plus (rechts) = Stimmung verbessern */}
            <button
              type="button"
              onClick={increaseMood}
              disabled={selectedMood <= 0}
              className={`transition-colors ${selectedMood <= 0 ? "cursor-not-allowed text-gray-300" : "cursor-pointer text-gray-500 hover:text-green-700"}`}
              title={t.moodIncrease}
            >
              <Plus size={36} />
            </button>
          </div>

          <textarea
            className="w-full resize-none rounded-lg border border-gray-300 p-3 text-base text-gray-800 transition-colors focus:border-green-600 focus:outline-none focus:ring-1 focus:ring-green-600"
            rows={4}
            name="comment"
            placeholder={t.moodThoughtsPlaceholder}
            value={thoughts}
            onChange={(e) => {
              setThoughts(e.target.value);
            }}
          />

          {message && (
            <p className="rounded-md border border-green-600 bg-green-50 p-3 text-center text-sm text-green-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-full bg-green-700 px-5 py-3 font-semibold text-white transition-colors hover:bg-green-800"
          >
            <Check size={20} />
            {t.save}
          </button>
        </form>
      </div>
    </div>
  );
};

export default MoodBarometer;
