import type { Certification, Education, Experience } from "@/types";

export const experience: Experience[] = [
    {
        role: "Software Engineer",
        company: "Mahkamah Konstitusi RI (National Internship Program)",
        period: "Sep 2026 – Present",
        current: true,
        highlights: [
            "Grading AI: Solo-built an end-to-end LLM pre-grading system (Qwen) for Pusdik MK's e-learning platform whose draft essay scores land within ±0.5 points of human graders (Next.js, FastAPI, PostgreSQL, pgvector, Redis, Docker).",
            "Reduced first-pass grading from months of manual work to ~10 minutes per 100 essays, so the grading team reviews AI drafts instead of scoring every essay from scratch.",
            "SIMPONI Chatbot: Delivered a working RAG chatbot for SIMPONI, MK's in-house HR system, as the sole developer, so HR bureau (SDMO) staff can query employee data and HR documents in natural language.",
            "Ingestion pipeline: Designed the PostgreSQL pgvector schema and wrote a CLI pipeline (PDF parsing, chunking, embedding) that indexed ~1,000 pages of HR documents as the chatbot's retrieval layer.",
            "Data API: Shipped a 7-endpoint, read-only REST API in Prado (PHP) that serves SIMPONI employee data to the chatbot, so the LLM layer never queries the production database directly.",
        ],
        tech: ["Next.js", "FastAPI", "PostgreSQL", "pgvector", "Redis", "Docker", "Qwen", "PHP", "Prado"],
    },
    {
        role: "Frontend Engineer",
        company: "PT Pelita Air Service (Independent Internship)",
        period: "Nov 2025 – Jan 2026",
        current: false,
        highlights: [
            "Developed core pages (login, signup, home, inventory, settings) of SparePart Monitoring, a now-live web app that replaced paper spare part records with a shared database for 5 departments, so records no longer have to move between the Jakarta office and the Tangerang operations site.",
            "Translated Figma designs into Laravel Blade views wired to backend endpoints as frontend developer, working in Jira sprints with Git branching.",
            "Wrote the Business Requirements Document (BRD) and Functional Requirements Document (FRD), defining the business needs and system features the team built against.",
        ],
        tech: ["Laravel", "Blade", "Figma", "Git", "Jira"],
    },
];

export const education: Education[] = [
    {
        institution: "Gunadarma University",
        degree: "Bachelor of Informatics",
        location: "Bekasi, Indonesia",
        period: "Sep 2022 – Aug 2026",
        gpa: 3.85,
        gpaScale: 4,
        // Source: public/skripsi/skripsi.pdf (abstract, ch. 3–5). Title, tech and metrics match the CV.
        thesis: {
            title: "Development of a Web-Based SIBI Sign Language Detection System Using YOLOv8 with CRISP-DM",
            titleOriginal:
                "Pengembangan Sistem Deteksi Bahasa Isyarat SIBI Berbasis Web Menggunakan YOLOv8 dengan Metodologi CRISP-DM",
            status: "Undergraduate thesis, defended Aug 2026",
            description:
                "Built a web app that recognizes the 26 SIBI alphabet hand signs live from a webcam. Trained YOLOv8n on 3,137 annotated and augmented images, following CRISP-DM from business understanding to deployment, and served it with FastAPI, PostgreSQL and a React.js frontend, packaged in Docker on a VPS.",
            metrics: [
                { label: "Precision", value: 98.34, decimals: 2, suffix: "%" },
                { label: "Recall", value: 98.62, decimals: 2, suffix: "%" },
                { label: "mAP50", value: 98.23, decimals: 2, suffix: "%" },
            ],
            supervisor: "Dr. Rina Noviana, S.Kom., MMSI.",
            pdfPath: "/skripsi/skripsi.pdf",
        },
    },
];

/** Public Google Drive folder holding every certificate PDF. */
export const certificatesUrl = "https://drive.google.com/drive/folders/1U9XM4hhVSfjLBpBMcArVb7x7PSGNEOSP";

// In CV order. The hospital database is the BNSP assessment, so it lives here, not in Projects.
export const certifications: Certification[] = [
    {
        name: "Associate Data Engineer (Okupasi Insinyur Data Madya)",
        issuer: "BNSP via LSP Universitas Gunadarma",
        date: "Jul 2026",
        detail: "Competency area Artificial Intelligence, valid to Jul 2029. Assessment: designed and implemented a hospital relational database (ERD, data types, constraints, SQL table creation and population).",
    },
    {
        name: "React & Back-End with AI",
        issuer: "Asah led by Dicoding in association with Accenture",
        date: "Jan 2026",
        detail: "~960 learning hours covering React, Node.js RESTful APIs, and AWS Cloud & Gen AI fundamentals.",
    },
    {
        name: "Final Project Mentoring: Data Analysis",
        issuer: "MySkill",
        date: "Sep 2026",
        detail: "Certificate of Mastery, Distinction, 92/100.",
    },
    {
        name: "Data Analysis: Fullstack Intensive Bootcamp",
        issuer: "MySkill",
        date: "Jul 2026",
        detail: "SQL, Python, statistics, data visualization.",
    },
    {
        name: "Advanced Database Systems Training",
        issuer: "Universitas Gunadarma",
        date: "Jun 2026",
        detail: "Advanced SQL, data integration, database monitoring.",
    },
    { name: "Fundamentals of Database Systems Training", issuer: "Universitas Gunadarma", date: "Sep 2025" },
];
