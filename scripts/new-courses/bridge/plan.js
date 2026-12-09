/* Red Arrow College Bridge: every planned course and its group.
   status "built" means scripts/new-courses/bridge/<id>.js exists and passes its checks.
   Group names and blurbs (with their existing Filipino drafts) come from the roadmap in learn.js.
   Course titles are English only for now. Order inside a group = suggested order of study. */
"use strict";
module.exports = {
  groups: [
    { id: "math", name: "Math for AI", fil: "Math para sa AI",
      blurb: ["Algebra, probability and statistics that AI uses.", "Algebra, probability at statistics na ginagamit ng AI."],
      courses: [
        { id: "cb-prob", title: "Probability for AI", status: "built" },
        { id: "cb-stats", title: "Statistics and inference", status: "built" },
        { id: "cb-linalg", title: "Vectors and matrices", status: "built" },
        { id: "cb-calc", title: "Change and optimization", status: "built" }
      ] },
    { id: "python", name: "Programming with Python", fil: "Programming gamit ang Python",
      blurb: ["Write, test and fix small programs.", "Sumulat, mag-test at mag-ayos ng maliliit na program."],
      courses: [
        { id: "cb-py", title: "Python foundations", status: "built" },
        { id: "cb-algo", title: "Algorithms and complexity", status: "built" },
        { id: "cb-sql", title: "Databases and SQL", status: "built" },
        { id: "cb-test", title: "Testing and debugging", status: "planned" }
      ] },
    { id: "data", name: "Working with data", fil: "Paggamit ng data",
      blurb: ["Clean, chart and explain real data.", "Linisin, i-chart at ipaliwanag ang totoong data."],
      courses: [
        { id: "cb-ds", title: "Data analysis with pandas", status: "planned" },
        { id: "cb-clean", title: "Collecting and cleaning data", status: "planned" },
        { id: "cb-viz", title: "Charts that tell the truth", status: "planned" },
        { id: "cb-exp", title: "Experiments and A/B tests", status: "planned" }
      ] },
    { id: "ml", name: "Machine learning", fil: "Machine learning",
      blurb: ["Train, test and judge simple models.", "Mag-train, mag-test at sumuri ng simpleng model."],
      courses: [
        { id: "cb-ml", title: "Supervised learning", status: "planned" },
        { id: "cb-eval", title: "Evaluating models", status: "planned" },
        { id: "cb-nn", title: "Neural networks", status: "planned" },
        { id: "cb-nlp", title: "Language models", status: "planned" }
      ] },
    { id: "ethics", name: "AI, ethics and the law", fil: "AI, etika at batas",
      blurb: ["Fairness, privacy and Philippine laws on data.", "Pagiging patas, privacy at mga batas ng Pilipinas tungkol sa data."],
      courses: [
        { id: "cb-fair", title: "Fairness and bias", status: "planned" },
        { id: "cb-privacy", title: "Data privacy in the Philippines", status: "planned" },
        { id: "cb-secai", title: "Defending AI systems", status: "planned" }
      ] },
    { id: "college", name: "Getting ready for college", fil: "Paghahanda para sa kolehiyo",
      blurb: ["Projects, study skills and applying to AI and IT programs.", "Mga proyekto, study skills at pag-apply sa mga AI at IT program."],
      courses: [
        { id: "cb-study", title: "College study skills", status: "planned" },
        { id: "cb-read", title: "Reading technical writing", status: "planned" },
        { id: "cb-proj", title: "Portfolio projects", status: "planned" },
        { id: "cb-apply", title: "Applying to AI and IT programs", status: "planned" }
      ] }
  ],
  /* Certification: a separate top-level module (learn.html?course=certification), not part of College Bridge.
     Course ids stay cb-* so saved progress and sessionStorage keys keep working. */
  certification: {
    id: "certification", name: "Certification", fil: "",
    blurb: ["AI rules and standards courses (the EU AI Act, the NIST AI Risk Management Framework and ISO/IEC 42001), plus SecAI+ Foundations exam prep.", ""],
    courses: [
      { id: "cb-euact", title: "The EU AI Act", status: "built", lessons: 8, path: 1 },
      { id: "cb-nist", title: "NIST AI Risk Management Framework", status: "built", lessons: 10, path: 2 },
      { id: "cb-iso", title: "AI management systems (ISO/IEC 42001)", status: "built", lessons: 9, path: 3 },
      /* SecAI+ Foundations: the Coach's source in red-arrow-content/secai/ (scripts/new-courses/secai-from-md.js). Not on the AI rules path,
         so the three path cards keep "AI rules · Course N of 3". Card label and lines come from the source README (cardLabel, card); label/card here are the fallback while planned.
         sims: 0 until "Guard the Chatbot" (Domain 2) is specced and built; the lessons show "Sim coming" boxes. */
      { id: "cb-secaiplus", title: "SecAI+ Foundations", status: "built", lessons: 12, sims: 0, label: "Exam prep · 12 lessons",
        card: "Best after Courses 1–3 (EU, NIST, ISO). Prepares you for SecAI+. For Grade 11–12 students and teachers. Not affiliated with CompTIA; not an official course or certificate. CompTIA recommends IT and security work experience before the exam. Sitting the real exam at 17 or under needs a parent's or guardian's consent through CompTIA. This site never registers anyone or collects your details." }
    ]
  },
  /* Every course has 6 lessons (or the lessons count set on the course, e.g. cb-iso has 9), a capstone, a 10-question unit test and one 8-step sim. */
  /* AI rules path: courses with a path number are shown as "AI rules · Course N of 3". Never locked. */
  pathLabel: "AI rules",
  perCourse: { lessons: 6, sims: 1 }
};
