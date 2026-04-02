import axios from "axios";
import Head from "next/head";
import Link from "next/link";
import { useState, useEffect, FormEvent } from "react";
import { Course } from "../../../types/db";
import { useTranslation } from "../../../hooks/useTranslation";

export default function CreateCourse(){
    const { t } = useTranslation()
    const rootURL = process.env.NEXT_PUBLIC_ROOT_URL
    const [courseTitle, setCourseTitle] = useState<string>('')
    const [courseDescription, setCourseDescription] = useState<string>('')
    const [message, setMessage] = useState<string>('')
    const [courses, setCourses] = useState<Course[]>([])
    const [editingCourse, setEditingCourse] = useState<Course | null>(null)

    const fetchCourses = async () => {
        try {
            const response = await fetch(rootURL + `/paola/api/course/byOwner`)
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            const data = await response.json()
            setCourses(data.courses || [])
        } catch (err) {
            console.error('Error loading courses: ', err)
        }
    }

    useEffect(() => {
        fetchCourses()
    }, [])

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        if (editingCourse) {
            // Update existing course
            const data = {
                courseId: editingCourse.id,
                title: courseTitle,
                description: courseDescription
            }
            try {
                const response = await axios.put(rootURL + '/paola/api/course/updateCourse', data)
                setMessage(`Course updated successfully: ${response.data.message}`)
                setEditingCourse(null)
                setCourseTitle('')
                setCourseDescription('')
                fetchCourses()
            } catch (error) {
                if (error instanceof Error) {
                    setMessage(`Error ${error.name}: ${error.message}`)
                } else {
                    console.error('Unexpected error', error)
                    setMessage(`Unexpected Error: ${error}`)
                }
            }
        } else {
            // Create new course
            const data = {
                title: courseTitle,
                description: courseDescription
            }
            try {
                const response = await axios.post(rootURL + '/paola/api/course/create', data)
                setMessage(`Course created successfully with ID: ${response.data.course_id}`)
                setCourseTitle('')
                setCourseDescription('')
                fetchCourses()
            } catch (error) {
                if (error instanceof Error) {
                    setMessage(`Error ${error.name}: ${error.message}`)
                } else {
                    console.error('Unexpected error', error)
                    setMessage(`Unexpected Error: ${error}`)
                }
            }
        }
    }

    const handleEdit = (course: Course) => {
        setEditingCourse(course)
        setCourseTitle(course.title)
        setCourseDescription(course.description)
        setMessage('')
    }

    const handleCancelEdit = () => {
        setEditingCourse(null)
        setCourseTitle('')
        setCourseDescription('')
        setMessage('')
    }

    const handleDelete = async (course: Course) => {
        if (!confirm(`${t.confirmDeleteCourse} "${course.title}"`)) return

        try {
            const response = await axios.post(rootURL + '/paola/api/course/deleteCourse', {
                course_id: course.id
            })
            setMessage(response.data.message)
            fetchCourses()
        } catch (error) {
            if (error instanceof Error) {
                setMessage(`Error ${error.name}: ${error.message}`)
            } else {
                console.error('Unexpected error', error)
                setMessage(`Unexpected Error: ${error}`)
            }
        }
    }

    return(
      <div className="container">
        <Head>
            <title>seas</title>
            <link rel="icon" href={rootURL + "/paola/favicon.ico"} />
        </Head>

        <div className="w-full max-w-2xl">
          <h1 className="text-3xl font-bold text-center mb-6">
            {editingCourse ? t.editCourseTitle : t.createCourseTitle}
          </h1>

          <form className="mb-8" onSubmit={(e) => handleSubmit(e)}>
            <div className="flex items-center gap-4 mb-4">
              <label className="w-32 text-right font-medium shrink-0">{t.courseTitle}</label>
              <input
                className="flex-1 border border-gray-300 rounded px-3 py-2"
                type="text"
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                required
              />
            </div>
            <div className="flex items-start gap-4 mb-4">
              <label className="w-32 text-right font-medium shrink-0 pt-2">{t.courseDescription}</label>
              <textarea
                className="flex-1 border border-gray-300 rounded px-3 py-2 min-h-[80px]"
                value={courseDescription}
                onChange={(e) => setCourseDescription(e.target.value)}
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-3">
              {editingCourse && (
                <button type="button" className="btn secondary" onClick={handleCancelEdit}>{t.cancel}</button>
              )}
              <button type="submit" className="btn">
                {editingCourse ? t.updateCourse : t.createCourse}
              </button>
              {!editingCourse && (
                <a className="btn secondary" onClick={() => window.history.back()}>{t.back}</a>
              )}
            </div>
          </form>

          {message && <p className="msg mb-6 text-center">{message}</p>}

          <hr className="border-gray-300 mb-6" />

          <h2 className="text-xl font-bold mb-4">{t.yourCourses}</h2>
          <div className="max-h-80 overflow-y-auto border border-gray-200 rounded">
            {courses.length > 0 ? (
              <table className="w-full">
                <thead className="bg-gray-100 sticky top-0">
                  <tr>
                    <th className="text-left px-4 py-2">{t.title}</th>
                    <th className="text-left px-4 py-2">{t.courseDescription}</th>
                    <th className="px-4 py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map(c => (
                    <tr key={c.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">{c.title}</td>
                      <td className="px-4 py-3 text-sm">{c.description}</td>
                      <td className="px-4 py-3 flex gap-2 justify-end">
                        <Link href={`${rootURL}/paola/teach/create_sheet?course_id=${c.id}`} className="btn">{t.sheets}</Link>
                        <button className="btn" onClick={() => handleEdit(c)}>{t.edit}</button>
                        <button className="btn secondary" onClick={() => handleDelete(c)}>{t.delete}</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-center py-6">{t.noCoursesYet}</p>
            )}
          </div>
        </div>
      </div>
    )
}
