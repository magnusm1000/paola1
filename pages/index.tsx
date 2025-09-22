import Head from "next/head";
import React from 'react';
import { MainNav } from '../src/components/app/main-nav';

//import Navbar from  './components/navbar';
import Link from 'next/link';
import { Button } from '../src/components/ui/button';
import { User } from 'lucide-react';
//import SurveyPage from "./survey";
import dynamic from "next/dynamic";
const SurveyComponent = dynamic(() => import("./components/Survey"), { ssr: false });

// process.env.NEXT_PUBLIC_ROOT_URL = ""; // Hinweise AE: WORKAROUND - um Frontend nutzen zu können
// ToDo - SSO Login einbauen!
// Navbar eingebaut
// Access yourself <SurveyComponent /> {/* Ensure SurveyComponent is executed first */}
export default function Home() {
  return(
    <div className="flex w-full flex-col">
       <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:h-16 sm:px-6">
        <h1 className="text-lg font-semibold md:text-xl">Dashboard</h1>
        <Button asChild variant="outline" size="sm">
          <Link href="/profile/edit">
            <User className="mr-2 h-4 w-4" />
            Profil bearbeiten
          </Link>
        </Button>
      </header>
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
