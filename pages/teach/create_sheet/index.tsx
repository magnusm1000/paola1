import { useState, useEffect, FormEvent } from 'react';
import Head from "next/head";
import axios from 'axios'
import { Course } from '../../../types/db';



export default function CreateSheet() {
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL
  const [courses, setCourses]  = useState<Course[]>([])
  const [selectedCourse, setSelectedCourse] = useState(0)
  const [message, setMessage] = useState('')
  const [sheetTitle, setSheetTitle] = useState('Some Title')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()

      const data = {
        course_id: selectedCourse,
        sheet_title: sheetTitle
      }
      try{
        const response = await axios.post(rootURL+'/api/sheet/create', data)
        setMessage(`Sheet created successfully with ID: ${response.data.sheet_id}`)
      } catch (error){
        if (error instanceof Error){
          setMessage(`Error ${error.name}: ${error.message}`)
        }else{
          console.error('Unexpected error', error)
          setMessage(`Unexpected Error: ${error}`)
        }
      }
  }


  const user = 0

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await fetch(rootURL+`/api/course/byOwner`)
        if (!response.ok){
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data = await response.json()
        setCourses(data.courses)
      } catch (err){
        console.error('Error loading courses: ', err)
      }
    }

    fetchCourses();
  }, [user])


  return(
    <div className="container">
        <Head>
            <title>seas</title>
            <link rel="icon" href={rootURL +"/favicon.ico"} />
        </Head>
        
        <div className="grid gap-3 grid-cols-2">
          <div className="col-span-2 text-3xl font-bold text-center">
            Add Exercise Sheet...
          </div>
          {(selectedCourse > 0) ? (<form className="col-span-2" onSubmit={(e) => {handleSubmit(e)}}>
            <label>Sheet Title</label>
            <input 
              type="text" 
              value={sheetTitle} 
              onChange={(e)=>{setSheetTitle(e.target.value)}}
              required
            />
            <button type="submit" className="btn">Create Sheet</button>
            <a className="btn secondary" onClick={() => window.history.back()}>Back</a> 
          </form>)
          : (<div className="col-span-2">
            <h2>Choose a course</h2>
            
              {courses.length > 0 ? (
              <table><tbody>
                {courses.map(c => (
                  <tr key={c.id} className="py-4 border-b-2 border-gray-200">
                    <td>{c.id}</td>
                    <td className="px-2">{c.title}</td>
                    <td><button className="btn" onClick={()=>{setSelectedCourse(c.id)}}>choose</button></td>
                    <td><button className="btn" onClick={()=>{setSelectedCourse(c.id)}}>update</button></td>
                    <a className="btn secondary" onClick={() => window.history.back()}>Back</a> 
                  </tr>
                ))}
              </tbody></table>): (
                <p className="text-center">No courses yet.</p>
              )}
            <div className='py-4'><a className="btn secondary" href={rootURL +'/teach/create_course'}>Create Course</a></div>
            <a className="btn secondary" onClick={() => window.history.back()}>Back</a> 
          </div>)}
          {message && <p className="msg">{message}</p>}
        </div>
    </div>
  ) 
}