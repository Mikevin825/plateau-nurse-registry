import LegalPage from "./LegalPage";

const SECTIONS = [
  {
    heading: "Who controls your data",
    paragraphs: [
      "The NANNM Plateau Chapter operates the Plateau Nurse Register and decides how registry data is used. Facility and registry staff access records only for the purposes described below.",
    ],
  },
  {
    heading: "Data we collect",
    paragraphs: [
      "Registration and profile details: name, NANNM ID, contact details, qualifications, ward or facility, and employment information.",
      "Licence and identity records: licence number and expiry, National Identification Number (NIN), passport photograph, and uploaded documents such as practising licences.",
      "Usage records: sign-in events, verification requests, privileged actions, and the audit trail that records who changed what and when.",
    ],
  },
  {
    heading: "How we use it",
    paragraphs: [
      "To maintain the registry, verify registration and licence status, process renewals, confirm employment with facilities, send expiry reminders and service notices, prevent fraud, and meet legal or professional obligations.",
    ],
  },
  {
    heading: "What the public sees",
    paragraphs: [
      "Public verification shows only the approved public record: the nurse's name, NANNM ID, registration status, licence status and expiry, and photograph where available.",
      "NIN, licence number, phone number, email address, ward, and home address are never shown publicly.",
    ],
  },
  {
    heading: "What facilities see",
    paragraphs: [
      "Facility HR accounts see only the information needed to confirm employment and monitor licence status for their own facility. They do not see NIN, full licence numbers, or private contact details.",
    ],
  },
  {
    heading: "Sensitive identity data",
    paragraphs: [
      "NIN is encrypted before storage, and only the last four digits are kept in readable form. Revealing a full NIN is restricted to authorised registry supervisors and is recorded in the audit log.",
    ],
  },
  {
    heading: "Documents and media",
    paragraphs: [
      "Uploaded photographs and licence documents are stored privately. They are served only through permission-checked registry views and are never exposed as public file links.",
    ],
  },
  {
    heading: "Security",
    paragraphs: [
      "Access uses authenticated sessions or API tokens. Privileged actions are audited, public verification is rate-limited, and uploads are validated for type, size, and content.",
      "No system is perfectly secure. Report suspected unauthorised access or data loss to the NANNM Plateau Chapter secretariat immediately.",
    ],
  },
  {
    heading: "Cookies and local storage",
    paragraphs: [
      "The portal stores a sign-in token in your browser and may keep an in-progress registration draft in your browser session. These are used to keep you signed in and to avoid losing form entries. They are not used for advertising.",
    ],
  },
  {
    heading: "Retention",
    paragraphs: [
      "Registry and audit records are kept for as long as needed to maintain the register, resolve disputes, and meet legal and professional requirements. Licence documents and other uploads are retained while the record is active or as required by regulation.",
    ],
  },
  {
    heading: "Your choices and rights",
    paragraphs: [
      "You may review and correct your profile through the nurse portal, request corrections through the registry, and ask about the personal data held about you. Some records cannot be deleted while a licence or legal obligation requires them to be kept.",
    ],
  },
  {
    heading: "Changes to this policy",
    paragraphs: [
      "We may update this policy as the registry or applicable law changes. The updated date at the top of this page shows when the current version took effect.",
    ],
  },
  {
    heading: "Contact",
    paragraphs: [
      "Privacy questions and data requests can be directed to the NANNM Plateau Chapter secretariat in Jos, Plateau State.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="10 December 2026"
      intro="How the NANNM Plateau Chapter collects, uses, and protects personal data in the Plateau Nurse Register."
      sections={SECTIONS}
    />
  );
}
