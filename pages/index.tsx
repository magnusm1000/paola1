import Head from "next/head";
import React from 'react';
//import Navbar from  './components/navbar';
import Link from 'next/link';
//import SurveyPage from "./survey";
import dynamic from "next/dynamic";
const SurveyComponent = dynamic(() => import("./components/Survey"), { ssr: false });

// process.env.NEXT_PUBLIC_ROOT_URL = ""; // Hinweise AE: WORKAROUND - um Frontend nutzen zu können
// ToDo - SSO Login einbauen!
// Navbar eingebaut
// Access yourself <SurveyComponent /> {/* Ensure SurveyComponent is executed first */}
export default function Home() {
  return(
    <div className="container pb-5">
      
        <Head>
            <title>Paola</title>
            <link rel="icon" href="/favicon.ico" />
        </Head>
         

        <div className="grid gap-3 grid-cols-2">
          <div className="col-span-2 text-3xl font-bold text-center">
            Willkommen bei Paola!

          </div>
          <Link  className="btn" href="/self_assessment">Student</Link >
          <Link  className="btn secondary" href="/teach">Teacher</Link >
          <Link  className="btn secondary" href="/survey">Umfrage</Link >
        
        </div>
{/* <SurveyComponent /> ggf. wieder entfernen (aktuell nötig um die Umfrage-Seite zu testen) */}
    </div>
  ) 
}

// <Link  className="btn" href={process.env.NEXT_PUBLIC_ROOT_URL +"/self_assessment"}>Student</Link >
//          <Link  className="btn secondary" href={process.env.NEXT_PUBLIC_ROOT_URL +"/teach"}>Teacher</Link >
//          <Link  className="btn secondary" href={process.env.NEXT_PUBLIC_ROOT_URL +"/survey"}>Umfrage</Link >
