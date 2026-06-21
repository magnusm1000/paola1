import Head from "next/head";
import { useEffect, useMemo, useState } from "react";
import { Target } from "lucide-react";
import { useTranslation } from "../../hooks/useTranslation";

interface MilestoneEntry {
  id: number;
  title: string;
  description: string;
  position: number;
  completed_at: string | null;
  created_at: string;
}

export default function MilestonesOverview() {
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL;
  const { t } = useTranslation();
  const [milestones, setMilestones] = useState<MilestoneEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const fetchMilestones = async () => {
    try {
      const response = await fetch(`${rootURL}/paola/api/milestones`);
      if (!response.ok) throw new Error("Failed to fetch milestones");
      const data = await response.json();
      setMilestones(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error loading milestones:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasMounted) fetchMilestones();
  }, [hasMounted]);

  const toggleDone = async (id: number, done: boolean) => {
    // optimistisch umschalten
    setMilestones((prev) =>
      prev.map((m) => (m.id === id ? { ...m, completed_at: done ? new Date().toISOString() : null } : m))
    );
    try {
      const response = await fetch(`${rootURL}/paola/api/milestones`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, done }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    } catch (err) {
      console.error("Error toggling milestone:", err);
      // bei Fehler zurückrollen
      setMilestones((prev) =>
        prev.map((m) => (m.id === id ? { ...m, completed_at: done ? null : m.completed_at } : m))
      );
    }
  };

  // offene Meilensteine zuerst (in ihrer Reihenfolge), erledigte darunter
  const sortedMilestones = useMemo(() => {
    return [...milestones].sort((a, b) => {
      const aDone = a.completed_at ? 1 : 0;
      const bDone = b.completed_at ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      return a.position - b.position || a.id - b.id;
    });
  }, [milestones]);

  const doneCount = useMemo(() => milestones.filter((m) => m.completed_at).length, [milestones]);
  const total = milestones.length;
  const progressPct = total > 0 ? (doneCount / total) * 100 : 0;
  const progressLabel = t.milestonesProgress
    .replace(/\{done\}/g, String(doneCount))
    .replace(/\{total\}/g, String(total));

  if (!hasMounted) {
    return <div className="min-h-screen flex flex-col items-center justify-center p-4">{t.loading}</div>;
  }

  return (
    <div className="min-h-screen flex flex-col items-center p-4">
      <Head>
        <title>{t.milestonesOverviewPageTitle}</title>
        <link rel="icon" href={rootURL + "/paola/favicon.ico"} />
      </Head>
      <div className="w-full max-w-5xl mx-auto">
        <div className="flex flex-col gap-6 pt-20">
          <div className="card-content bg-white p-6 shadow-xl rounded-lg border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center flex items-center justify-center gap-2">
              <Target size={24} />
              {t.milestonesOverviewTitle}
            </h2>

            {loading ? (
              <p className="text-center text-gray-500">{t.loading}</p>
            ) : milestones.length === 0 ? (
              <p className="text-center text-gray-500">{t.milestonesEmpty}</p>
            ) : (
              <>
                {/* Fortschrittsanzeige */}
                <div className="mb-6">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full bg-green-600 transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-center text-sm text-gray-500">{progressLabel}</p>
                </div>

                <ul className="flex flex-col gap-1">
                  {sortedMilestones.map((m) => {
                    const isDone = !!m.completed_at;
                    return (
                      <li key={m.id}>
                        <label
                          className="flex cursor-pointer items-start gap-3 rounded-md p-2 hover:bg-gray-50"
                          title={isDone ? t.milestoneUncheck : t.milestoneCheck}
                        >
                          <input
                            type="checkbox"
                            checked={isDone}
                            onChange={(e) => toggleDone(m.id, e.target.checked)}
                            className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-green-600"
                          />
                          <span className="flex-1">
                            <span className="flex items-center gap-2">
                              <span
                                className={
                                  isDone
                                    ? "font-medium text-gray-400 line-through"
                                    : "font-medium text-gray-800"
                                }
                              >
                                {m.title?.trim() || t.milestoneUntitled}
                              </span>
                              {isDone && (
                                <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                                  {t.milestonesDoneTag}
                                </span>
                              )}
                            </span>
                            {m.description?.trim() && (
                              <span
                                className={
                                  isDone ? "mt-0.5 block text-sm text-gray-300" : "mt-0.5 block text-sm text-gray-600"
                                }
                              >
                                {m.description}
                              </span>
                            )}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            <div className="mt-6 text-center">
              <a className="text-green-700 hover:font-semibold cursor-pointer" href={rootURL + "/paola/self_assessment"}>
                {t.labelBackOverview}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
