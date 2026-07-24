import { requireProfPage } from "../../utils/teachAuth";
import Head from "next/head";
import Link from "next/link";
import { Course, Exercise_Sheet } from "../../types/db";
import { useEffect, useState } from "react";
import { useTranslation } from "../../hooks/useTranslation";

export default function Home() {
  const { t } = useTranslation();
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState(0);
  const [sheets, setSheets] = useState<Exercise_Sheet[]>([]);

  useEffect(() => {
    const fetchSheets = async () => {
      try {
        const response = await fetch(rootURL + `/paola/api/sheet/byOwner`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setCourses(data.courses);
        setSheets(data.sheets);
      } catch (err) {
        console.error("Error loading sheets: ", err);
      }
    };

    fetchSheets();
  }, []);

  useEffect(() => {
    const fetchSheets = async () => {
      if (selectedCourse === 0) return;
      try {
        const response = await fetch(rootURL + `/paola/api/sheet/byCourse?course_id=${selectedCourse}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setSheets(data.sheets);
      } catch (err) {
        console.error("Error loading courses: ", err);
      }
    };

    fetchSheets();
  }, [selectedCourse]);

  return (
    <div className="container mx-auto p-4">
      <Head>
        <title>Paola - Instructor Mode</title>
        <link rel="icon" href={rootURL + "/paola/favicon.ico"} />
      </Head>

      <div className="w-full max-w-2xl">
        <h1 className="text-3xl font-bold text-center mb-6">{t.teachTitle}</h1>

        <div className="grid gap-6 md:grid-cols-2 mb-6">
          {/* Courses Section */}
          <div className="border border-gray-200 rounded p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xl font-semibold">{t.courses}</h3>
              <Link href={`${rootURL}/paola/teach/create_course`} className="btn text-sm">
                {t.addCourse}
              </Link>
            </div>
            {courses.length > 0 ? (
              <ul className="max-h-48 overflow-y-auto">
                {courses.map((c) => {
                  const isSelected = selectedCourse === c.id;
                  return (
                    <li
                      key={c.id}
                      onClick={() => setSelectedCourse(c.id)}
                      className={`text-md p-2 cursor-pointer hover:bg-gray-100 border-b border-gray-200 ${isSelected ? "bg-gray-200 font-medium" : ""}`}
                    >
                      {c.title}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-gray-500 text-sm">{t.noCoursesYetShort}</p>
            )}
          </div>

          {/* Sheets Section */}
          <div className="border border-gray-200 rounded p-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-xl font-semibold">{t.sheets}</h3>
              <Link href={`${rootURL}/paola/teach/create_sheet`} className="btn text-sm">
                {t.addSheet}
              </Link>
            </div>
            {sheets.length > 0 ? (
              <ul className="max-h-48 overflow-y-auto">
                {sheets.map((s) => (
                  <li key={s.id} className="text-md p-2 border-b border-gray-200 hover:bg-gray-100">
                    <Link href={`${rootURL}/paola/teach/exercises/${s.id}`} className="text-blue-600 hover:underline">
                      {s.title}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-sm">{t.noSheetsYetShort}</p>
            )}
          </div>
        </div>

        <div className="flex justify-center">
          <Link href={rootURL ? `${rootURL}/paola` : "."} className="btn secondary">
            {t.back}
          </Link>
        </div>
      </div>
    </div>
  );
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

// Nur Lehrende (Rolle 'prof') haben Zugriff auf die Teach-Seiten
export const getServerSideProps = requireProfPage;
