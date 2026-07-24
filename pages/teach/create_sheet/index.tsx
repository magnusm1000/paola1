import { requireProfPage } from "../../../utils/teachAuth";
import { useState, useEffect, FormEvent } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import axios from "axios";
import { Course, Exercise_Sheet } from "../../../types/db";
import { useTranslation } from "../../../hooks/useTranslation";

export default function CreateSheet() {
  const { t } = useTranslation();
  const router = useRouter();
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<number>(0);
  const [initialized, setInitialized] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
  const [sheetID, setSheetID] = useState<number>(0);
  const [sheetTitle, setSheetTitle] = useState<string>("");
  const [validFrom, setValidFrom] = useState<string>("");
  const [validUntil, setValidUntil] = useState<string>("");
  const [sheets, setSheets] = useState<Exercise_Sheet[]>([]);
  const [editingSheet, setEditingSheet] = useState<Exercise_Sheet | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);

  const fetchCourses = async () => {
    try {
      const response = await fetch(rootURL + `/paola/api/course/byOwner`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setCourses(data.courses || []);
    } catch (err) {
      console.error("Error loading courses: ", err);
    }
  };

  const fetchSheets = async (courseId: number) => {
    if (courseId === 0) {
      setSheets([]);
      return;
    }
    try {
      const response = await fetch(rootURL + `/paola/api/sheet/byCourse?course_id=${courseId}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setSheets(data.sheets || []);
    } catch (err) {
      console.error("Error loading sheets: ", err);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // Handle course_id from URL query parameter
  useEffect(() => {
    if (router.isReady && courses.length > 0 && !initialized) {
      const { course_id } = router.query;
      if (course_id && typeof course_id === "string") {
        const courseIdNum = parseInt(course_id, 10);
        if (courses.some((c) => c.id === courseIdNum)) {
          setSelectedCourse(courseIdNum);
        }
      }
      setInitialized(true);
    }
  }, [router.isReady, router.query, courses, initialized]);

  useEffect(() => {
    fetchSheets(selectedCourse);
  }, [selectedCourse]);

  const readFileAsBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(",")[1]); // die base64 daten hier an stelle 2, ist im format data:application/pdf;base64:..
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    let pdf_base64: string | undefined;
    let pdf_filename: string | undefined;
    if (pdfFile) {
      pdf_base64 = await readFileAsBase64(pdfFile);
      pdf_filename = pdfFile.name;
    }

    if (editingSheet) {
      // update existierendes sheet
      const data = {
        sheet_id: editingSheet.id,
        title: sheetTitle,
        valid_from: validFrom || null,
        valid_until: validUntil || null,
        ...(pdf_base64 && { pdf_base64, pdf_filename }),
      };
      try {
        const response = await axios.put(rootURL + "/paola/api/sheet/updateSheet", data);
        setMessage(`Sheet updated successfully: ${response.data.message}`);
        setEditingSheet(null);
        setSheetTitle("");
        setValidFrom("");
        setValidUntil("");
        setPdfFile(null);
        fetchSheets(selectedCourse);
      } catch (error) {
        if (error instanceof Error) {
          setMessage(`Error ${error.name}: ${error.message}`);
        } else {
          console.error("Unexpected error", error);
          setMessage(`Unexpected Error: ${error}`);
        }
      }
    } else {
      // neues sheet wenn es nicht existiert
      const data = {
        course_id: selectedCourse,
        sheet_title: sheetTitle,
        valid_from: validFrom || null,
        valid_until: validUntil || null,
        ...(pdf_base64 && { pdf_base64, pdf_filename }),
      };
      try {
        const response = await axios.post(rootURL + "/paola/api/sheet/create", data);
        setMessage(`Sheet created successfully with ID: ${response.data.sheet_id}`);
        setSheetTitle("");
        setValidFrom("");
        setValidUntil("");
        setPdfFile(null);
        fetchSheets(selectedCourse);
      } catch (error) {
        if (error instanceof Error) {
          setMessage(`Error ${error.name}: ${error.message}`);
        } else {
          console.error("Unexpected error", error);
          setMessage(`Unexpected Error: ${error}`);
        }
      }
    }
  };

  const handleEdit = (sheet: Exercise_Sheet) => {
    setEditingSheet(sheet);
    setSheetTitle(sheet.title);
    setValidFrom(sheet.valid_from || "");
    setValidUntil(sheet.valid_until || "");
    setMessage("");
  };

  const handleCancelEdit = () => {
    setEditingSheet(null);
    setSheetTitle("");
    setValidFrom("");
    setValidUntil("");
    setPdfFile(null);
    setMessage("");
  };

  // Datum direkt in der Liste ändern, ohne den Bearbeiten-Umweg über das Formular
  const handleDateChange = async (sheet: Exercise_Sheet, field: "valid_from" | "valid_until", value: string) => {
    setSheets((prev) => prev.map((s) => (s.id === sheet.id ? { ...s, [field]: value || null } : s)));
    try {
      await axios.put(rootURL + "/paola/api/sheet/updateSheet", {
        sheet_id: sheet.id,
        [field]: value || null,
      });
      setMessage("");
    } catch (error) {
      setMessage(`Error: ${error}`);
      fetchSheets(selectedCourse);
    }
  };

  const handleDelete = async (sheet: Exercise_Sheet) => {
    if (!confirm(`${t.confirmDeleteSheet} "${sheet.title}"`)) return;

    try {
      const response = await axios.post(rootURL + "/paola/api/sheet/deleteSheet", {
        sheet_id: sheet.id,
      });
      setMessage(response.data.message);
      fetchSheets(selectedCourse);
    } catch (error) {
      if (error instanceof Error) {
        setMessage(`Error ${error.name}: ${error.message}`);
      } else {
        console.error("Unexpected error", error);
        setMessage(`Unexpected Error: ${error}`);
      }
    }
  };

  const getCourseName = (courseId: number) => {
    const course = courses.find((c) => c.id === courseId);
    return course ? course.title : "";
  };

  return (
    <div className="container">
      <Head>
        <title>seas</title>
        <link rel="icon" href={rootURL + "/paola/favicon.ico"} />
      </Head>

      <div className="w-full max-w-2xl">
        <h1 className="text-3xl font-bold text-center mb-6">{editingSheet ? t.editSheetTitle : t.createSheetTitle}</h1>

        <form className="mb-8" onSubmit={(e) => handleSubmit(e)}>
          <div className="flex items-center gap-4 mb-4">
            <label className="w-32 text-right font-medium shrink-0">{t.course}</label>
            <select
              className="flex-1 border border-gray-300 rounded px-3 py-2"
              value={selectedCourse}
              onChange={(e) => {
                setSelectedCourse(Number(e.target.value));
                setEditingSheet(null);
                setSheetTitle("");
                setValidFrom("");
                setValidUntil("");
              }}
              disabled={editingSheet !== null}
              required
            >
              <option value={0}>{t.selectCourse}</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-4 mb-4">
            <label className="w-32 text-right font-medium shrink-0">{t.sheetTitle}</label>
            <input
              className="flex-1 border border-gray-300 rounded px-3 py-2"
              type="text"
              value={sheetTitle}
              onChange={(e) => setSheetTitle(e.target.value)}
              placeholder={t.enterSheetTitle}
              disabled={selectedCourse === 0}
              required
            />
          </div>
          <div className="flex items-center gap-4 mb-4">
            <label className="w-32 text-right font-medium shrink-0">{t.validFrom}</label>
            <input
              className="flex-1 border border-gray-300 rounded px-3 py-2"
              type="date"
              value={validFrom}
              onChange={(e) => setValidFrom(e.target.value)}
              disabled={selectedCourse === 0}
            />
          </div>
          <div className="flex items-center gap-4 mb-4">
            <label className="w-32 text-right font-medium shrink-0">{t.validUntil}</label>
            <input
              className="flex-1 border border-gray-300 rounded px-3 py-2"
              type="date"
              value={validUntil}
              onChange={(e) => setValidUntil(e.target.value)}
              disabled={selectedCourse === 0}
            />
          </div>
          <div className="flex items-center gap-4 mb-4">
            <label className="w-32 text-right font-medium shrink-0">{t.worksheetPdf}</label>
            <input
              className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm"
              type="file"
              accept=".pdf"
              disabled={selectedCourse === 0}
              onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
            />
          </div>
          <div className="flex justify-end gap-3">
            {editingSheet && (
              <button type="button" className="btn secondary" onClick={handleCancelEdit}>
                {t.cancel}
              </button>
            )}
            <button type="submit" className="btn" disabled={selectedCourse === 0}>
              {editingSheet ? t.updateSheet : t.createSheet}
            </button>
            {!editingSheet && (
              <a className="btn secondary" onClick={() => window.history.back()}>
                {t.back}
              </a>
            )}
          </div>
        </form>

        {message && <p className="msg mb-6 text-center">{message}</p>}

        {selectedCourse > 0 && (
          <>
            <hr className="border-gray-300 mb-6" />

            <h2 className="text-xl font-bold mb-4">
              {t.sheetsIn} "{getCourseName(selectedCourse)}"
            </h2>
            <div className="max-h-80 overflow-y-auto border border-gray-200 rounded">
              {sheets.length > 0 ? (
                <table className="w-full">
                  <thead className="bg-gray-100 sticky top-0">
                    <tr>
                      <th className="text-left px-4 py-2">{t.id}</th>
                      <th className="text-left px-4 py-2">{t.title}</th>
                      <th className="px-4 py-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {sheets.map((sheet) => (
                      <tr key={sheet.id} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm">{sheet.id}</td>
                        <td className="px-4 py-3 font-medium">
                          {sheet.title}
                          {/* Datum direkt hier änderbar */}
                          <span className="mt-1 flex items-center gap-2 text-xs font-normal text-gray-500">
                            <input
                              type="date"
                              className="rounded border border-gray-200 px-1 py-0.5"
                              value={sheet.valid_from || ""}
                              title={t.validFrom}
                              onChange={(e) => handleDateChange(sheet, "valid_from", e.target.value)}
                            />
                            –
                            <input
                              type="date"
                              className="rounded border border-gray-200 px-1 py-0.5"
                              value={sheet.valid_until || ""}
                              title={t.validUntil}
                              onChange={(e) => handleDateChange(sheet, "valid_until", e.target.value)}
                            />
                          </span>
                        </td>
                        <td className="px-4 py-3 flex gap-2 justify-end">
                          <button className="btn" onClick={() => router.push(`/teach/exercises/${sheet.id}`)}>
                            {t.teachExercisesHeading}
                          </button>
                          {sheet.pdf_path && (
                            <a className="btn secondary" href={rootURL + "/paola" + sheet.pdf_path} download>
                              {t.download}
                            </a>
                          )}
                          <button className="btn" onClick={() => handleEdit(sheet)}>
                            {t.edit}
                          </button>
                          <button className="btn secondary" onClick={() => handleDelete(sheet)}>
                            {t.delete}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-center py-6">{t.noSheetsYet}</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// Nur Lehrende (Rolle 'prof') haben Zugriff auf die Teach-Seiten
export const getServerSideProps = requireProfPage;
