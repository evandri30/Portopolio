import { FaGithub, FaLinkedin } from "react-icons/fa";
import type { Profile } from "@/types";

const role = "Software & Data Engineer";

export const profile: Profile = {
    name: "Evandri Ridho Hasmono",
    shortName: "Evandri",
    role,
    location: "Bekasi, West Java",
    email: "evandriridhoh@gmail.com",
    tagline:
        "Software and data engineer building AI-powered web applications and the data pipelines and analysis behind them.",
    summary:
        "Informatics graduate (GPA 3.85/4.00) and BNSP-certified Associate Data Engineer who builds AI-powered web applications end to end, along with the data pipelines and analysis behind them. Solo-built two AI systems at Mahkamah Konstitusi: an LLM essay pre-grading system that drafts scores for 100 essays in ~10 minutes within ±0.5 points of human graders, and a RAG chatbot over ~1,000 pages of HR documents. Hands-on with TypeScript (Next.js, React), Python (FastAPI, pandas), PHP (Laravel), SQL (PostgreSQL, BigQuery), and Docker.",
    contactHeadline: "Got something that needs building? Let's talk.",
    queryResult: [
        { column: "role", value: role },
        { column: "currently", value: "Software Engineer, Mahkamah Konstitusi RI" },
        { column: "stack", value: "Python, TypeScript, SQL, PostgreSQL" },
        { column: "gpa", value: "3.85" },
        { column: "certified", value: "Associate Data Engineer (BNSP)" },
    ],
    facts: [
        { label: "Based in", value: "Bekasi, West Java" },
        { label: "Currently", value: "Software Engineer at Mahkamah Konstitusi RI (National Internship Program)" },
        { label: "Certified", value: "Associate Data Engineer (BNSP)" },
        { label: "Speaks", value: "Indonesian (native), English (professional)" },
    ],
    // The one CV, the source of truth for every file in src/data/.
    cvs: [{ label: "Download CV", path: "/cv/CV_Evandri_Ridho_Hasmono.pdf" }],
    socials: [
        { label: "GitHub", href: "https://github.com/evandri30", icon: FaGithub },
        { label: "LinkedIn", href: "https://www.linkedin.com/in/evandriridho", icon: FaLinkedin },
    ],
};

/** The SQL the hero types, built from the columns the profile "returns". Also on the OG image and the PDF cover. */
export const heroQuery = `SELECT ${profile.queryResult.map((c) => c.column).join(", ")}
FROM engineers
WHERE name = '${profile.shortName}';`;
