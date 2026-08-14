import axios from "axios";
import { Dispatch, FormEvent, SetStateAction, useEffect, useState } from "react";
import { X } from "react-feather";
import { Check, ThumbsUp, ThumbsDown, Minus } from "lucide-react";
import { useTranslation } from "../hooks/useTranslation";

interface RatingBarometerProps {
  exerciseID: number;
  endAction: Dispatch<SetStateAction<number>>;
}

// Rating-Typ
type Rating = "thumbs-up-2" | "thumbs-up-1" | "neutral" | "thumbs-down-1" | "thumbs-down-2" | null;

// RatingControl mit Thumbs
const RatingControl = ({ rating, onRate }: { rating: Rating; onRate: (newRating: Rating) => void }) => {
  const ratingOptions: { value: Rating; icon: React.ReactNode }[] = [
    {
      value: "thumbs-up-2",
      icon: (
        <div className="flex">
          <ThumbsUp className="h-6 w-6 text-green-600" />
          <ThumbsUp className="h-6 w-6 text-green-600" />
        </div>
      ),
    },
    { value: "thumbs-up-1", icon: <ThumbsUp className="h-6 w-6 text-green-500" /> },
    { value: "neutral", icon: <Minus className="h-6 w-6 text-gray-500" /> },
    { value: "thumbs-down-1", icon: <ThumbsDown className="h-6 w-6 text-orange-500" /> },
    {
      value: "thumbs-down-2",
      icon: (
        <div className="flex">
          <ThumbsDown className="h-6 w-6 text-red-600" />
          <ThumbsDown className="h-6 w-6 text-red-600" />
        </div>
      ),
    },
  ];

  return (
    <div className="flex items-center gap-4 justify-center">
      {ratingOptions.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onRate(opt.value)}
          className={`p-2 rounded-full transition-transform hover:scale-110 ${
            rating === opt.value ? "border-2 border-primary bg-gray-100" : ""
          }`}
        >
          {opt.icon}
        </button>
      ))}
    </div>
  );
};

const RatingBarometer = ({ exerciseID, endAction }: RatingBarometerProps) => {
  const { t } = useTranslation();
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;
  const [selectedRating, setSelectedRating] = useState<Rating>(null);
  const [thoughts, setThoughts] = useState("");
  const [message, setMessage] = useState("");

  // Wenn Rating ausgewählt wurde -> Refresh (wie vorher)
  useEffect(() => {
    if (selectedRating) {
      const refreshPage = async () => {
        try {
          const response = await axios.get(`${rootURL}/api/exercise_log/${exerciseID}`);
          if (response.status === 200) {
            console.log("Page refreshed with new data:", response.data);
          }
        } catch (error) {
          console.error("Error refreshing page:", error);
        }
      };
      refreshPage();
    }
  }, [selectedRating]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedRating) {
      return endAction(0);
    }

    const data = {
      exercise_id: exerciseID,
      //answers: JSON.stringify({ rating: selectedRating }),
      answers: { rating: selectedRating },
      notes: thoughts,
    };

    try {
      const response = await axios.post(rootURL + "/paola/api/exercise_log/create", data);
      if (response.status === 200) {
        setMessage("Self Assessment successfully saved.");
      }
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

  return (
    <div className="container">
      <X size={64} onClick={() => endAction(0)} color="white" className="absolute top-5 left-0" />

      <form className="col-span-2 grid grid-cols-1 gap-5" onSubmit={handleSubmit}>
        <p className="col-span-2 text-center text-3xl text-white">{t.ratingQuestion}</p>

        {/* Rating Control */}
        <RatingControl rating={selectedRating} onRate={setSelectedRating} />

        <textarea
          className="col-span-2 bg-green-200 text-green-700 text-lg"
          rows={5}
          name="comment"
          placeholder={t.ratingThoughtsPlaceholder}
          value={thoughts}
          onChange={(e) => {
            setThoughts(e.target.value);
          }}
        />

        <button className="m-auto cursor-pointer bg-white rounded-full p-5" type="submit">
          <Check color="green" size={64} />
        </button>
      </form>

      {message && (
        <p className="msg col-span-2 border-white border rounded-md border-solid p-3 text-white">{message}</p>
      )}
    </div>
  );
};

export default RatingBarometer;
