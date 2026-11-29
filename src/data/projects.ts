import type { Project } from "@/types";

// In CV order. DeteksiSIBI is also the thesis, so it appears in education[].thesis (src/data/experience.ts) too.
export const projects: Project[] = [
    {
        title: "DeteksiSIBI",
        subtitle: "Real-Time Sign Language Detection (Thesis)",
        period: "May 2026 – Jul 2026",
        description:
            "Built a full-stack web app that recognizes all 26 SIBI alphabet signs from a webcam in real time at ~60 ms inference per frame (FastAPI, PostgreSQL, React, Docker on a VPS). Trained YOLOv8n on 3,137 annotated and augmented images from a Kaggle dataset, following the CRISP-DM methodology.",
        tech: ["YOLOv8", "FastAPI", "PostgreSQL", "React", "Docker"],
        metrics: [
            { label: "Precision", value: 98.34, decimals: 2, suffix: "%" },
            { label: "Recall", value: 98.62, decimals: 2, suffix: "%" },
            { label: "mAP50", value: 98.23, decimals: 2, suffix: "%" },
        ],
        link: { label: "Watch demo", href: "https://drive.google.com/drive/folders/1ElPBf8OU0g8QO3lcAHmAa3BbdTbq5UbI" },
    },
    {
        title: "Tokopaedi",
        subtitle: "E-Commerce Data Analysis (MySkill Final Project, 7-person team)",
        period: "Aug 2026 – Sep 2026",
        description:
            "Queried 6 related BigQuery tables (customers, products, orders, payments, transactions, funnel) in SQL to report monthly sales, same-month YoY channel growth, and organic funnel conversion. Designed a Looker Studio dashboard tracking Rp8.69B in sales, Rp2.01B net profit, and Rp1.51M average order value. Found with pandas that weekend campaign days averaged 29.93% lower daily sales than weekdays (Oct–Dec 2022), recommended shifting promo budget to weekdays, and flagged 820 checked-out but unpaid customers for re-targeting.",
        tech: ["SQL", "BigQuery", "Python", "pandas", "Looker Studio"],
        link: { label: "View slides", href: "https://drive.google.com/drive/folders/1HJIUXODMGz81kZDqzPRdNtcvK3eokbue" },
    },
    {
        title: "Bank Lead Intelligence Portal",
        subtitle: "BLIP, Asah by Dicoding × Accenture Capstone",
        period: "Oct 2025 – Dec 2025",
        description:
            "Led a 5-person team, driving tech stack decisions for a MERN sales platform that scores how likely a bank customer is to take a credit product. Built the React frontend and integrated the team's XGBoost lead-scoring model, served through FastAPI, into the web app.",
        tech: ["MERN", "React", "FastAPI", "XGBoost"],
        metrics: [{ label: "Capstone score (A)", value: 93, decimals: 0, suffix: "/100" }],
        link: { label: "Watch demo", href: "https://youtu.be/goLoT-kfbAc" },
    },
    {
        title: "Tomato Leaf Disease Classifier",
        period: "Mar 2026 – Apr 2026",
        description:
            "Trained a MobileNetV2 transfer learning model on 10,000 images across 10 classes (9 diseases, 1 healthy) with preprocessing and augmentation, then deployed it as a Streamlit app.",
        tech: ["Python", "MobileNetV2", "Streamlit"],
        metrics: [{ label: "Accuracy", value: 90.5, decimals: 1, suffix: "%" }],
        link: { label: "Open live demo", href: "https://tomato-leaf-diseases-evandri.streamlit.app/" },
    },
    {
        title: "Rizquna Bakery",
        subtitle: "Full-Stack Ordering Platform (Personal Project)",
        period: "Mar 2025 – Aug 2025",
        description:
            "Developed a MERN ordering platform with authentication, cart, Midtrans payment integration, and an admin dashboard for order and delivery tracking.",
        tech: ["MongoDB", "Express.js", "React", "Node.js", "Midtrans"],
        link: null,
    },
];
