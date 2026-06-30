import Head from "next/head";
import { useEffect, useState } from "react";
import { Study_Log, User } from "../../types/db"; //User wurde ergäntz AE
import ProgressBar from "../../utils/progressBar";
import Timeline from "../../utils/timeline";
import DailyOverview from "../../utils/dailyOverview";
import MonthlyOverview, { Deadline } from "../../utils/monthlyOverview";
import SheetOverview from "../../utils/sheetOverview";
import { X } from "react-feather";
// Daumenbewertung eintragen/anzeigen
import { Check, ThumbsUp, ThumbsDown, Minus, Bookmark } from "lucide-react";
import { useTranslation } from "../../hooks/useTranslation";
import { MilestonesCard } from "../../components/milestones-card";
import { useCourse } from "../../contexts/CourseContext";
import CourseSwitcher from "../../components/CourseSwitcher";

type OverviewMode = "sheet" | "daily" | "weekly" | "monthly";

//import Navbar from "../components/navbar";
// import SheetDropdown from '../components/SheetDropdown';

export default function Home() {
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL; //process.env.NEXT_PUBLIC_ROOT_URL
  const { t } = useTranslation();
  const { selectedCourseId, loading: coursesLoading } = useCourse();
  const [logs, setLogs] = useState<Study_Log[]>([]);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [allTimeSeconds, setAllTimeSeconds] = useState(0);
  const [nextGoal, setNextGoal] = useState(420);
  const [overviewMode, setOverviewMode] = useState<OverviewMode>("sheet");
  const [dailyInitialDate, setDailyInitialDate] = useState<string | undefined>(undefined);
  const [denied, setDenied] = useState<string>("");
  const today = new Date();
  const [monthlyActiveStart, setMonthlyActiveStart] = useState<Date>(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [cameFromMonthly, setCameFromMonthly] = useState<boolean>(false);
  //  const [currentSheetId, setCurrentSheetId] = useState<number>(); // NEU: state für die sheetId

  // AE TODO Dynamisch mit SSO login setzen

  const [personName, setName] = useState("Nutzer");
  // console.log(useState<string>('User'))
  //const personName = "Armin"; //useState<string>('User');//"User_SSO:id"; //"Armin";

  // AE ToDo Dynamische Anpassung der eigenen Ziele ermöglichen
  //const goals = [900, 1800, 3600, 7200, 14400, 28800] // Seconds
  // const goals = [9, 18, 360, 720, 1440, 2880]

  useEffect(() => {
    if (coursesLoading) return;
    const fetchLogs = async () => {
      try {
        // Nach dem aktiv gewählten Kurs filtern (study_log -> exercise_sheet.course_id).
        const url =
          selectedCourseId != null
            ? `/paola/api/study_log/byOwner?course_id=${selectedCourseId}`
            : `/paola/api/study_log/byOwner`;
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`HTTP errors! status: ${response.status}`);
        }
        const data = await response.json();
        setLogs(data.logs);
      } catch (err) {
        console.error("Error loading exercises: ", err);
      }
    };

    fetchLogs();
  }, [coursesLoading, selectedCourseId]);

  // Fristen der Hauptthemen laden, als Fähnchen im Kalender dann angezeigt
  useEffect(() => {
    const fetchDeadlines = async () => {
      try {
        const response = await fetch("/paola/api/milestones");
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        const due: Deadline[] = (Array.isArray(data) ? data : [])
          .filter((m: any) => m.due_date)
          .map((m: any) => ({ date: m.due_date, title: m.title || "" }));
        setDeadlines(due);
      } catch (err) {
        console.error("Error loading milestone deadlines: ", err);
      }
    };

    fetchDeadlines();
  }, []);

  useEffect(() => {
    if (logs.length > 0) {
      const allDurations = logs.map((log) => log.duration);

      console.log("Number of Logs: ", allDurations.length);
      let allSeconds = allDurations.reduce((allSeconds, moreSeconds) => allSeconds + moreSeconds);
      setAllTimeSeconds(allSeconds);

      // NEU: Setzen der aktuellen sheetId
      // const lastLog = logs[logs.length - 1];
      //  if (lastLog) {
      //    setCurrentSheetId(lastLog.sheet_id);
      //  }

      /*    for (const goal of goals) {
        if (goal > (allSeconds)) {
          setNextGoal(goal)
          break
        }
      }*/
    }
  }, [logs]);

  // Name aus lokalem Speicher/DB holen
  useEffect(() => {
    const savedName = localStorage.getItem("userName");
    if (savedName) {
      setName(savedName);
    }
  }, []);

  /*/ NEU
  useEffect(() => {
    const fetchPersonName = async () => {
      // Simulieren Sie einen API-Aufruf, um den Namen der Person abzurufen
      const response = await fetch('/paola/api/getPersonName');
      const data = await response.json();
     // setPersonName(data.name);
    };

    fetchPersonName();
  }, []);
  /*/
  // ToDo Text dynamisch anpassen AE /// Du hast schon {Math.floor(allTimeSeconds / 60)} Minuten gelernt.
  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4">
      <Head>
        <title>{t.dashboardTitle}</title>
        <link rel="icon" href={rootURL + "/paola/favicon.ico"} />
      </Head>
      <div className="w-full max-w-5xl mx-auto">
        <div className="flex flex-col gap-6 pt-20">
          {/* ======================================================= */}
          {/* 0. KURSWAHL + LESEZEICHEN-LINK */}
          {/* ======================================================= */}
          <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            <CourseSwitcher />
            <a
              href={rootURL + "/paola/self_assessment/bookmarks"}
              className="flex items-center gap-1 text-green-700 hover:font-semibold cursor-pointer"
            >
              <Bookmark size={18} />
              {t.labelbookmarks}
            </a>
          </div>

          {/* ======================================================= */}
          {/* 1. MODE SWITCHER */}
          {/* ======================================================= */}
          <div className="flex flex-wrap justify-center gap-4 w-full">
            {(
              [
                { key: "sheet", label: t.showSheetOverview },
                { key: "daily", label: t.showDailyOverview },
                { key: "weekly", label: t.showWeeklyOverview },
                { key: "monthly", label: t.showMonthlyOverview },
              ] as { key: OverviewMode; label: string }[]
            )
              .filter((opt) => opt.key !== overviewMode)
              .map((opt) => (
                <div
                  key={opt.key}
                  className="text-lg text-center cursor-pointer text-green-700 hover:font-semibold"
                  onClick={() => {
                    setCameFromMonthly(false);
                    setOverviewMode(opt.key);
                  }}
                >
                  {opt.label}
                </div>
              ))}
          </div>

          {/* ======================================================= */}
          {/* 2. INHALT-REIHE */}
          {/* ======================================================= */}
          <div className="card-content bg-white p-6 shadow-xl rounded-lg border border-gray-200">
            {cameFromMonthly && overviewMode === "daily" && (
              <button
                type="button"
                onClick={() => {
                  setCameFromMonthly(false);
                  setMonthlyActiveStart(new Date(today.getFullYear(), today.getMonth(), 1));
                  setOverviewMode("monthly");
                }}
                className="mb-3 text-sm text-green-700 hover:font-semibold cursor-pointer"
              >
                ← {t.backToMonthly}
              </button>
            )}
            <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
              {overviewMode === "sheet" && t.overviewSheet}
              {overviewMode === "daily" && t.overviewDaily}
              {overviewMode === "weekly" && t.overviewWeekly}
              {overviewMode === "monthly" && t.overviewMonthly}
            </h2>

            {overviewMode === "sheet" && <SheetOverview logs={logs} />}
            {overviewMode === "daily" && <DailyOverview logs={logs} initialDate={dailyInitialDate} />}
            {overviewMode === "weekly" && <Timeline logs={logs} />}
            {overviewMode === "monthly" && (
              <MonthlyOverview
                logs={logs}
                deadlines={deadlines}
                activeStartDate={monthlyActiveStart}
                onActiveStartDateChange={setMonthlyActiveStart}
                onDayClick={(dateKey) => {
                  setDailyInitialDate(dateKey);
                  setCameFromMonthly(true);
                  setOverviewMode("daily");
                }}
              />
            )}
          </div>
        </div>
        {/*    <div className="col-span-2 text-4xl text-center">
          Hallo, {personName}!
        </div>
        NEU: Einbindung des SheetDropdown
    {currentSheetId && (
        <div className="col-span-2 flex justify-center">
            <SheetDropdown currentSheetId={currentSheetId} />
        </div>
    )}*/}
        {/*
          sheetView ?
            <><SheetOverview logs={logs}></SheetOverview>
            <div className="text-lg text-center cursor-pointer text-green-700 hover:font-semibold " onClick={()=>setSheetView(false)}>Weekly Overview</div></> :
            <><div className="text-lg text-center cursor-pointer text-green-700 hover:font-semibold " onClick={()=>setSheetView(true)}>Sheet Overview</div>
            <Timeline logs={logs}></Timeline></>
        */}
        {/* // Gamification and nicht nötige Buttons entfernt A
        <h2 className="text-xl font-bold text-center col-span-2">Gamifikation</h2>
        {/*TODO Dynamsiche Zielsetzung der Zeit
        <ProgressBar goal={nextGoal} achieved={allTimeSeconds} unit={{ label: `Minutes (level ${goals.indexOf(nextGoal) + 1})`, divisor: 60 }}></ProgressBar>
        {/*TODO Dynamsiche Zielsetzung
        <ProgressBar goal={3} achieved={[...new Set(logs.map((log) => log.exercise_id))].length} unit={{ label: "Exercises", divisor: 1 }}></ProgressBar>


         <div className="col-span-2">
            {logs.map((l) =>
              <p>{l.id} - {l.sheet_id} - {l.exercise_id} - {l.duration}</p>
            )}
          </div>

        {nextGoal > 3600 ?
          <a className="btn" href={rootURL + "/self_assessment/ranking"}>Ranking</a> :
          <button
            className="btn disabled cursor-not-allowed"
            title="Learn at some time to qualify"
            onClick={()=>setDenied("Eager to compare your own learning to your fellow students'? Learn at least one hour to qualify for ranking.")}
          >
            Ranking
          </button>
        }
        */}
        {/*logs[logs.length - 1] ? // Aktuell wird nur die letzte SheetId unterstützt
          <a className="btn " href={`${rootURL}/self_assessment/sheet/${logs[logs.length - 1].sheet_id}`}>Daten eintragen!</a> :
          <button
            className="btn secondary disabled cursor-not-allowed"
            title="Scan the code on your exercise sheet to start learning"
            onClick={()=>setDenied("Scan the code on your exercise sheet to start learning")}
          >
            Daten eintragen!
          </button>
        */}
        {/*<a className="btn secondary" href={rootURL ? rootURL : "."}>Zurück</a>*/}

        {denied && (
          <div className="fixed top-1/3 left-0 w-full h-3/5 bg-stone-500 text-white">
            <div className="h-full relative flex flex-col max-w-[500px] m-auto p-5 justify-center items-center overflow-y-auto">
              <X color="white" className="absolute top-3 right-3" onClick={() => setDenied("")} />
              <div className="text-white text-lg whitespace-pre-wrap text-left">{denied}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
