import Head from "next/head";
import React from 'react';
import Navbar from  './components/navbar';
import Link from 'next/link';
import SurveyPage from "./survey";

// process.env.NEXT_PUBLIC_ROOT_URL = ""; // Hinweise AE: WORKAROUND - um Frontend nutzen zu können
// ToDo - SSO Login einbauen!
// Navbar eingebaut
// Access yourself
export default function Home() {
  return(
    <div className="container pb-5">
        <Head>
            <title>Paola</title>
            <link rel="icon" href={process.env.NEXT_PUBLIC_ROOT_URL +"/favicon.ico"} />
        </Head>
         

        <div className="grid gap-3 grid-cols-2">
          <div className="col-span-2 text-3xl font-bold text-center">
            Willkommen bei Paola!

          </div>
          <a className="btn" href={process.env.NEXT_PUBLIC_ROOT_URL +"/self_assessment"}>Student</a>
          <a className="btn secondary" href={process.env.NEXT_PUBLIC_ROOT_URL +"/teach"}>Teacher</a>
          <a className="btn secondary" href={process.env.NEXT_PUBLIC_ROOT_URL +"/survey"}>Umfrage</a>
        </div>

    </div>
  ) 
}