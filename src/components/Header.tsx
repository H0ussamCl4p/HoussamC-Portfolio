"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { about, awards, display, person, projects, routes, writing } from "@/resources";
import { Crab } from "./crabs/Crab";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./Header.module.scss";

type TimeDisplayProps = {
  timeZone: string;
  locale?: string;
};

const TimeDisplay: React.FC<TimeDisplayProps> = ({ timeZone, locale = "en-GB" }) => {
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const format = new Intl.DateTimeFormat(locale, {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const updateTime = () => setCurrentTime(format.format(new Date()));

    updateTime();
    const intervalId = setInterval(updateTime, 10_000);
    return () => clearInterval(intervalId);
  }, [timeZone, locale]);

  return <>{currentTime}</>;
};

// One link per page, in reading order. Switched-off routes are left out.
const pages = [about, projects, awards, writing].filter(
  (page) => routes[page.path as keyof typeof routes],
);

export const Header = () => {
  const pathname = usePathname() ?? "";

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand} aria-label={`${person.name}, home`}>
          <Crab width={26} className={styles.logoCrab} />
          houssam<span className={styles.dot}>.</span>
        </Link>

        <nav aria-label="Main" className={styles.nav}>
          <ul className={styles.navList}>
            {pages.map((page) => (
              <li key={page.path}>
                <Link
                  href={page.path}
                  className={styles.navLink}
                  aria-current={pathname.startsWith(page.path) ? "page" : undefined}
                >
                  {page.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.meta}>
          {display.time && (
            <span className={styles.time} suppressHydrationWarning>
              CAS <TimeDisplay timeZone={person.location} />
            </span>
          )}
          {display.themeSwitcher && <ThemeToggle />}
        </div>
      </div>
    </header>
  );
};
