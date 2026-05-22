import Head from "next/head";
import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Bookmark, Trash2 } from "lucide-react";
import { useTranslation } from '../../hooks/useTranslation';

interface BookmarkEntry {
    id: number;
    exercise_id: number;
    exercise_title: string;
    sheet_id: number;
    sheet_title: string;
    total_duration: number;
    created_at: string;
}

type Column = {
    key: "exercise" | "sheet" | "time";
    label: string;
    compare: (a: BookmarkEntry, b: BookmarkEntry) => number;
};

const byTitle = (a: BookmarkEntry, b: BookmarkEntry) =>
    a.exercise_title.localeCompare(b.exercise_title, undefined, { numeric: true, sensitivity: "base" });

export default function Bookmarks() {
    const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;
    const { t } = useTranslation();
    const columns: Column[] = useMemo(() => [
        { key: "exercise", label: t.bookmarkColExercise, compare: byTitle },
        { key: "sheet", label: t.bookmarkColSheet, compare: (a, b) => a.sheet_id - b.sheet_id || byTitle(a, b) },
        { key: "time", label: t.bookmarkColTime, compare: (a, b) => Number(a.total_duration) - Number(b.total_duration) },
    ], [t]);
    const [bookmarks, setBookmarks] = useState<BookmarkEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [hasMounted, setHasMounted] = useState(false);
    const [sortKey, setSortKey] = useState<Column["key"]>("sheet");
    const [sortAsc, setSortAsc] = useState(true);

    const toggleSort = (key: Column["key"]) => {
        if (key === sortKey) {
            // in die andere richtung sortieren
            setSortAsc(!sortAsc);
        } else {
            // neue key spalte festlegen und aufsteigend sortieren festlegen
            setSortKey(key);
            setSortAsc(true);
        }
    };

    const sortedBookmarks = useMemo(() => {
        // key spalte finden
        const compare = columns.find((c) => c.key === sortKey)!.compare;
        // nach der key spalte aufsteigend sortieren
        const sorted = [...bookmarks].sort(compare);
        // reversen wenn absteigend gebraucht wird
        return sortAsc ? sorted : sorted.reverse();
    }, [bookmarks, sortKey, sortAsc, columns]);

    const sortIcon = (key: Column["key"]) => {
        // für alle nicht key spalten doppelarrow
        if (key !== sortKey) return <ArrowUpDown size={14} className="text-stone-400" />;
        const Icon = sortAsc ? ArrowUp : ArrowDown;
        return <Icon size={14} className="text-green-700" />;
    };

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
        if (seconds === 0) return t.durationZero;
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        if (h > 0 && m > 0) return `${h} ${t.hoursShort} ${m} ${t.minutesShort}`;
        if (h > 0) return `${h} ${t.hoursShort}`;
        return `${m} ${t.minutesShort}`;
    };

    if (!hasMounted) {
        return <div className="min-h-screen flex flex-col items-center justify-center p-4">{t.loading}</div>;
    }

    return (
        <div className="min-h-screen flex flex-col items-center p-4">
            <Head>
                <title>{t.bookmarksPageTitle}</title>
                <link rel="icon" href={rootURL + "/paola/favicon.ico"} />
            </Head>
            <div className="w-full max-w-5xl mx-auto">
                <div className="flex flex-col gap-6 pt-20">
                    <div className="card-content bg-white p-6 shadow-xl rounded-lg border border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center flex items-center justify-center gap-2">
                            <Bookmark size={24} />
                            {t.bookmarksTitle}
                        </h2>

                        {loading ? (
                            <p className="text-center text-gray-500">{t.loading}</p>
                        ) : bookmarks.length === 0 ? (
                            <p className="text-center text-gray-500">
                                {t.bookmarksEmpty}
                            </p>
                        ) : (
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="text-stone-400 border-b-2 border-gray-200">
                                        {columns.map((col) => (
                                            <th
                                                key={col.key}
                                                className="p-2 cursor-pointer select-none"
                                                onClick={() => toggleSort(col.key)}
                                            >
                                                <span className="inline-flex items-center gap-1">
                                                    {col.label}
                                                    {sortIcon(col.key)}
                                                </span>
                                            </th>
                                        ))}
                                        <th className="p-2"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sortedBookmarks.map((bookmark) => (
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
                                                    title={t.bookmarkRemove}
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
                                {t.labelBackOverview}
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
