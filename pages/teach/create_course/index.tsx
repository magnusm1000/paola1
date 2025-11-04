import axios from "axios";
import Head from "next/head";
import { useState, FormEvent } from "react";

export default function CreateCourse(){
    const rootURL = process.env.NEXT_PUBLIC_ROOT_URL
    const [courseTitle, setCourseTitle] = useState<string>('')
    const [courseDescription, setCourseDescription] = useState<string>('')
    const [message, setMessage] = useState<string>('')

    const user = 0

    const handleSubmit = async (e: FormEvent<HTMLFormElement>)=>{
        e.preventDefault()

        const data={
            title: courseTitle,
            description: courseDescription
        }

        try{
            const response = await axios.post(rootURL+'/paola/api/course/create', data)
            setMessage(`Course created successfully with ID: ${response.data.course_id}`)
        } catch (error){
            if (error instanceof Error){
                setMessage(`Error ${error.name}: ${error.message}`)
            }else{
                console.error('Unexpected error', error)
                setMessage(`Unexpected Error: ${error}`)
            }
        }
    }

    return(
      <div className="container">
        <Head>
            <title>seas</title>
            <link rel="icon" href={rootURL +"/paola/favicon.ico"} />
        </Head>
        
        <div className="grid gap-3 grid-cols-2">
          <div className="col-span-2 text-3xl font-bold text-center">
            Create a Course...
          </div>
          <form className="col-span-2 grid grid-cols-1 gap-3" onSubmit={(e) => {handleSubmit(e)}}>
            <label>Course Title</label>
            <input 
              type="text" 
              value={courseTitle} 
              onChange={(e)=>{setCourseTitle(e.target.value)}}
              required
            />
            <label>Course Description</label>
            <textarea
                value={courseDescription}
                onChange={(e)=>{setCourseDescription(e.target.value)}}
            />
            <button type="submit" className="btn">Create Course</button>
            <a className="btn secondary" onClick={() => window.history.back()}>Back</a> 
            </form>
          
          {message && <p className="msg">{message}</p>}
        </div>
      </div>
    )
}

//</form>href={rootURL ? rootURL: "."}>Back</a>