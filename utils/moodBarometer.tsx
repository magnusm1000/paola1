import axios from 'axios';
import { Dispatch, FormEvent, SetStateAction, useEffect, useState } from 'react';
import { Check, X } from 'react-feather';

// Mood barometer - ToDo... erneuter Zugriff ermöglichen!
interface MoodBarometerProps {
    exerciseID: number,
    endAction: Dispatch<SetStateAction<number>>

}

const MoodBarometer = ({exerciseID, endAction}:MoodBarometerProps) => {
    const rootURL = process.env.NEXT_PUBLIC_ROOT_URL
    const [selectedMood, setSelectedMood] = useState(-1);
    const [thoughts, setThoughts] = useState('');
    const [message, setMessage] = useState('')

    const moods = [
        { name: "perfect", color: "teal", meaning: "Sehr gut / Alles klar" },
        { name: "good", color: "green", meaning: "Gut" },
        { name: "satisfactory", color: "yellow", meaning: "Befriedigend / Einige Herausforderungen" },
        { name: "sufficient", color: "amber", meaning: "Ausreichend / Großteil geschafft" },
        { name: "failed", color: "red", meaning: "Durchgefallen / Das meiste nicht geschafft" }
    ]

    useEffect(() => {
        if (selectedMood > 0) {
            // Trigger page refresh or re-fetch logic when a new mood is selected
            const refreshPage = async () => {
                try {
                    const response = await axios.get(`${rootURL}/api/exercise_log/${exerciseID}`);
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

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) =>{
        e.preventDefault()

        if(!(0 < selectedMood && selectedMood < 5)) {
            return endAction(0)
        }

        const data={
            exercise_id: exerciseID,
            answers: JSON.stringify({
                mood: moods[selectedMood]
            }),
            notes: thoughts,
        }

        try{
            const response = await axios.post(rootURL+'/api/exercise_log/create', data)
            setMessage('Self Assessment successfully saved.')

        }catch(err){
            if(err instanceof Error){
                setMessage(`Error ${err.name}: ${err.message}`)
            }else{
                console.error('unexpected error', err)
                setMessage(`Unexpected Error: ${err}`)
            }
            
        }

        setTimeout(()=>endAction(0), 3777)

        
    }


    return (
        <div className='container'>
            <X size={32} onClick={()=>endAction(0)} color='white' className='absolute top-5 left-5'/>
            <form className='col-span-2 grid grid-cols-1 gap-5' onSubmit={(e)=>handleSubmit(e)}>
                <p className='col-span-2 text-center text-3xl text-white'>How would you rate your performance on this exercise?
                </p>
                <div className='col-span-2 flex justify-between'>
                    <p className='text-yellow-100'>perfect</p>
                    <p className='text-yellow-100'>satisfactory</p>
                    <p className='text-yellow-100'>failed</p>
                </div>
                <div className='col-span-2 flex justify-evenly'>
                    {moods.map((mood, i) =>
                        <label key={String(i) + mood.name} className={'mood-' + mood.name + ' p-1 rounded-full'}>
                            <input
                                type="radio"
                                name="mood"
                                value={mood.meaning}
                                className='m-2'
                                checked={selectedMood === i+1}
                                onChange={() => setSelectedMood(i+1)}
                            />
                            {/* {mood.meaning} */}
                        </label>
                    )}

                    {/* 
            <label style={{ ...circleStyle, backgroundColor: '#32CD32' }}>
                <input
                    type="radio"
                    name="mood"
                    value="good"
                    checked={selectedMood === 'good'}
                    onChange={handleChange}
                    style={radioStyle}
                />
                Gut
            </label>

            <label style={{ ...circleStyle, backgroundColor: '#FFD700' }}>
                <input
                    type="radio"
                    name="mood"
                    value="satisfactory"
                    checked={selectedMood === 'satisfactory'}
                    onChange={handleChange}
                    style={radioStyle}
                />
                Befriedigend / Einige Herausforderungen
            </label>

            <label style={{ ...circleStyle, backgroundColor: '#FFA500' }}>
                <input
                    type="radio"
                    name="mood"
                    value="sufficient"
                    checked={selectedMood === 'sufficient'}
                    onChange={handleChange}
                    style={radioStyle}
                />
                Ausreichend
            </label>

            <label style={{ ...circleStyle, backgroundColor: '#FF4500' }}>
                <input
                    type="radio"
                    name="mood"
                    value="failed"
                    checked={selectedMood === 'failed'}
                    onChange={handleChange}
                    style={radioStyle}
                />
                Durchgefallen / Keine Ahnung
            </label> */}
                </div>
                {
                    <textarea
                        className="col-span-2 bg-green-200 text-green-700 text-lg"
                        rows={5}
                        name="comment"
                        placeholder='write down your thoughts ... if you like!'
                        value={thoughts}
                        onChange={(e) => { setThoughts(e.target.value) }}
                    >
                    </textarea>
                }
                <button className='m-auto cursor-pointer bg-white rounded-full p-5' type='submit'><Check color='green' size={64}></Check></button>


            </form>

            {message && <p className="msg col-span-2 border-white border rounded-md border-solid p-3 text-white">{message}</p>}
        </div>


    );
};

export default MoodBarometer;
