import Head from "next/head";
import { Course, Exercise_Sheet } from "../../types/db";
import { useEffect, useState } from "react";

export default function Home() {
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL

  const [courses, setCourses] = useState<Course[]>([])
  const [selectedCourse, setSelectedCourse] = useState(0)
  const [sheets, setSheets] = useState<Exercise_Sheet[]>([])

  useEffect(() => {
    const fetchSheets = async () => {
      try{
        const response = await fetch(rootURL+`/paola/api/sheet/byOwner`)
        if (!response.ok){
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data = await response.json()
        setCourses(data.courses)
        setSheets(data.sheets)

      }catch(err){
        console.error('Error loading sheets: ', err)
      }
    }

    fetchSheets();
  }, [])

  useEffect(() => {
    const fetchSheets = async () => {
      if (selectedCourse === 0) return
      try {
        const response = await fetch(rootURL+`/paola/api/sheet/byCourse?course_id=${selectedCourse}`)
        if (!response.ok){
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data = await response.json()
        setSheets(data.sheets)
      } catch (err){
        console.error('Error loading courses: ', err)
      }
    }

    fetchSheets();
  }, [selectedCourse])

  return(
    <div className="container mx-auto p-4">
        <Head>
            <title>Paola - Instructor Mode</title>
            <link rel="icon" href={rootURL +"/paola/favicon.ico"} />
        </Head>
        
        <div className="max-w-4xl m-auto">
          <div className="col-span-2 text-3xl font-bold text-center">
            Assess your Teaching!
          </div>
          <div>
            <h3 className="text-xl">Courses</h3>
            {courses.length > 0 ? <ul>
              {
                courses.map( c => {
                  let courseClassName = "text-md p-2 hover:bg-gray-200 border-b-2 border-gray-200"
                  if(selectedCourse === c.id) courseClassName = courseClassName + " bg-gray-300"
                  return <li onClick={()=>setSelectedCourse(c.id)} className={courseClassName}>{c.title}</li>
                })
              }
            </ul>: <p>No courses yet.</p>}
          </div>
          <div>
            <h3 className="text-xl">Sheets</h3>
            {sheets.length > 0 ?
              <ul>
                {sheets.map (s => (
                  <li key={s.id} className="text-md p-2 border-b-2 border-gray-200"><a href={`${rootURL}/paola/teach/sheet/${s.id}`}>{s.title}</a></li>
                ))}
              </ul> : <p>No sheets yet.</p>
            }
          </div>
          
          <a className="btn" href={rootURL +'/paola/teach/create_course'}>Create Course</a>
          <a className="btn" href={rootURL +"/paola/teach/create_sheet"}>Add Sheet</a>
          <a className="btn secondary" href={rootURL ? rootURL : "."}>Back</a>
        </div>
    </div>
  ) 
}

/*Anfang Update Funktion AE
<a className="btn" href={rootURL +"/teach/create_sheet"}>Update Sheet</a>


const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault(); // Verhindert das Standardverhalten des Formulars (Seitenneuladen)

  const data = {
    course_id: selectedCourse, // Sammeln der Kurs-ID aus dem Formular
    title: courseTitle, // Sammeln des neuen Kurstitels aus dem Formular
    description: courseDescription // Sammeln der neuen Kursbeschreibung aus dem Formular
  };

  try {
    // Senden der Daten an die API
    const response = await axios.put(rootURL + '/paola/api/course/updateCourse', data);
    // Setzen einer Erfolgsmeldung mit der ID des aktualisierten Kurses
    setMessage(`Course updated successfully with ID: ${response.data.course_id}`);
  } catch (error) {
    if (error instanceof Error) {
      // Setzen einer Fehlermeldung, wenn ein bekannter Fehler auftritt
      setMessage(`Error ${error.name}: ${error.message}`);
    } else {
      // Protokollieren und Setzen einer allgemeinen Fehlermeldung bei unerwarteten Fehlern
      console.error('Unexpected error', error);
      setMessage(`Unexpected Error: ${error}`);
    }
  }
};
 Ende Update Funktion AE*/