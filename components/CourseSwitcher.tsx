"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown } from "lucide-react";
import { useCourse } from "../contexts/CourseContext";
import { useTranslation } from "../hooks/useTranslation";
import { roleLabel } from "../utils/courseRoleLabels";
import { cn } from "../utils/utils";
import { DEMO_COURSE_ID } from "../utils/constants";

function DemoBadge({ label }: { label: string }) {
  return <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">{label}</span>;
}

interface CourseSwitcherProps {
  className?: string;
  onSelect?: (courseId: number) => void;
}

// Dropdown zum Wechseln des aktiven Kurses.
// Liest/schreibt die Auswahl im CourseContext, sodass sie über alle Seiten geteilt und persistiert wird.
export default function CourseSwitcher({ className = "", onSelect }: CourseSwitcherProps) {
  const { t } = useTranslation();
  const { courses, selectedCourse, selectedCourseId, setSelectedCourseId } = useCourse();

  const handleSelect = (courseId: number) => {
    setSelectedCourseId(courseId);
    onSelect?.(courseId);
  };

  if (courses.length === 0) {
    return <span className={cn("text-sm text-muted-foreground", className)}>{t.courseSwitcherNoCourses}</span>;
  }

  // bei einem kurs label statt dropdown
  if (courses.length === 1) {
    const c = courses[0];
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-4 py-2 text-sm",
          className
        )}
      >
        <span className="font-medium text-gray-800">{c.title}</span>
        {c.id === DEMO_COURSE_ID ? (
          <DemoBadge label={t.courseSwitcherDemoBadge} />
        ) : (
          <span className="text-gray-400">{roleLabel(c.role, t)}</span>
        )}
      </div>
    );
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex items-center justify-between gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none",
            className
          )}
        >
          <span className="flex items-center gap-2">
            <span>{selectedCourse ? selectedCourse.title : t.courseSwitcherPlaceholder}</span>
            {selectedCourse &&
              (selectedCourse.id === DEMO_COURSE_ID ? (
                <DemoBadge label={t.courseSwitcherDemoBadge} />
              ) : (
                <span className="text-gray-400">{roleLabel(selectedCourse.role, t)}</span>
              ))}
          </span>
          <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={4}
          className="z-50 min-w-[14rem] rounded-md border border-gray-200 bg-white py-1 shadow-lg"
        >
          {courses.map((course) => (
            <DropdownMenu.Item
              key={course.id}
              onSelect={() => handleSelect(course.id)}
              className="flex cursor-pointer items-center justify-between gap-4 px-4 py-2 text-sm text-gray-700 outline-none data-[highlighted]:bg-gray-100"
            >
              <span className="flex items-center gap-2">
                <Check
                  className={cn("h-4 w-4", course.id === selectedCourseId ? "opacity-100" : "opacity-0")}
                  aria-hidden="true"
                />
                <span>{course.title}</span>
              </span>
              <span className="text-gray-400">{roleLabel(course.role, t)}</span>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
