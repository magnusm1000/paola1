import axios from 'axios';
import { Dispatch, FormEvent, SetStateAction, useEffect, useState } from 'react';
import { X } from 'react-feather';
//import { Button } from '../components/ui/button';

// Mood barometer - ToDo... erneuter Zugriff ermöglichen!
// Mood = Selbsteinschätzung
// Daumenbewertung eintragen/anzeigen -> Rating (w)
import { Check, Minus, Plus, Laugh, Smile, Meh, Frown, Angry } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';

interface MoodBarometerProps {
    exerciseID: number,
    endAction: Dispatch<SetStateAction<number>>

}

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

const MoodBarometer = ({ exerciseID, endAction }: MoodBarometerProps) => {
    const rootURL = process.env.NEXT_PUBLIC_ROOT_URL
    const { t } = useTranslation();
    // Startet neutral (Index 2 = "normal"); +/- bewegen sich entlang der moods-Skala
    const [selectedMood, setSelectedMood] = useState(2);
    const [thoughts, setThoughts] = useState('');
    const [message, setMessage] = useState('')

    const moods = [
        { name: "perfekt", color: "teal", meaning: "Sehr gut / Alles klar" },
        { name: "gut", color: "green", meaning: "Gut" },
        { name: "normal", color: "yellow", meaning: "Befriedigend / Einige Herausforderungen" },
        { name: "schlecht", color: "amber", meaning: "Ausreichend / Großteil geschafft" },
        { name: "miserabel", color: "red", meaning: "Durchgefallen / Das meiste nicht geschafft" }
    ]

    useEffect(() => {
        if (selectedMood >= 0) {
            // Trigger page refresh or re-fetch logic when a new mood is selected
            const refreshPage = async () => {
                try {
                    const response = await axios.get(`${rootURL}/paola/api/exercise_log/${exerciseID}`);
                    if (response.status === 200) {
                        console.log('Page refreshed with new data:', response.data);
                    }
                } catch (error) {
                    console.error('Error refreshing page:', error);
                }
            };
            refreshPage();
        }
    }, [selectedMood]);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        if (!(0 <= selectedMood && selectedMood < 5)) {
            return endAction(0)
        }

        const data = {
            exercise_id: exerciseID,
            answers: JSON.stringify({
                mood: moods[selectedMood]
            }),
            notes: thoughts,
        }

        try {
            const response = await axios.post(rootURL + '/paola/api/exercise_log/create', data)
            setMessage(t.moodSavedSuccess)

        } catch (err) {
            if (err instanceof Error) {
                setMessage(`Error ${err.name}: ${err.message}`)
            } else {
                console.error('unexpected error', err)
                setMessage(`Unexpected Error: ${err}`)
            }

        }

        setTimeout(() => endAction(0), 3777)


    }


    // Smileys von glücklich (Index 0 = perfekt) bis traurig (Index 4 = miserabel)
    const moodIcons = [Laugh, Smile, Meh, Frown, Angry];
    const moodColors = ['text-teal-500', 'text-green-500', 'text-yellow-500', 'text-amber-500', 'text-red-500'];
    const moodLabels = [t.moodLabelPerfect, t.moodLabelGood, t.moodLabelNeutral, t.moodLabelBad, t.moodLabelTerrible];
    const CurrentMoodIcon = moodIcons[selectedMood];
    // "Besser" = glücklicher (kleinerer Index), "Schlechter" = trauriger (größerer Index)
    const increaseMood = () => setSelectedMood((m) => Math.max(0, m - 1));
    const decreaseMood = () => setSelectedMood((m) => Math.min(moods.length - 1, m + 1));

    return (
        <div className='container mx-auto p-4 flex flex-col items-center justify-center h-full'>
            <X size={64} onClick={() => endAction(0)} color='white' className='absolute left-5 cursor-pointer}' />
            <form className='max-w-lg grid-cols-1 gap-6' onSubmit={handleSubmit}>
                <p className='text-center text-3xl text-white'>{t.moodQuestion}</p>
                 <div className='h-4'></div>
                <div className='flex items-center justify-center gap-8'>
                    {/* Minus (links) = Stimmung verschlechtern */}
                    <button
                        type="button"
                        onClick={decreaseMood}
                        disabled={selectedMood >= moods.length - 1}
                        className={`transition-colors ${selectedMood >= moods.length - 1 ? 'text-white/30 cursor-not-allowed' : 'text-white hover:text-yellow-200 cursor-pointer'}`}
                        title={t.moodDecrease}
                    >
                        <Minus size={40} />
                    </button>

                    {/* Aktueller Smiley */}
                    <div className='flex flex-col items-center gap-2'>
                        <div className='bg-white rounded-full p-4 shadow-lg'>
                            <CurrentMoodIcon size={72} className={moodColors[selectedMood]} />
                        </div>
                        <span className='text-white text-lg'>{moodLabels[selectedMood]}</span>
                    </div>

                    {/* Plus (rechts) = Stimmung verbessern */}
                    <button
                        type="button"
                        onClick={increaseMood}
                        disabled={selectedMood <= 0}
                        className={`transition-colors ${selectedMood <= 0 ? 'text-white/30 cursor-not-allowed' : 'text-white hover:text-yellow-200 cursor-pointer'}`}
                        title={t.moodIncrease}
                    >
                        <Plus size={40} />
                    </button>
                </div>
                    <div className='h-4'></div>
                <textarea
                    className="w-full max-w-5xl mx-auto bg-green-200 text-green-700 text-lg rounded-lg p-4"
                    rows={3}
                    name="comment"
                    placeholder={t.moodThoughtsPlaceholder}
                    value={thoughts}
                    onChange={(e) => { setThoughts(e.target.value) }}
                />
 <div className='h-4'></div>
                <button className='flex justify-evenly items-center m-auto cursor-pointer bg-white rounded-full p-5 shadow-lg' type='submit'>
                    <Check color='green' size={64} />
                </button>
            </form>

            {message && <p className="msg col-span-2 border-white border rounded-md border-solid p-3 text-white mt-4">{message}</p>}
        </div>
    );
};

export default MoodBarometer;