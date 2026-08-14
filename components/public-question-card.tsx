"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";
import { useTranslation } from "../hooks/useTranslation";

interface PublicQuestion {
  id: number;
  text: string;
  created_at: string;
  course_title: string | null;
  vote_count: number;
}

export function PublicQuestionCard() {
  const { t } = useTranslation();
  const [question, setQuestion] = useState<PublicQuestion | null>(null);

  useEffect(() => {
    async function loadLatestPublic() {
      try {
        const res = await fetch("/paola/api/tasks/latestPublic", { credentials: "include" });
        if (!res.ok) {
          setQuestion(null);
          return;
        }
        const data = await res.json();
        setQuestion(data ?? null);
      } catch (error) {
        console.error("Fehler beim Laden der öffentlichen Frage:", error);
        setQuestion(null);
      }
    }

    loadLatestPublic();
  }, []);

  // Keine offene öffentliche Frage -> Karte ausblenden
  if (!question) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.latestPublicQuestionTitle}</CardTitle>
        <CardDescription>{t.latestPublicQuestionDesc}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <p className="text-base text-gray-900">{question.text}</p>
          <p className="text-xs text-gray-400 mt-1">
            {t.createAt}: {new Date(question.created_at).toLocaleDateString()}
            {question.course_title ? ` · ${question.course_title}` : ""}
            {question.vote_count > 0 ? ` · ${question.vote_count} ${t.taskVotesLabel}` : ""}
          </p>
        </div>
        <Link href="/tasks" className="flex-shrink-0">
          <Button variant="default" size="sm">
            {t.answerNowButton}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

export default PublicQuestionCard;
