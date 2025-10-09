import Head from "next/head";
import { useEffect, useState } from "react";
import { Exercise_Log, Exercise_Sheet, Study_Log, User } from "../../../types/db";
import ProgressBar from "../../../utils/progressBar";
import Timeline from "../../../utils/timeline";
import { X } from "react-feather";
import { getFullMockLogs, getMockLogs } from "../../../utils/mockLogs";
import { FullExerciseLog } from "../../../types/logs";

interface SheetOverviewProps {
  logs: Study_Log[]
  fullExerciseLogs: FullExerciseLog[]
}

type Unit = "logs" | "minutes"

const units: Unit[] = ["logs", "minutes"];

// Beispielhafte Stimmungen und Ergebnisse um Funktionalität zu zeigen

const moods = [
  { name: "perfect", color: "teal", meaning: "Sehr gut / Alles klar", short: "top" },
  { name: "good", color: "green", meaning: "Gut", short: "good" },
  { name: "satisfactory", color: "yellow", meaning: "Befriedigend / Einige Herausforderungen", short: "okay" },
  { name: "sufficient", color: "amber", meaning: "Ausreichend / Großteil geschafft", short: "fair" },
  { name: "failed", color: "red", meaning: "Durchgefallen / Das meiste nicht geschafft", short: "fail" },
  { name: "neutral", color: "grey", meaning: "Durchgefallen / Das meiste nicht geschafft", short: "unset" }
];


const getValue = (exerciseLogs: Study_Log[], unit: Unit) => {
  var value: number = 0
  switch (unit) {
      case 'logs':
          value = exerciseLogs.length
          break
      case 'minutes':
          for (let log of exerciseLogs) {
              value += log.duration / 60
          }
          break

  }
  return value

}

const SheetOverview = ({ logs, fullExerciseLogs }: SheetOverviewProps) => {
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL
  //const sheetIDs = [...new Set(logs.map((log)=>log.sheet_id))]
  const sheet:Exercise_Sheet = { id: 42, title: "Self Assessment - Übungsblatt 1", course_id: 9 }
  const [values, setValues] = useState<number[]>([])
  const [unit, setUnit] = useState<Unit>('minutes')

  useEffect(() => {
      if(fullExerciseLogs){
          setValues(fullExerciseLogs.map((log)=>getValue(log.logs, unit)))
      }
  }, [unit, fullExerciseLogs])

  const getMoodColor = (log: Exercise_Log | undefined)=>{
      if(!log)return 'mood-neutral'
      try{
          const mood = log.answers.mood
          if(!mood.name)return 'mood-neutral'
          else return "mood-"+mood.name
      } catch (e){
          console.log(e)
          console.log('Something was wrong with this log: '+JSON.stringify(log))
          return 'mood-neutral'
      }

  }



  const max = Math.max(...values)
  const scaleMax = max + 5 - max % 5


  return (
      <div className='col-span-2 p-3 border-green-700 border-2 mb-3'>
          <h2 className='text-xl font-bold text-center'>{sheet?sheet.title:"Sheet Overview"}</h2>
          <div className='flex justify-evenly'>
              {units.map((unitOption, i)=>
                  <button 
                      className={'cursor-pointer text-green-700 hover:font-semibold'+(unit === unitOption ? ' font-semibold': '')} 
                      onClick={() => setUnit(unitOption)}
                  >
                      {unitOption}
                  </button>
              )}
          </div>
          {values?
          <div className={'mt-3'+(values?'':' hidden')}>
              {values.map((value, i) => {
                  const progressPercentage = (value / scaleMax) * 100
                  return (
                      <div className='h-5 bg-stone-400 w-full flex flex-col relative mb-3 mt-8' key={i}>
                          <div className='text-sm text-center absolute h-4 left-1 top-0 m-0 p-0'>
                              <p className='text-stone-200'>{Math.round(value)}</p>
                          </div>
                          <div>
                              <div className='text-green absolute bottom-5 left-0'>{fullExerciseLogs[i].exercise.title}</div>
                          </div>
                          <div
                              className={'h-5 mt-auto ' + getMoodColor(fullExerciseLogs[i].log)}
                              style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                          ></div>

                      </div>
                  )
              }
              )}
              
          </div>
          :
          <div className='flex justify-around mt-3'>
              <div className='w-8 bg-stone-400 h-64 flex flex-col relative mb-5 animate-pulse'></div>
              <div className='w-8 bg-stone-400 h-64 flex flex-col relative mb-5 animate-pulse'></div>
              <div className='w-8 bg-stone-400 h-64 flex flex-col relative mb-5 animate-pulse'></div>
              <div className='w-8 bg-stone-400 h-64 flex flex-col relative mb-5 animate-pulse'></div>
              <div className='w-8 bg-stone-400 h-64 flex flex-col relative mb-5 animate-pulse'></div>
          </div>
          }
          <div className='text-center mb-3'>{unit} / exercise</div>
          <div className="flex flex-wrap justify-around">{moods.map(mood =>
            <div className={"mood-"+mood.name+" text-white rounded-full px-2 text-sm"} key={mood.short}>{mood.short}</div>
          )          }
          </div>
          

      </div>

  )
}

export default function Home() {
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL
  const [user, setUser] = useState<User | null>(null)
  const logs = getMockLogs()
  const fullExerciseLogs = getFullMockLogs()
  const [allTimeSeconds, setAllTimeSeconds] = useState(0)
  const [nextGoal, setNextGoal] = useState(420)
  const [sheetView, setSheetView] = useState<boolean>(true)
  const [denied, setDenied] = useState<string>('')

  const goals = [900, 1800, 3600, 7200, 14400, 28800] // Seconds

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await fetch(`${rootURL}/api/user/get`)
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data = await response.json()
        setUser(data.user)

      } catch (err) {
        console.error('Error loading exercises: ', err)
      }
    }

    fetchLogs()
  }, [])

  useEffect(() => {
    if (logs.length > 0) {
      const allDurations = logs.map((log) => log.duration)

      console.log("Number of Logs: ", allDurations.length)
      let allSeconds = allDurations.reduce((allSeconds, moreSeconds) => allSeconds + moreSeconds)
      setAllTimeSeconds(allSeconds)

      for (const goal of goals) {
        if (goal > (allSeconds)) {
          setNextGoal(goal)
          break
        }
      }
    }
  }, [logs])


  return (
    <div className="container">
      <Head>
        <title>Dashboard - seas</title>
        <link rel="icon" href={rootURL + "/favicon.ico"} />
      </Head>

      <div className="grid gap-4 grid-cols-2">
        <div className="col-span-2 text-3xl font-bold text-center">
          Dashboard - ID: {user?.id}
        </div>
        {
          sheetView ?
            <><SheetOverview logs={logs} fullExerciseLogs={fullExerciseLogs}></SheetOverview>
            <div className="text-lg text-center cursor-pointer text-green-700 hover:font-semibold col-span-2" onClick={()=>setSheetView(false)}>Wöchentliche Übersicht</div></> :
            <><div className="text-lg text-center cursor-pointer text-green-700 hover:font-semibold col-span-2" onClick={()=>setSheetView(true)}>Aufgaben Übersicht</div>
            <Timeline logs={logs} mock></Timeline></>
        }
        <h2 className="text-xl font-bold text-center col-span-2">Quests</h2>
        <ProgressBar goal={nextGoal} achieved={allTimeSeconds} unit={{ label: `Minutes (level ${goals.indexOf(nextGoal) + 1})`, divisor: 60 }}></ProgressBar>
        <ProgressBar goal={5} achieved={[...new Set(logs.map((log) => log.exercise_id))].length} unit={{ label: "Exercises", divisor: 1 }}></ProgressBar>


        {/* <div className="col-span-2">
            {logs.map((l) => 
              <p>{l.id} - {l.sheet_id} - {l.exercise_id} - {l.duration}</p>
            )}
          </div> */}

        {nextGoal > 3600 ?
          <a className="btn" href={rootURL + "/self_assessment/ranking"}>Ranking</a> :
          <button 
            className="btn disabled cursor-not-allowed" 
            title="Learn at least one Hour to qualify"
            onClick={()=>setDenied("Eager to compare your own learning to your fellow students'? Learn at least one hour to qualify for ranking.")}
          >
            Ranking
          </button>
        }
          <button 
            className="btn secondary disabled cursor-not-allowed" 
            title="Not possible. This is only the mock dashboard." 
            onClick={()=>setDenied("You can not do this in the Mock-Dashboard – Scan the code on your exercise sheet to start learning")}
          >
            Learn on, LOSER!
          </button>
      </div>
      {denied &&
                <div className='fixed top-1/3 left-0 w-full h-3/5 bg-stone-500 text-white'>
                    <div className="h-full relative flex flex-col max-w-[500px] m-auto p-5 justify-center items-center overflow-y-auto">
                        <X color="white" className="absolute top-3 right-3" onClick={() => setDenied('')} />
                        <div className="text-white text-lg whitespace-pre-wrap text-left">{denied}</div>
                    </div>
                </div>}
    </div>
  )
}