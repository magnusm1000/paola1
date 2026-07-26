import { requireProfPage } from "../../../utils/teachAuth";
import { FormEvent, useEffect, useState } from "react";
import axios from "axios";
import Head from "next/head";
import { useRouter } from "next/router";
import { NextPage } from "next";
import { Exercise, Exercise_Sheet } from "../../../types/db";
import { useTranslation } from "../../../hooks/useTranslation";
import { normalizeSheetDate } from "../../../utils/sheetSchedule";

const ExercisesPage: NextPage = () => {
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;
  const router = useRouter();
  const { t } = useTranslation();
  const sheet_id = router.query.sheet_id as string;

  const [sheet, setSheet] = useState<Exercise_Sheet | null>(null);
  const [validFrom, setValidFrom] = useState<string>("");
  const [validUntil, setValidUntil] = useState<string>("");
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [solution, setSolution] = useState<string>("");
  const [message, setMessage] = useState<string>("");

  const fetchSheet = async () => {
    if (!sheet_id) return;
    try {
      const response = await axios.get(rootURL + `/paola/api/sheet/${sheet_id}`);
      const loaded: Exercise_Sheet | false = response.data.sheet;
      if (loaded) {
        setSheet(loaded);
        setValidFrom(normalizeSheetDate(loaded.valid_from) ?? "");
        setValidUntil(normalizeSheetDate(loaded.valid_until) ?? "");
      }
    } catch (err) {
      setMessage(t.loadExercisesError);
    }
  };

  const fetchExercises = async () => {
    if (!sheet_id) return;
    try {
      const response = await axios.get(rootURL + `/paola/api/exercise/bySheet?sheet_id=${sheet_id}`);
      setExercises(response.data);
    } catch (err) {
      setMessage(t.loadExercisesError);
    }
  };

  useEffect(() => {
    fetchSheet();
    fetchExercises();
  }, [sheet_id]);

  // Zeitraum (valid_from / valid_until) des Blattes speichern
  const handleDateChange = async (field: "valid_from" | "valid_until", value: string) => {
    if (field === "valid_from") setValidFrom(value);
    else setValidUntil(value);
    try {
      await axios.put(rootURL + "/paola/api/sheet/updateSheet", {
        sheet_id: Number(sheet_id),
        [field]: value || null,
      });
      setMessage(t.scheduleSaved);
    } catch (err) {
      setMessage(t.saveExerciseError);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      if (editingExercise) {
        await axios.patch(rootURL + `/paola/api/exercise/bySheet?sheet_id=${sheet_id}`, {
          id: editingExercise.id,
          title,
          description,
          solution,
        });
        setEditingExercise(null);
      } else {
        await axios.post(rootURL + `/paola/api/exercise/bySheet?sheet_id=${sheet_id}`, {
          title,
          description,
          solution,
        });
      }
      setTitle("");
      setDescription("");
      setSolution("");
      fetchExercises();
    } catch (err) {
      setMessage(t.saveExerciseError);
    }
  };

  const handleEdit = (exercise: Exercise) => {
    setEditingExercise(exercise);
    setTitle(exercise.title);
    setDescription(exercise.description);
    setSolution(exercise.solution);
    setMessage("");
  };

  const handleCancelEdit = () => {
    setEditingExercise(null);
    setTitle("");
    setDescription("");
    setSolution("");
    setMessage("");
  };

  // Reihenfolge der Aufgaben auf dem Blatt ändern
  const moveExercise = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= exercises.length) return;
    const reordered = [...exercises];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setExercises(reordered);
    try {
      await axios.put(rootURL + `/paola/api/exercise/bySheet?sheet_id=${sheet_id}`, {
        order: reordered.map((e) => e.id),
      });
    } catch (err) {
      setMessage(t.saveExerciseError);
      fetchExercises();
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await axios.delete(rootURL + `/paola/api/exercise/bySheet?sheet_id=${sheet_id}`, { data: { id } });
      fetchExercises();
    } catch (err) {
      setMessage(t.deleteExerciseError);
    }
  };

  return (
    <div className="container">
      <Head>
        <title>seas</title>
        <link rel="icon" href={rootURL + "/paola/favicon.ico"} />
      </Head>

      <div className="w-full max-w-2xl">
        <h1 className="text-3xl font-bold text-center mb-6">
          {editingExercise
            ? `${editingExercise.title} ${t.editExerciseSuffix}`
            : sheet
              ? sheet.title
              : `${t.exercisesForSheet} ${sheet_id}`}
        </h1>

        {/* Zeitraum des Blattes direkt hier bearbeiten */}
        <div className="mb-8 border border-gray-200 rounded p-4">
          <h2 className="text-xl font-bold mb-4">{t.sheetScheduleHeading}</h2>
          <div className="flex items-center gap-4 mb-4">
            <label className="w-32 text-right font-medium shrink-0">{t.validFrom}</label>
            <input
              className="flex-1 border border-gray-300 rounded px-3 py-2"
              type="date"
              value={validFrom}
              onChange={(e) => handleDateChange("valid_from", e.target.value)}
            />
          </div>
          <div className="flex items-center gap-4">
            <label className="w-32 text-right font-medium shrink-0">{t.validUntil}</label>
            <input
              className="flex-1 border border-gray-300 rounded px-3 py-2"
              type="date"
              value={validUntil}
              onChange={(e) => handleDateChange("valid_until", e.target.value)}
            />
          </div>
        </div>

        <hr className="border-gray-300 mb-6" />

        <h2 className="text-xl font-bold mb-4">{t.teachAddExercise}</h2>
        <form className="mb-8" onSubmit={handleSubmit}>
          <div className="flex items-center gap-4 mb-4">
            <label className="w-32 text-right font-medium shrink-0">{t.teachColTitle}</label>
            <input
              className="flex-1 border border-gray-300 rounded px-3 py-2"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.exerciseTitlePlaceholder}
              required
            />
          </div>
          <div className="flex items-center gap-4 mb-4">
            <label className="w-32 text-right font-medium shrink-0">{t.teachColDescription}</label>
            <input
              className="flex-1 border border-gray-300 rounded px-3 py-2"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.exerciseDescriptionPlaceholder}
              required
            />
          </div>
          <div className="flex items-center gap-4 mb-4">
            <label className="w-32 text-right font-medium shrink-0">{t.teachColSolution}</label>
            <input
              className="flex-1 border border-gray-300 rounded px-3 py-2"
              type="text"
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              placeholder={t.exerciseSolutionPlaceholder}
              required
            />
          </div>
          <div className="flex justify-end gap-3">
            {editingExercise && (
              <button type="button" className="btn secondary" onClick={handleCancelEdit}>
                {t.cancelShort}
              </button>
            )}
            <button type="submit" className="btn">
              {editingExercise ? t.update : t.addExerciseButton}
            </button>
            {!editingExercise && (
              <a className="btn secondary" onClick={() => window.history.back()}>
                {t.back}
              </a>
            )}
          </div>
        </form>

        {message && <p className="msg mb-6 text-center">{message}</p>}

        <hr className="border-gray-300 mb-6" />

        <h2 className="text-xl font-bold mb-4">{t.teachExercisesHeading}</h2>
        <div className="max-h-80 overflow-y-auto border border-gray-200 rounded">
          {exercises.length > 0 ? (
            <table className="w-full">
              <thead className="bg-gray-100 sticky top-0">
                <tr>
                  <th className="text-left px-4 py-2">{t.teachColTitle}</th>
                  <th className="text-left px-4 py-2">{t.teachColDescription}</th>
                  <th className="text-left px-4 py-2">{t.teachColSolution}</th>
                  <th className="px-4 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {exercises.map((exercise, index) => (
                  <tr key={exercise.id} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{exercise.title}</td>
                    <td className="px-4 py-3">{exercise.description}</td>
                    <td className="px-4 py-3">{exercise.solution}</td>
                    <td className="px-4 py-3 flex gap-2 justify-end">
                      <button
                        className="btn secondary"
                        disabled={index === 0}
                        title={t.teachMoveUp}
                        onClick={() => moveExercise(index, -1)}
                      >
                        ↑
                      </button>
                      <button
                        className="btn secondary"
                        disabled={index === exercises.length - 1}
                        title={t.teachMoveDown}
                        onClick={() => moveExercise(index, 1)}
                      >
                        ↓
                      </button>
                      <button className="btn" onClick={() => handleEdit(exercise)}>
                        {t.edit}
                      </button>
                      <button className="btn secondary" onClick={() => handleDelete(exercise.id)}>
                        {t.delete}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-center py-6">{t.noExercisesAvailable}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExercisesPage;

// Nur Lehrende (Rolle 'prof') haben Zugriff auf die Teach-Seiten
export const getServerSideProps = requireProfPage;
