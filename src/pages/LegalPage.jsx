import { Link } from "react-router-dom";
import { AppHeader, Card } from "../components/ui";
import useTitle from "../hooks/useTitle";

const HEADER_LINKS = [
  { label: "Verify a nurse", to: "/verify" },
  { label: "Nurse sign in", to: "/nurse/login" },
  { label: "Hospital HR", to: "/hospital/login" },
];

const bodyStyle = {
  marginTop: "var(--space-3)",
  color: "var(--ink-62)",
  fontSize: "0.95rem",
  lineHeight: 1.75,
};

const headingStyle = {
  marginTop: "var(--space-8)",
  marginBottom: 0,
  fontSize: "1.05rem",
  fontWeight: 600,
};

export default function LegalPage({ title, updated, intro, sections }) {
  useTitle(`${title} · Plateau Nurse Register`);

  return (
    <div className="pnr-plain-page">
      <AppHeader
        brandTo="/"
        links={HEADER_LINKS}
        cta={{ label: "Verify a nurse", to: "/verify" }}
      />
      <main className="pnr-main pnr-shell-narrow">
        <div className="pnr-page-heading">
          <p className="pnr-mono-label">NANNM PLATEAU CHAPTER</p>
          <h1 className="pnr-title">{title}</h1>
          <p className="pnr-lead">{intro}</p>
          <p className="pnr-helper">Last updated: {updated}</p>
        </div>

        <Card style={{ marginTop: "var(--space-6)" }}>
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 style={headingStyle}>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} style={bodyStyle}>
                  {paragraph}
                </p>
              ))}
              {section.bullets ? (
                <ul style={{ ...bodyStyle, paddingLeft: "1.25rem" }}>
                  {section.bullets.map((item) => (
                    <li key={item} style={{ marginTop: "var(--space-2)" }}>
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </Card>

        <p className="pnr-helper" style={{ marginTop: "var(--space-6)" }}>
          <Link to="/">Return to Plateau Nurse Register</Link>
        </p>
      </main>
    </div>
  );
}
