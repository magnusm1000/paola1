"use client";
import { useEffect, useState } from "react";
import { Award, ChefHat, LucideIcon } from "lucide-react";
import { BadgeCard, BadgeProps } from "../../components/badge-card";
import { useTranslation } from "../../hooks/useTranslation";

const iconMap: { [key: string]: LucideIcon } = {
  Award,
  ChefHat,
};

export default function Badges() {
  const { t } = useTranslation();
  const [badges, setBadges] = useState<BadgeProps[]>([]);
  const [loading, setLoading] = useState(true);
  const rootURL = process.env.NEXT_PUBLIC_ROOT_URL; //process.env.NEXT_PUBLIC_ROOT_URL

  useEffect(() => {
    async function fetchBadges() {
      try {
        const res = await fetch(`/paola/api/user/badges`);
        if (res.ok) {
          const data = await res.json();
          const mappedData: BadgeProps[] = data.map((badge: any) => ({
            ...badge,
            icon: iconMap[badge.icon] || Award, // Fallback to a default icon
          }));
          setBadges(mappedData);
        } else {
          setBadges([]);
        }
      } catch (err) {
        console.error("Error loading badges:", err);
        setBadges([]);
      } finally {
        setLoading(false);
      }
    }

    fetchBadges();
  }, []);

  if (loading) {
    return <p className="p-4">{t.loadingBadges}</p>;
  }

  return (
    <div className="w-full flex-col p-4">
      <h1 className="text-3xl font-headline mb-4">{t.yourBadges}</h1>
      <div className="grid gap-4">
        {badges.length > 0 ? (
          badges.map((badge) => (
            <BadgeCard
              id={badge.id} // key
              name={badge.name}
              description={badge.description}
              icon={badge.icon}
              unlockedAt={badge.unlockedAt}
            />
          ))
        ) : (
          <p>{t.noBadgesUnlocked}</p>
        )}
      </div>
    </div>
  );
}
