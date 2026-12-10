import LegalPage from "./LegalPage";

const SECTIONS = [
  {
    heading: "About this service",
    paragraphs: [
      "Plateau Nurse Register is operated by the NANNM Plateau Chapter to maintain a registry of nurses and midwives practising in Plateau State, and to let the public, employers, and registry staff verify registration and licence status.",
    ],
  },
  {
    heading: "Eligibility and accounts",
    paragraphs: [
      "You may use the registry only if you are a registered nurse or midwife covered by the Plateau State registry, or an authorised facility or registry representative.",
      "You are responsible for keeping your sign-in details private and for all activity on your account. Do not share passwords or create accounts for other people.",
    ],
  },
  {
    heading: "Accurate information",
    paragraphs: [
      "You agree to provide accurate, current, and complete information. Registration details, employment information, and uploaded documents must not be falsified, altered, or submitted on behalf of someone else without authority.",
      "The registry may request corrections, suspend verification, or reject records that are incomplete, conflicting, or suspected to be fraudulent.",
    ],
  },
  {
    heading: "Licence status and verification",
    paragraphs: [
      "Verification results reflect the records held by the registry at the time of the request. A verified result confirms registry and licence status only. It is not proof of identity, competence, or fitness to practise.",
      "Registry approval is required before nurse records, ID cards, and facility access become available.",
    ],
  },
  {
    heading: "Acceptable use",
    paragraphs: [
      "Do not attempt to access records you are not authorised to see, scrape or bulk-download data, probe or bypass security controls, or use the service to harass, impersonate, or defraud any person.",
    ],
    bullets: [
      "HR accounts may use registry data only to confirm employment and licence status for their own facility.",
      "Public verification may be used only for legitimate checks of registration and licence status.",
      "Registry staff may access personal data only when required for review, support, or audit duties.",
    ],
  },
  {
    heading: "Suspension and removal",
    paragraphs: [
      "The registry may suspend or revoke access, flag records, or remove content where these terms are breached, where a licence is suspended or revoked, or where required by law or professional regulation.",
    ],
  },
  {
    heading: "Intellectual property",
    paragraphs: [
      "The Plateau Nurse Register name, design, and content are protected by applicable law. You may not copy, republish, or redistribute them without written permission from the NANNM Plateau Chapter.",
    ],
  },
  {
    heading: "Liability",
    paragraphs: [
      "The service is provided on an as-is basis. To the extent permitted by law, the NANNM Plateau Chapter is not liable for indirect or consequential loss arising from use of the registry or reliance on a verification result.",
    ],
  },
  {
    heading: "Governing law",
    paragraphs: [
      "These terms are governed by the laws of the Federal Republic of Nigeria and applicable Plateau State regulations.",
    ],
  },
  {
    heading: "Changes to these terms",
    paragraphs: [
      "We may update these terms as the registry or applicable law changes. The updated date at the top of this page shows when the current version took effect. Continued use after an update means you accept the revised terms.",
    ],
  },
  {
    heading: "Contact",
    paragraphs: [
      "Questions about these terms can be directed to the NANNM Plateau Chapter secretariat in Jos, Plateau State.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="10 December 2026"
      intro="These terms govern use of the Plateau Nurse Register operated by the NANNM Plateau Chapter."
      sections={SECTIONS}
    />
  );
}
