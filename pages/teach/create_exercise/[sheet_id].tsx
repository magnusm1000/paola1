import { FormEvent, useState } from "react";
import axios from "axios";
import Head from "next/head";
import { useRouter } from "next/router";
import { GetServerSideProps, NextPage } from "next";
import { useTranslation } from "../../../hooks/useTranslation";

interface idProps {
  sheet_id: string
}


export const getServerSideProps: GetServerSideProps<idProps> = async (context) => {
  const { id } = context.params as { id: string };
  return { props: { sheet_id: id } };
/*
  // Überprüfen, ob data oder sheet_id undefined ist
  if (!id ) {
    return {
      notFound: true, // Zeigt eine 404-Seite an, wenn die Daten nicht gefunden werden
    };
  }
  return {
    props: {
      sheet_id: id || null, // Setzen Sie sheet_id auf null, wenn es undefined ist
    },
  };*/
}

const CreateSheet:NextPage<idProps> = () => {
    const rootURL = process.env.NEXT_PUBLIC_ROOT_URL
    const router = useRouter()
    const { t } = useTranslation()
    const sheet_id = Number(router.query.sheet_id)
    const [title, setTitle] = useState<string>('')
    const [description, setDescription] = useState<string>('')
    const [solution, setSolution] = useState<string>('')
    const [message, setMessage] = useState<string>('')

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) =>{
        e.preventDefault()

        const data={
            sheet_id: sheet_id,
            title: title,
            description: description,
            solution: solution
        }

        try{
            const response = await axios.post(rootURL+'/paola/api/exercise/create', data)
            setMessage(`Exercise created successfully with ID: ${response.data.exercise_id}`)
            setTitle('')
            setDescription('')
            setSolution('')

        }catch(err){
            if(err instanceof Error){
                setMessage(`Error ${err.name}: ${err.message}`)
            }else{
                console.error('unexpected error', err)
                setMessage(`Unexpected Error: ${err}`)
            }
            
        }
    }
    //TODO: check if the sheet exists

    //TODO: authenticate user access on sheet

    return(
        <div className="container">
            <Head>
                <title>seas - exercise - create</title>
                <link rel="icon" href={rootURL +"/paola/favicon.ico"}/>
            </Head>

            <div className="grid gap-3 grid-cols-2">
                <div className="col-span-2 text-3xl font-bold text-center">
                    {t.createExerciseHeading} {sheet_id}
                </div>
                <form className="col-span-2 grid grid-cols-1 gap-3" onSubmit={(e) => {handleSubmit(e)}}>
                    <label>{t.exerciseTitleLabel}</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e)=>{setTitle(e.target.value)}}
                        placeholder="H1 - Aussagenlogik"
                        required
                    />
                    <label>{t.exerciseDescriptionLabel}</label>
                    <textarea
                        value={description}
                        onChange={(e)=>{setDescription(e.target.value)}}
                        required
                    />
                    <label>{t.exerciseSolutionLabel}</label>
                    <textarea
                        value={solution}
                        onChange={(e)=>{setSolution(e.target.value)}}
                    />
                    <button type="submit" className="btn">{t.createExerciseButton}</button>
                </form>
                {((title+description+solution).length == 0)&&sheet_id ?
                    <a href={rootURL+'/paola/teach/sheet/'+sheet_id} className="btn secondary">{t.backToSheet} {sheet_id}</a> :
                    <button className="btn secondary disabled" disabled>{t.backToSheetEllipsis}</button>
                }

                {message && <p className="msg col-span-2 border-green-700 border rounded-md border-solid p-3">{message}</p>}
            </div>
        </div>
    )
}

export default CreateSheet 

 /* import { FormEvent, useState } from "react";
import axios from "axios";
import Head from "next/head";
import { useRouter } from "next/router";
import { GetServerSideProps, NextPage } from "next";

interface idProps {
  sheet_id: string;
}

export const getServerSideProps: GetServerSideProps<idProps> = async (context) => {
  const { id } = context.params as { id: string };

  // Überprüfen, ob das Blatt existiert
  const sheetExists = await checkSheetExists(id);
  if (!sheetExists) {
    return {
      notFound: true, // Zeigt eine 404-Seite an, wenn das Blatt nicht gefunden wird
    };
  }

  return {
    props: {
      sheet_id: id || null, // Setzen Sie sheet_id auf null, wenn es undefined ist
    },
  };
};

// Funktion zum Überprüfen, ob das Blatt existiert
const checkSheetExists = async (sheet_id: string) => {
  try {
    const response = await axios.get(`${process.env.NEXT_PUBLIC_ROOT_URL}/api/sheet/${sheet_id}`);
    return response.status === 200;
  } catch (error) {
    console.error('Error checking sheet existence:', error);
    return false;
  }
};

const CreateSheet: NextPage<idProps> = ({ sheet_id }) => {
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;
  const router = useRouter();
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [solution, setSolution] = useState<string>('');
  const [message, setMessage] = useState<string>('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const data = {
      sheet_id: sheet_id,
      title: title,
      description: description,
      solution: solution,
    };

    try {
      // Überprüfen, ob der Benutzer Zugriff auf das Blatt hat
      const userHasAccess = await checkUserAccess(sheet_id);
      if (!userHasAccess) {
        setMessage('You do not have access to this sheet.');
        return;
      }

      const response = await axios.post(rootURL + '/paola/api/exercise/create', data);
      setMessage(`Exercise created successfully with ID: ${response.data.exercise_id}`);
      setTitle('');
      setDescription('');
      setSolution('');
    } catch (err) {
      if (err instanceof Error) {
        setMessage(`Error ${err.name}: ${err.message}`);
      } else {
        console.error('unexpected error', err);
        setMessage(`Unexpected Error: ${err}`);
      }
    }
  };

  // Funktion zum Überprüfen, ob der Benutzer Zugriff auf das Blatt hat
  const checkUserAccess = async (sheet_id: string) => {
    try {
      const response = await axios.get(`${rootURL}/api/sheet/access/${sheet_id}`, {
        headers: {
          'EPPN': 'armin@lmu.de', // Beispiel-Benutzer, ersetzen Sie dies durch die tatsächliche Benutzer-ID
        },
      });
      return response.status === 200;
    } catch (error) {
      console.error('Error checking user access:', error);
      return false;
    }
  };

  return (
    <div className="container">
      <Head>
        <title>seas - exercise - create</title>
        <link rel="icon" href={rootURL + "/paola/favicon.ico"} />
      </Head>

      <div className="grid gap-3 grid-cols-2">
        <div className="col-span-2 text-3xl font-bold text-center">
          Create an Exercise in sheet {sheet_id}
        </div>
        <form className="col-span-2 grid grid-cols-1 gap-3" onSubmit={(e) => { handleSubmit(e) }}>
          <label>Exercise Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => { setTitle(e.target.value) }}
            placeholder="H1 - Aussagenlogik"
            required
          />
          <label>Exercise Description</label>
          <textarea
            value={description}
            onChange={(e) => { setDescription(e.target.value) }}
            required
          />
          <label>Solution / Hint</label>
          <textarea
            value={solution}
            onChange={(e) => { setSolution(e.target.value) }}
          />
          <button type="submit" className="btn">Create Exercise</button>
        </form>
        {((title + description + solution).length == 0) && sheet_id ?
          <a href={rootURL + '/teach/sheet/' + sheet_id} className="btn secondary">Back to Sheet {sheet_id}</a> :
          <button className="btn secondary disabled" disabled>Back to sheet ...</button>
        }

        {message && <p className="msg col-span-2 border-green-700 border rounded-md border-solid p-3">{message}</p>}
      </div>
    </div>
  );
};

export default CreateSheet; */