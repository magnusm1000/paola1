import { FormEvent, useEffect, useState } from "react";
import axios from "axios";
import Head from "next/head";
import { useRouter } from "next/router";
import { NextPage } from "next";
import { Task } from "../../../types/db";

const TasksPage: NextPage = () => {
    const rootURL = process.env.NEXT_PUBLIC_ROOT_URL
    const router = useRouter()
    const sheet_id = router.query.sheet_id as string

    const [tasks, setTasks] = useState<Task[]>([])
    const [editingTask, setEditingTask] = useState<Task | null>(null)
    const [newTaskTitle, setNewTaskTitle] = useState<string>('')
    const [newTaskText, setNewTaskText] = useState<string>('')
    const [message, setMessage] = useState<string>('')

    const fetchTasks = async () => {
        if (!sheet_id) return
        try {
            const response = await axios.get(rootURL + `/paola/api/tasks/bySheet?sheet_id=${sheet_id}`)
            setTasks(response.data)
        } catch (err) {
            setMessage('Fehler beim Laden der Tasks')
        }
    }

    useEffect(() => {
        fetchTasks()
    }, [sheet_id])

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        try {
            if (editingTask) {
                await axios.patch(rootURL + `/paola/api/tasks/bySheet?sheet_id=${sheet_id}`, {
                    id: editingTask.id,
                    title: newTaskTitle,
                    text: newTaskText
                })
                setEditingTask(null)
            } else {
                await axios.post(rootURL + `/paola/api/tasks/bySheet?sheet_id=${sheet_id}`, { title: newTaskTitle, text: newTaskText })
            }
            setNewTaskTitle('')
            setNewTaskText('')
            fetchTasks()
        } catch (err) {
            setMessage('Fehler beim Speichern des Tasks')
        }
    }

    const handleEdit = (task: Task) => {
        setEditingTask(task)
        setNewTaskTitle(task.title)
        setNewTaskText(task.text)
        setMessage('')
    }

    const handleCancelEdit = () => {
        setEditingTask(null)
        setNewTaskTitle('')
        setNewTaskText('')
        setMessage('')
    }

    const handleDelete = async (id: number) => {
        try {
            await axios.delete(rootURL + `/paola/api/tasks/bySheet?sheet_id=${sheet_id}`, { data: { id } })
            fetchTasks()
        } catch (err) {
            setMessage('Fehler beim Löschen des Tasks')
        }
    }

    return (
        <div className="container">
            <Head>
                <title>seas</title>
                <link rel="icon" href={rootURL + "/paola/favicon.ico"} />
            </Head>

            <div className="w-full max-w-2xl">
                <h1 className="text-3xl font-bold text-center mb-6">
                    {editingTask ? `"${editingTask.title}" bearbeiten` : `Tasks für Blatt ${sheet_id}`}
                </h1>

                <form className="mb-8" onSubmit={handleSubmit}>
                    <div className="flex items-center gap-4 mb-4">
                        <label className="w-32 text-right font-medium shrink-0">Titel</label>
                        <input
                            className="flex-1 border border-gray-300 rounded px-3 py-2"
                            type="text"
                            value={newTaskTitle}
                            onChange={(e) => setNewTaskTitle(e.target.value)}
                            placeholder="Task Titel..."
                            required
                        />
                    </div>
                    <div className="flex items-center gap-4 mb-4">
                        <label className="w-32 text-right font-medium shrink-0">Beschreibung</label>
                        <input
                            className="flex-1 border border-gray-300 rounded px-3 py-2"
                            type="text"
                            value={newTaskText}
                            onChange={(e) => setNewTaskText(e.target.value)}
                            placeholder="Task Beschreibung..."
                            required
                        />
                    </div>
                    <div className="flex justify-end gap-3">
                        {editingTask && (
                            <button type="button" className="btn secondary" onClick={handleCancelEdit}>Abbrechen</button>
                        )}
                        <button type="submit" className="btn">
                            {editingTask ? 'Aktualisieren' : 'Task hinzufügen'}
                        </button>
                        {!editingTask && (
                            <a className="btn secondary" onClick={() => window.history.back()}>Zurück</a>
                        )}
                    </div>
                </form>

                {message && <p className="msg mb-6 text-center">{message}</p>}

                <hr className="border-gray-300 mb-6" />

                <h2 className="text-xl font-bold mb-4">Tasks</h2>
                <div className="max-h-80 overflow-y-auto border border-gray-200 rounded">
                    {tasks.length > 0 ? (
                        <table className="w-full">
                            <thead className="bg-gray-100 sticky top-0">
                                <tr>
                                    <th className="text-left px-4 py-2">Titel</th>
                                    <th className="text-left px-4 py-2">Beschreibung</th>
                                    <th className="px-4 py-2"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {tasks.map((task) => (
                                    <tr key={task.id} className="border-b border-gray-200 hover:bg-gray-50">
                                        <td className="px-4 py-3 font-medium">{task.title}</td>
                                        <td className="px-4 py-3">{task.text}</td>
                                        <td className="px-4 py-3 flex gap-2 justify-end">
                                            <button className="btn" onClick={() => handleEdit(task)}>Bearbeiten</button>
                                            <button className="btn secondary" onClick={() => handleDelete(task.id)}>Löschen</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="text-center py-6">Keine Tasks vorhanden.</p>
                    )}
                </div>
            </div>
        </div>
    )
}

export default TasksPage
