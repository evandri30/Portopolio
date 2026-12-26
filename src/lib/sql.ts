// Plain .ts without JSX: the site and scripts/portfolio-pdf.mjs share it, so their SQL can't drift apart.

export const PROMPT = "portfolio=# ";

/** The query each section "runs", shown above its heading on the site and in the portfolio PDF. */
export const queries = {
    about: "SELECT summary FROM profile;",
    experience: "SELECT * FROM experience ORDER BY start DESC;",
    projects: "SELECT * FROM projects;",
    skills: "SELECT category, name FROM skills;",
    education: "SELECT * FROM education, certifications;",
};

export type Token = {
    text: string;
    kind: "keyword" | "string" | "plain";
    /** Character offset where the token starts in the full query. */
    start: number;
};

const KEYWORDS = new Set(["SELECT", "FROM", "WHERE", "ORDER", "GROUP", "BY", "DESC", "ASC"]);

/** Splits a query into quoted strings, words and the text between them, so each can be colored. */
export function tokenizeSql(text: string): Token[] {
    let start = 0;
    return (text.match(/'[^']*'|[A-Za-z_]+|[^A-Za-z_']+/g) ?? []).map((part) => {
        const token: Token = {
            text: part,
            kind: part.startsWith("'") ? "string" : KEYWORDS.has(part) ? "keyword" : "plain",
            start,
        };
        start += part.length;
        return token;
    });
}
