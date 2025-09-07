import {Dispatch, FormEvent, SetStateAction, useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { Exercise, Exercise_Sheet } from "../../../types/db";
import { ChevronDown, Watch, Play, Pause, Square, ChevronUp, CheckSquare, Clock,Check } from 'react-feather'
import Timer from "../../../utils/timer";
import { GetServerSideProps, NextPage } from "next";
import MoodBarometer from "../../../utils/moodBarometer";
import { FullExerciseLog } from "../../../types/logs";
import axios from 'axios';
import { X } from 'react-feather';
import Navbar from "../../components/navbar";
import SheetDropdown from "../../components/SheetDropdown"; // <-- Import der neuen Komponente


interface idProps {
  id: string
}


export const getServerSideProps: GetServerSideProps<idProps> = async (context) => {
  const { id } = context.params as { id: string };
  return { props: { id } };
}

const Sheet: NextPage<idProps> = () => {
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL
  const router = useRouter()
  const [sheet, setSheet] = useState<Exercise_Sheet>()
  const [fullExerciseLogs, setFullExerciseLogs] = useState<FullExerciseLog[]>([])
  const [selectedExercise, setSelectedExercise] = useState<number>(0)
  const [message, setMessage] = useState<string>("404 - Sheet not found")

  const [takingTime, setTakingTime] = useState<FullExerciseLog>()
  const [questioning, setQuestioning] = useState<number>(0)
  const [hint, setHint] = useState<number>(0)

  useEffect(() => {
    const sheetID = Number(router.query.id)

    const fetchSheet = async () => {
      try {
        const response = await fetch(`${rootURL}/api/sheet/${sheetID}`)
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data = await response.json()
        setSheet(data.sheet)

      } catch (err) {
        console.error('Error loading sheet: ', err)
      }
    }


    
    const fetchExercises = async () => {
      try {
        const response = await fetch(`${rootURL}/api/exercise/withLogs/${sheetID}`)
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data = await response.json()
        setFullExerciseLogs(data.fullExerciseLogs)

      } catch (err) {
        console.error('Error loading exercises: ', err)
      }
    }
    if (router.isReady) {
      if(!questioning){
        console.log("Router is ready... " + router.isReady)
        fetchSheet();
        fetchExercises();
      } else {
        setMessage('Questioning active on Exercise '+questioning)
        console.log(message)
      }
    } else {
      setMessage('Error: sheet ID ' + sheetID)
      console.log(router.asPath)
    }

  }, [router.isReady, questioning])

  return (
    <div className="container relative">
      <Head>
        <title>{sheet ? sheet.title : message}</title>
        <link rel="icon" href={process.env.NEXT_PUBLIC_ROOT_URL + "/favicon.ico"} />
      </Head>
      <Navbar />
      <div className="grid gap-5 grid-cols-2">
        <div className="col-span-2 text-3xl font-bold text-center">
          <p className="text-xl font-normal">Sammle deine Lerndaten...</p>
          {"Aktuelle Woche: "}{sheet ? sheet.title : message} 
          
          </div>

        {sheet && <Timer takingTime={takingTime} setTakingTime={setTakingTime} setQuestioning={setQuestioning} sheet_id={sheet.id}></Timer>}
        {fullExerciseLogs.length > 0 ? <table className="col-span-2">
          <tr>
            <th>Exercise</th>
            <th>More</th>
            <th>Actions</th>
          </tr>
          {
            fullExerciseLogs.map(log => {
              return (<><tr className="hover:bg-gray-200 border-t-2 border-gray-200" key={log.exercise.id}>
                <td className="p-2 text-lg">{log.exercise.title}</td>
                <td className="p-2">{log.exercise.id === selectedExercise ? <ChevronUp  color="green" onClick={() => setSelectedExercise(0)} /> : <ChevronDown color="green" onClick={() => setSelectedExercise(log.exercise.id)} />}</td>
                <td className="p-2 flex flex-row">
                  <Clock />
                  {takingTime === log
                    ? <Pause color='green' fill="green" onClick={() => setTakingTime(undefined)} />
                    : takingTime
                      ? <button title="stop / pause other exercise first" disabled><Play color="gray" fill="gray" className="cursor-not-allowed" /></button>
                      : <Play color="green" fill="green" onClick={() => setTakingTime(log)} />
                  }
                  {log.log?
                    <CheckSquare className="ml-4"></CheckSquare>:<Square onClick={() => setQuestioning(log.exercise.id)} color="green" className="ml-4"></Square>
                  }
                </td>
              </tr>{log.exercise.id === selectedExercise && <tr>
                <td colSpan={3} className="p-2 whitespace-pre-wrap">{log.exercise.title + "   TODO Hier sollte deine Stimmung stehen ODER ein Button zum ändern"} </td> 
              </tr>}</>)
            })
          }
        </table> : <p className="col-span-2">No exercises yet.</p>}
        <a className="btn" href={rootURL + "/self_assessment"}>Dashboard</a>
        <SheetDropdown currentSheetId={Number(router.query.id)} /> {/* <-- HIER EINGEFÜGT */}
        <a className="btn secondary cursor-not-allowed" href="https://moodle.lmu.de/" target="_blank">Hand in Solution</a>
        <a className="btn secondary" onClick={() => window.history.back()}>Back</a> 
      </div>
      {questioning ?
        <div className='fixed top-0 left-0 w-full h-full bg-green-700 text-white'>
          <MoodBarometer exerciseID={questioning} endAction={setQuestioning}></MoodBarometer>
        </div>
        :<></>
      }
    </div>
  )
}

export default Sheet