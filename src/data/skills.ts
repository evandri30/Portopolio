import {
    FaBrain, FaChartBar, FaCode, FaDatabase, FaExchangeAlt, FaLayerGroup, FaProjectDiagram,
    FaSearch, FaServer, FaStream, FaTheaterMasks, FaVectorSquare,
} from "react-icons/fa";
import {
    SiJavascript, SiTypescript, SiPhp, SiPython, SiNodedotjs, SiExpress,
    SiLaravel, SiHtml5, SiReact, SiNextdotjs, SiTailwindcss, SiBootstrap, SiSass,
    SiMongodb, SiMysql, SiPostgresql, SiRedis, SiPrisma, SiGit, SiGithub, SiLooker,
    SiGooglebigquery, SiPostman, SiEslint, SiGnubash, SiFigma, SiFastapi, SiDocker,
    SiPandas, SiNumpy, SiStreamlit, SiJira, SiQwen, SiUltralytics, SiK6,
} from "react-icons/si";
import type { SkillCategory, SpokenLanguage } from "@/types";

// The CV's SKILLS section, same categories and items, in CV order.
// Items with no brand logo use a generic icon in `muted`; dark brand colors are lifted to `text` so they show on ink.
const MUTED = "#8B98AB";
const LIGHT = "#E4E9F0";

export const skillCategories: SkillCategory[] = [
    {
        title: "Languages",
        skills: [
            { name: "TypeScript", icon: SiTypescript, color: "#3178C6" },
            { name: "JavaScript", icon: SiJavascript, color: "#F7DF1E" },
            { name: "Python", icon: SiPython, color: "#3776AB" },
            { name: "PHP", icon: SiPhp, color: "#777BB4" },
            { name: "SQL", icon: FaDatabase, color: MUTED },
        ],
    },
    {
        title: "Frontend",
        skills: [
            { name: "React", icon: SiReact, color: "#61DAFB" },
            { name: "Next.js", icon: SiNextdotjs, color: LIGHT },
            { name: "Tailwind CSS", icon: SiTailwindcss, color: "#06B6D4" },
            { name: "Bootstrap", icon: SiBootstrap, color: "#7952B3" },
            { name: "Sass", icon: SiSass, color: "#CC6699" },
            { name: "HTML/CSS", icon: SiHtml5, color: "#E34F26" },
            { name: "Figma", icon: SiFigma, color: "#F24E1E" },
        ],
    },
    {
        title: "Backend",
        skills: [
            { name: "FastAPI", icon: SiFastapi, color: "#009688" },
            { name: "Node.js", icon: SiNodedotjs, color: "#5FA04E" },
            { name: "Express.js", icon: SiExpress, color: LIGHT },
            { name: "Laravel", icon: SiLaravel, color: "#FF2D20" },
            { name: "Prado", icon: FaCode, color: MUTED },
            { name: "REST APIs", icon: FaExchangeAlt, color: MUTED },
        ],
    },
    {
        title: "Databases",
        skills: [
            { name: "PostgreSQL", icon: SiPostgresql, color: "#4169E1" },
            { name: "MySQL", icon: SiMysql, color: "#4479A1" },
            { name: "MongoDB", icon: SiMongodb, color: "#47A248" },
            { name: "Redis", icon: SiRedis, color: "#FF4438" },
            { name: "pgvector", icon: FaVectorSquare, color: MUTED },
            { name: "Prisma", icon: SiPrisma, color: LIGHT },
            { name: "BigQuery", icon: SiGooglebigquery, color: "#669DF6" },
            { name: "ERD & schema design", icon: FaProjectDiagram, color: MUTED },
        ],
    },
    {
        title: "Data Engineering & Analytics",
        skills: [
            { name: "ETL/ingestion pipelines (parsing, chunking, embedding)", icon: FaStream, color: MUTED },
            { name: "pandas", icon: SiPandas, color: LIGHT },
            { name: "NumPy", icon: SiNumpy, color: "#4DABCF" },
            { name: "Matplotlib", icon: FaChartBar, color: MUTED },
            { name: "Seaborn", icon: FaChartBar, color: MUTED },
            { name: "Looker Studio", icon: SiLooker, color: "#4285F4" },
        ],
    },
    {
        title: "AI/ML",
        skills: [
            { name: "LLM integration (Qwen)", icon: SiQwen, color: "#615CED" },
            { name: "RAG", icon: FaSearch, color: MUTED },
            { name: "Embeddings", icon: FaLayerGroup, color: MUTED },
            { name: "YOLOv8", icon: SiUltralytics, color: LIGHT },
            { name: "MobileNetV2 (transfer learning)", icon: FaBrain, color: MUTED },
            { name: "Streamlit", icon: SiStreamlit, color: "#FF4B4B" },
        ],
    },
    {
        title: "DevOps & Tools",
        skills: [
            { name: "Docker", icon: SiDocker, color: "#2496ED" },
            { name: "VPS deployment", icon: FaServer, color: MUTED },
            { name: "Git", icon: SiGit, color: "#F05032" },
            { name: "GitHub", icon: SiGithub, color: LIGHT },
            { name: "Postman", icon: SiPostman, color: "#FF6C37" },
            { name: "Jira", icon: SiJira, color: "#2684FF" },
            { name: "Bash", icon: SiGnubash, color: "#4EAA25" },
            { name: "ESLint", icon: SiEslint, color: "#8080F2" },
            { name: "K6", icon: SiK6, color: "#7D64FF" },
            { name: "Playwright", icon: FaTheaterMasks, color: MUTED },
        ],
    },
];

export const spokenLanguages: SpokenLanguage[] = [
    { name: "Indonesian", level: "Native" },
    { name: "English", level: "Professional" },
];
