// Every word and number on the site comes from this file.
// Rules (see CONTENT.md): no em dashes, no invented facts, every metric has a
// source and a date. A fact that isn't known is left out.

import klybite from "../previews/klybite.webp";
import klyvi from "../previews/klyvi.webp";
import sbcSouthYouth from "../previews/sbc-south-youth.webp";
import setAflame from "../previews/set-aflame.webp";
import uhealth from "../previews/uhealth.webp";

export type Source = { source: string; date: string };

/** How a number counts up or down when it scrolls into view. */
export type Count = {
  from: number;
  to: number;
  /** Appended as is, so include the space: " ms", "%". */
  unit?: string;
  prefix?: string;
  decimals?: number;
};

export type Metric = Source & {
  label: string;
  /** Printed before the number, as in "Sized for 2,500 sites". */
  pre?: string;
  before?: string;
  after: string;
  /** What a screen reader hears instead of the animated number. */
  spoken: string;
  count?: Count;
};

export type Picture = { src: string; origin: string; width: number; height: number };

export type Project = {
  name: string;
  /** Months, for the line under the name and the order. */
  dates: string;
  status: "live" | "wip" | "done";
  line: string;
  /** How it is built, in one or two sentences. Only /projects shows it. */
  detail?: string;
  stack: string;
  href?: string;
  repo?: string;
  metrics: Metric[];
  /** The picture that follows the cursor over the name. Decoration, so no alt. */
  preview?: Picture;
  /** Its own logo, drawn after the name (ProjectMark.astro). */
  mark?: "klyvi" | "set-aflame" | "klybite" | "sbc-south-youth";
  /** Older or smaller work: left off home, one short entry each on /projects. */
  earlier?: boolean;
  /** Who it was for, in a word or two. */
  where?: string;
};

/**
 * One resume line. `text` marks the words to set bold with **double stars**,
 * as the resume does, so a recruiter skimming the bold reads the whole job.
 */
export type WorkItem = {
  text: string;
  metrics: Metric[];
};

const resume = (date: string): Source => ({ source: "Resume", date });

export const person = {
  name: "Jacob Klymenko",
  role: "Full stack software engineer",
  line: "Full stack software engineer.",
  location: "Greater Seattle area",
  /** Both ends, with a lean to the backend. Every term is on the resume. */
  focus:
    "I work on both ends: Flutter and React up front, Python, Go and PostgreSQL behind, running on Azure and Docker. The backend is my favorite part.",
  email: "klymenkojacob@gmail.com",
  /** The Dockerfile sends the old address, /jacob_klymenko_resume.pdf, here. */
  resume: "/resume.pdf",
  /** Search results and link previews. */
  description:
    "Full stack software engineer in the Greater Seattle area, working in Flutter, React, Python, Go, PostgreSQL and Azure. Experience, projects and resume.",
};

/**
 * Icons in the hero, with their words in the top bar and in Contact. `newTab`:
 * anything that isn't a page of this site opens beside it.
 */
export const links = [
  { name: "Resume", href: person.resume, icon: "resume", newTab: true },
  { name: "Email", href: `mailto:${person.email}`, icon: "email", newTab: false },
  { name: "LinkedIn", href: "https://linkedin.com/in/jacob-kly", icon: "linkedin", newTab: true },
  { name: "GitHub", href: "https://github.com/jacobkly", icon: "github", newTab: true },
] as const;

export const now = {
  org: "Junt Industries",
  orgHref: "https://www.juntindustries.com/",
  product: "OnSight",
  productHref: "https://www.onsightrealestate.com/",
  role: "Full Stack Software Engineer",
  dates: "Sep 2025 to now",
  where: "Remote",
  /** The line above the four systems in work.items. */
  building: "Building OnSight, a real estate platform for agents.",
};

// The resume's bullets, cut to one plain sentence each and in the resume's
// order. The resume has the details.
export const work: {
  items: WorkItem[];
  intern: { role: string; dates: string; where: string; points: string[] };
} = {
  items: [
    {
      text: "Built a **multi-tenant hosting platform** on Azure that runs each agent's website in its own Nginx container, with custom domains and automatic TLS.",
      metrics: [
        {
          pre: "Sized for",
          label: "sites on 250 VMs",
          after: "2,500",
          spoken: "Sized for 2,500 sites on 250 virtual machines.",
          count: { from: 0, to: 2500 },
          ...resume("Nov 2026"),
        },
        {
          label: "from click to production",
          after: "~34 s",
          spoken: "About 34 seconds from click to production.",
          ...resume("Nov 2026"),
        },
      ],
    },
    {
      text: "Built a **marketing automation engine**: a drag-and-drop campaign builder in Flutter, with branches, A/B splits and multi-day waits run on Azure Service Bus.",
      metrics: [],
    },
    {
      text: "Built the **CRM** in Flutter for web and mobile from one codebase, and the brokerage **back office** behind it: commissions, a double-entry ledger and e-sign.",
      metrics: [],
    },
    {
      text: "Built the **distributed job service** every product on the platform runs on, using Azure Service Bus for VM provisioning, site deploys, email and campaign steps.",
      metrics: [],
    },
  ],
  intern: {
    role: "Software Engineer Intern",
    dates: "Jun to Sep 2025",
    where: "Phoenix, AZ",
    points: [
      "Designed the original **Azure architecture** (App Service, Functions, Service Bus, Application Gateway, VNet) that the OnSight platform grew from.",
      "Built the platform's first product, a **Zillow-style home app**, with FastAPI and PostgreSQL behind a Flutter client.",
    ],
  },
};

/**
 * Newest first by start date, with Klyvi on top as the main product. Start
 * dates are each repo's first commit, or the resume's where it has one.
 * Klybite's line says "Washington counties", not which ones, because more are being added.
 */
export const projects: Project[] = [
  {
    name: "Klyvi",
    mark: "klyvi",
    where: "Own product",
    dates: "Jul 2025 to now",
    status: "live",
    line: "Tells you what to watch tonight and why it picked it, and tracks what you've watched, down to the season.",
    detail:
      "A Go API and a Next.js client around a tiered recommender with MMR diversity reranking. Watch history comes in from Letterboxd, Trakt or a CSV file.",
    stack: "Go, Next.js, React, TypeScript, PostgreSQL, Supabase, Docker, Cloudflare Tunnel",
    href: "https://klyvi.net",
    preview: {
      src: klyvi.src,
      origin: "Screenshot of klyvi.net, taken 2026-12-29. The film belongs to its studio.",
      width: 960,
      height: 600,
    },
    metrics: [
      {
        label: "search",
        before: "2.2 s",
        after: "52 ms",
        spoken: "Search went from 2.2 seconds to 52 milliseconds.",
        count: { from: 2200, to: 52, unit: " ms" },
        ...resume("Nov 2026"),
      },
      {
        label: "feed rerank",
        before: "14.4 s",
        after: "28 ms",
        spoken: "Feed reranking went from 14.4 seconds to 28 milliseconds.",
        count: { from: 14400, to: 28, unit: " ms" },
        ...resume("Nov 2026"),
      },
      {
        label: "Find page requests",
        before: "31",
        after: "1",
        spoken: "The Find page went from 31 API requests to 1.",
        count: { from: 31, to: 1 },
        ...resume("Nov 2026"),
      },
      {
        label: "recall@10 over genre-only",
        after: "+75%",
        spoken: "Recall at 10 is 75 percent higher than genre-only recommendations.",
        count: { from: 0, to: 75, unit: "%", prefix: "+" },
        ...resume("Nov 2026"),
      },
    ],
  },
  {
    name: "Set Aflame Ministries",
    mark: "set-aflame",
    where: "Ministry",
    dates: "Dec 2026",
    status: "wip",
    line: "A website designed to connect people to a Christian ministry that plants churches overseas. It tells its story through block print art, starting in the dark and getting warmer as you scroll.",
    detail:
      "Every illustration is an original block print, drawn by a custom Python program.",
    stack: "Astro, TypeScript, GSAP, Python",
    href: "https://setaflame.jacobkly.com",
    preview: {
      src: setAflame.src,
      origin: "Screenshot of setaflame.jacobkly.com, taken 2026-12-29. A block print, no photo.",
      width: 960,
      height: 600,
    },
    metrics: [],
  },
  {
    name: "Klybite",
    mark: "klybite",
    where: "Own product",
    dates: "Nov 2026 to now",
    status: "live",
    line: "Restaurant health inspections on a map, easy to read and free for everyone, starting with Washington counties.",
    // 99.1% of 10,453: klybite's documentation/methodology.md, Nov 2026 data.
    detail:
      "A daily Python pipeline turns public inspection records into one open A to D rating, shown next to the health department's own result. Its data reproduces King County's own ratings for 99.1% of 10,453 places.",
    stack: "Python, FastAPI, PostgreSQL, PostGIS, Docker",
    href: "https://klybite.com",
    repo: "https://github.com/jacobkly/klybite",
    preview: {
      src: klybite.src,
      origin: "Screenshot of klybite.com/map, a search with one place open, taken 2026-12-31.",
      width: 960,
      height: 600,
    },
    metrics: [],
  },
  {
    name: "SBC South Youth",
    mark: "sbc-south-youth",
    where: "My church",
    dates: "Sep 2026 to now",
    status: "live",
    line: "The finance platform and leader portal my church's youth ministry runs on every day. Reimbursements go from receipt photo to approval to report, and leaders manage events, photos and attendance.",
    // 1,473 tests planned in the repo's supabase/tests, counted 2026-12-29.
    detail:
      "Every permission is enforced inside Postgres across 6 roles, with separation of duties on approvals and an append-only audit trail, covered by more than 1,400 pgTAP tests in CI.",
    stack: "Next.js, React, TypeScript, Tailwind CSS, Supabase, PostgreSQL",
    repo: "https://github.com/jacobkly/sbc-south-youth",
    preview: {
      src: sbcSouthYouth.src,
      origin: "Screenshot of the finance app in dark on sample data, taken 2026-12-31. The picture says so.",
      width: 960,
      height: 600,
    },
    metrics: [],
  },
  {
    name: "UHealth",
    where: "UHackathon",
    dates: "May 2025",
    status: "done",
    line: "A CNN that screens chest X-rays for pneumonia, with a web app where clinicians upload a scan and get a prediction. 2nd of 17 teams at UHackathon.",
    stack: "Python, TensorFlow, Streamlit, SQLite",
    repo: "https://github.com/NickJordan-BE/UHealth",
    preview: {
      src: uhealth.src,
      origin: "Chest X-ray from the previous site's project card, cropped to fill the frame and toned like film.",
      width: 960,
      height: 600,
    },
    metrics: [
      {
        label: "accuracy on 5,000+ X-rays",
        after: "92%",
        spoken: "92 percent accuracy on more than 5,000 chest X-rays.",
        count: { from: 0, to: 92, unit: "%" },
        source: "Resume and the previous site",
        date: "May 2025",
      },
    ],
  },
  // Earlier work. Dates and stacks are from LinkedIn and the previous site,
  // checked against the repos' commits. A project without a public repo has no
  // link.
  {
    name: "Grocery Store Management System",
    where: "University of Washington",
    dates: "Feb to Mar 2025",
    earlier: true,
    status: "done",
    line: "A full stack transaction system for a grocery store, on a SQL Server schema normalized to 4NF.",
    stack: "TypeScript, React, Node.js, Microsoft SQL Server",
    metrics: [],
  },
  {
    name: "UMarket",
    where: "Tech Startup Club",
    dates: "Jan to Apr 2025",
    earlier: true,
    status: "done",
    line: "A marketplace for UW Tacoma students, built as 4 microservices.",
    detail:
      "Led 9 backend developers and designed the Supabase PostgreSQL schema.",
    stack: "TypeScript, React, Node.js, Express, PostgreSQL, Supabase, Docker, AWS S3",
    repo: "https://github.com/TechStartupClub/UMarket",
    metrics: [],
  },
  {
    name: "UWealth",
    dates: "Sep to Dec 2024",
    earlier: true,
    status: "done",
    line: "A personal finance dashboard with watchlists and live stock prices from the Alpha Vantage API.",
    stack: "JavaScript, React, Node.js, Express, PostgreSQL",
    metrics: [],
  },
  {
    name: "Christmas Trivia Maze",
    where: "University of Washington",
    dates: "Sep to Dec 2024",
    earlier: true,
    status: "done",
    line: "A maze game where every door opens with a trivia question. Led the front end on a team of three.",
    stack: "Java, Java Swing, SQLite",
    repo: "https://github.com/jacobkly/christmas-trivia-maze",
    metrics: [],
  },
  {
    name: "Derivatives Calculator",
    dates: "Jun to Aug 2024",
    earlier: true,
    status: "done",
    line: "Works out symbolic derivatives, reading each expression with the Shunting Yard algorithm.",
    stack: "Java, JUnit",
    repo: "https://github.com/jacobkly/derivatives-calculator",
    metrics: [],
  },
];

export const research = {
  title: "Mind the Attack",
  role: "Co-author",
  position: "Software Engineer Researcher",
  org: "University of Washington",
  dates: "Jan to Jun 2025",
  venue: "ACM TOSEM",
  year: "2025",
  line: "A systematic mapping study of 185 primary studies on UAV software security.",
  href: "https://doi.org/10.1145/3860892",
};

/** Both degrees, newest first. */
export const education = [
  {
    name: "University of Washington Tacoma",
    degree: "B.S. Computer Science and Systems",
    year: "2025",
    note: "GPA 3.94.",
  },
  {
    name: "Highline College",
    degree: "Associate of Arts",
    year: "2023",
    note: "GPA 4.0, President's Honor Roll.",
  },
];

/**
 * Skills as plain text, not pills, in the order a full stack resume is read:
 * languages, both ends, then what they run on. Only terms from the resume's
 * Skills section that the work on this page backs up.
 */
export const skills = {
  ...resume("Nov 2026"),
  groups: [
    { name: "Languages", items: "Python, Go, TypeScript, JavaScript, SQL, Dart, Java, HTML/CSS" },
    { name: "Backend and data", items: "FastAPI, chi, Node.js, REST APIs, PostgreSQL, Supabase" },
    { name: "Frontend", items: "React, Next.js, Flutter, Tailwind CSS" },
    {
      name: "Cloud and infrastructure",
      items: "Azure (VMs, App Service, Functions, Service Bus, Application Gateway, VNet), Docker, Nginx, Cloudflare Tunnel, GitHub Actions",
    },
    { name: "Testing", items: "pytest, Vitest, pgTAP" },
    {
      name: "Architecture",
      items: "Distributed systems, event-driven architecture, transactional outbox, idempotency, caching",
    },
  ],
};

export const contact = {
  line: "The fastest way to reach me is email.",
};

export const statusLabel: Record<Project["status"], string> = {
  live: "Live",
  wip: "In progress",
  done: "Finished",
};
