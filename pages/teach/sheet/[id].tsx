import { requireProfPage } from "../../../utils/teachAuth";
import { useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { Exercise, Exercise_Sheet } from "../../../types/db";
import { GetServerSideProps, NextPage } from "next";
import { useTranslation } from "../../../hooks/useTranslation";

interface idProps {
  id: string;
}

// Nur Lehrende (Rolle 'prof') haben Zugriff auf die Teach-Seiten
export const getServerSideProps: GetServerSideProps<idProps> = async (context) => {
  const guard = await requireProfPage(context);
  if ("redirect" in guard) return guard;
  const { id } = context.params as { id: string };
  return { props: { id } };
};

const Sheet: NextPage<idProps> = () => {
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;
  const router = useRouter();
  const { t } = useTranslation();
  const sheet_id = Number(router.query.id);
  const exercise_create_slug = `/teach/create_exercise/${sheet_id}`;
  const [sheet, setSheet] = useState<Exercise_Sheet>();
  const [exercises, setExercises] = useState<Exercise[]>([]);

  //TODO: Get sheet
  useEffect(() => {
    const fetchSheet = async () => {
      try {
        const response = await fetch(rootURL + `/paola/api/sheet/${sheet_id}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setSheet(data.sheet);
      } catch (err) {
        console.error("Error loading sheet: ", err);
      }
    };

    const fetchExercises = async () => {
      try {
        const response = await fetch(rootURL + `/paola/api/exercise/bySheet?sheet_id=${sheet_id}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        // /api/exercise/bySheet liefert das Array direkt (nicht { exercises }).
        const data = await response.json();
        setExercises(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error loading exercises: ", err);
      }
    };

    fetchSheet();
    fetchExercises();
  }, [sheet_id]);

  //TODO: Get Exercises

  return (
    <div className="container">
      <Head>
        <title>seas sheet - {sheet && sheet.title}</title>
        <link rel="icon" href={process.env.NEXT_PUBLIC_ROOT_URL + "/paola/favicon.ico"} />
      </Head>

      <div className="max-w-4xl m-auto p-4 grid gap-3 grid-cols-2">
        <div className="col-span-2 text-3xl font-bold text-center">{sheet ? sheet.title : t.sheetNotExist}</div>
        <h3 className="col-span-2 text-xl">{t.teachExercisesHeading}</h3>
        {exercises.length > 0 ? (
          <table className="col-span-2">
            <tr>
              <th>{t.teachColTitle}</th>
              <th>{t.teachColDescription}</th>
              <th>{t.teachColSolution}</th>
            </tr>
            {exercises.map((e) => {
              return (
                <tr className="hover:bg-gray-200 border-t-2 border-gray-200" key={e.id}>
                  <td className="p-2 border-r-2 border-gray-200">{e.title}</td>
                  <td className="p-2 border-r-2 border-gray-200">{e.description}</td>
                  <td className="p-2">{e.solution}</td>
                </tr>
              );
            })}
          </table>
        ) : (
          <p className="col-span-2">{t.teachNoExercises}</p>
        )}
        <a className="btn" href={rootURL + exercise_create_slug}>
          {t.teachAddExercise}
        </a>
        <a className="btn secondary" href={rootURL + "/paola/teach"}>
          {t.back}
        </a>
      </div>
    </div>
  );
};

export default Sheet;
