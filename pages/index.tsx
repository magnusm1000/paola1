import Head from "next/head";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import dynamic from "next/dynamic";
const SurveyComponent = dynamic(() => import("./components/Survey"), { ssr: false });
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './components/ui/card';
import { BadgeCard } from './components/badge-card';
import getUser from './api/helpers/getUser';
import { Input } from './components/ui/input';
import { Button } from './components/ui/button';
import { Survey } from 'survey-react-ui';
import { SurveyList } from './components/survey-list';
import TaskManager from './components/taskmanager'; // Passe den Pfad an


//const [allTimeSeconds, setAllTimeSeconds] = useState(0)

// process.env.NEXT_PUBLIC_ROOT_URL = ""; // Hinweise AE: WORKAROUND - um Frontend nutzen zu können
// ToDo - SSO Login einbauen!
// Navbar eingebaut
// Access yourself <SurveyComponent /> {/* Ensure SurveyComponent is executed first */}
export default function Home() {

 const [name, setName] = useState('Max');
// Aus Datenbank holen ToDo & speichern
  useEffect(() => {
    const savedName = localStorage.getItem('userName');
    if (savedName) {
      setName(savedName);
    }
  }, []);

  return(
    <div className="pb-5 mx-auto flex min-h-screen flex-col">
      
        <Head>
            <title>Paola</title>
            <link rel="icon" href="/favicon.ico" />
        </Head>
         
   <main className="max-w-7xl mx-auto flex min-h-screen flex-col">
        <div className="mx-auto grid w-full max-w-lg gap-y-12">
          <div className="h-4"></div>
         <Card>
            <CardHeader>
                 <CardTitle className="col-span-2 text-3xl font-bold text-center gap-y-12">Willkommen zurück, {name}!</CardTitle>
              <CardDescription>
                   {/*   Du hast schon {Math.floor(allTimeSeconds / 60)} Minuten gelernt diese Woche.
                Scanne einen QR-Code oder geb einen Code ein, um teilzunehmen.*/}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-20">
             </CardContent>
                 
          </Card>
           <div className="h-4"></div>
          <BadgeCard name={name} />
 <div className="h-4"></div>


  <Card>
            <CardHeader>
                 <CardTitle className="col-span-3 text-2xl text-left gap-y-4">Aufgaben der aktuellen Woche!</CardTitle>
              <CardDescription>
                   Hier findest du einen Überblick über aktuellen Aktivitäten.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-20">
              <SurveyList />
                        <div className="h-4"></div>
            <TaskManager />
 <div className="h-4"></div>
             </CardContent>
                 
          </Card>
          <div className="h-4"></div>
        <div className="grid gap-3 gap-0 grid-cols-2 h-80">
       
          <Link  className="btn secondary" href="/self_assessment">Student</Link >
          <Link  className="btn" href="/teach">Teacher</Link >
          <Link  className="btn" href="/survey">Umfrage</Link >
          <Link  className="btn secondary" href="/input_qr">Code eingeben</Link >
          <Link  className="btn secondary" href="/profile/edit">Profil bearbeiten</Link >
          <Link  className="btn secondary" href="/under_construction">Neues Feature</Link >
        </div>
        </div>
        </main>
           </div>
      
  );   
}

// <Link  className="btn" href={process.env.NEXT_PUBLIC_ROOT_URL +"/self_assessment"}>Student</Link >
//          <Link  className="btn secondary" href={process.env.NEXT_PUBLIC_ROOT_URL +"/teach"}>Teacher</Link >
//          <Link  className="btn secondary" href={process.env.NEXT_PUBLIC_ROOT_URL +"/survey"}>Umfrage</Link >
