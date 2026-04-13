import Head from "next/head";
import { useEffect, useState } from "react";
import { Bookmark, Trash2 } from "lucide-react";

interface BookmarkEntry {
    id: number;
    exercise_id: number;
    exercise_title: string;
    sheet_id: number;
    sheet_title: string;
    total_duration: number;
    created_at: string;
}

export default function Bookmarks() {
    const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;
    const [bookmarks, setBookmarks] = useState<BookmarkEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [hasMounted, setHasMounted] = useState(false);

    useEffect(() => {
        setHasMounted(true);
    }, []);

    const fetchBookmarks = async () => {
        try {
            const response = await fetch(`${rootURL}/paola/api/bookmark/byUser`);
            if (!response.ok) throw new Error("Failed to fetch bookmarks");
            const data = await response.json();
            setBookmarks(data.bookmarks);
        } catch (err) {
            console.error("Error loading bookmarks:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (hasMounted) fetchBookmarks();
    }, [hasMounted]);

    const removeBookmark = async (exerciseId: number) => {
        try {
            const response = await fetch(`${rootURL}/paola/api/bookmark/toggle`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ exercise_id: exerciseId }),
            });
            if (!response.ok) return;
            setBookmarks((prev) => prev.filter((b) => b.exercise_id !== exerciseId));
        } catch (err) {
            console.error("Error removing bookmark:", err);
        }
    };

    const formatDuration = (seconds: number): string => {
        if (seconds === 0) return "0 Min.";
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        if (h > 0 && m > 0) return `${h} Std. ${m} Min.`;
        if (h > 0) return `${h} Std.`;
        return `${m} Min.`;
    };

    if (!hasMounted) {
        return <div className="min-h-screen flex flex-col items-center justify-center p-4">Laden...</div>;
    }

    return (
        <div className="min-h-screen flex flex-col items-center p-4">
            <Head>
                <title>Lesezeichen - Paola</title>
                <link rel="icon" href={rootURL + "/paola/favicon.ico"} />
            </Head>
            <div className="w-full max-w-5xl mx-auto">
                <div className="flex flex-col gap-6 pt-20">
                    <div className="card-content bg-white p-6 shadow-xl rounded-lg border border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center flex items-center justify-center gap-2">
                            <Bookmark size={24} />
                            Lesezeichen
                        </h2>

                        {loading ? (
                            <p className="text-center text-gray-500">Laden...</p>
                        ) : bookmarks.length === 0 ? (
                            <p className="text-center text-gray-500">
                                Noch keine Lesezeichen gesetzt. Klicke auf das Lesezeichen-Symbol neben einer Aufgabe in der Aufgaben Übersicht.
                            </p>
                        ) : (
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="text-stone-400 border-b-2 border-gray-200">
                                        <th className="p-2">Aufgabe</th>
                                        <th className="p-2">Blatt</th>
                                        <th className="p-2">Zeit</th>
                                        <th className="p-2"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bookmarks.map((bookmark) => (
                                        <tr
                                            key={bookmark.id}
                                            className="border-t border-gray-200 hover:bg-gray-50"
                                        >
                                            <td className="p-2 font-medium">{bookmark.exercise_title}</td>
                                            <td className="p-2 text-gray-600">{bookmark.sheet_title}</td>
                                            <td className="p-2">{formatDuration(Number(bookmark.total_duration))}</td>
                                            <td className="p-2">
                                                <Trash2
                                                    size={18}
                                                    className="cursor-pointer text-red-400 hover:text-red-600"
                                                    onClick={() => removeBookmark(bookmark.exercise_id)}
                                                    title="Lesezeichen entfernen"
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}

                        <div className="mt-6 text-center">
                            <a
                                className="text-green-700 hover:font-semibold cursor-pointer"
                                href={rootURL + "/paola/self_assessment"}
                            >
                                Zurück zur Übersicht
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
