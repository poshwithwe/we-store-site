/* ============================================================
   WE SERVICE CATALOGUE — the Shop page and cart are built from this list.
   price: a number in rupees, or null for "Custom quote".
   from: true shows "From ₹…".
   ============================================================ */
window.WE_CATEGORIES = [
  { id: "training",   name: "Training",                 icon: "<i class=wi-cap aria-hidden=true></i>" },
  { id: "committee",  name: "Committee Support",        icon: "<i class=wi-scale aria-hidden=true></i>" },
  { id: "compliance", name: "Compliance & Reporting",   icon: "<i class=wi-doc aria-hidden=true></i>" },
  { id: "packages",   name: "Annual Packages",          icon: "<i class=wi-box aria-hidden=true></i>" },
  { id: "elearning",  name: "E-Learning Courses",       icon: "<i class=wi-laptop aria-hidden=true></i>" },
  { id: "free",       name: "Free Resources",           icon: "<i class=wi-leaf aria-hidden=true></i>" }
];

window.WE_CATALOG = [
  { id: "ic-training", img: "img/st-office-meeting.jpg", cat: "training", icon: "<i class=wi-users aria-hidden=true></i>", name: "IC Member Training", more: "ic-member-training.html",
    price: 7499, unit: "per session", badge: "Popular",
    desc: "Capacity building for Internal Committee members.",
    includes: ["Roles and responsibilities", "Inquiry procedure", "Documentation and records"] },

  { id: "gender-sensitization", img: "img/st-seminar.jpg", cat: "training", icon: "<i class=wi-heart aria-hidden=true></i>", name: "Employee Gender Sensitization", more: "industries.html",
    price: 4999, unit: "per session · up to 50 participants",
    desc: "Awareness session so employees recognise and report inappropriate conduct.",
    includes: ["What PoSH covers", "Reporting channels", "Respectful workplace behaviour"] },

  { id: "complaint-training", img: "img/st-conference.jpg", cat: "training", icon: "<i class=wi-compass aria-hidden=true></i>", name: "Complaint Handling Training", more: "ic-member-training.html",
    price: 4999, unit: "per session",
    desc: "Fair inquiry procedures for committees and HR teams.",
    includes: ["Fair process and natural justice", "Confidentiality", "Inquiry documentation"] },

  { id: "external-member", img: "img/st-video-call.jpg", cat: "committee", icon: "<i class=wi-laptop aria-hidden=true></i>", name: "External Member — Virtual",
    price: 19999, unit: "per year", badge: "Pan-India", more: "external-ic-member.html", plans: ["Annual", "Half-yearly", "Quarterly", "Monthly", "Per meeting"],
    planPrices: { "Annual": [19999, "per year · paid once"], "Half-yearly": [10000, "per half-year · ₹20,000 a year"], "Quarterly": [5000, "per quarter · ₹20,000 a year"], "Monthly": [1667, "per month · ₹20,004 a year"], "Per meeting": [null, "Fee per meeting on request"] },
    desc: "Independent External Member who joins IC meetings and inquiries online (video call).",
    includes: ["Appointment as External Member (term agreed in writing)", "IC meetings and hearings via video call"] },

  { id: "external-member-inperson", img: "img/st-office-team.jpg", cat: "committee", icon: "<i class=wi-shield aria-hidden=true></i>", name: "External Member — In-person", plans: ["Annual", "Half-yearly", "Quarterly", "Monthly", "Per meeting"], more: "external-ic-member.html",
    price: 29999, unit: "per year + travel",
    planPrices: { "Annual": [29999, "per year + travel · paid once"], "Half-yearly": [15000, "per half-year · ₹30,000 a year"], "Quarterly": [7500, "per quarter · ₹30,000 a year"], "Monthly": [2500, "per month · ₹30,000 a year"], "Per meeting": [null, "Fee per meeting on request"] },
    desc: "Independent External Member who attends IC meetings and inquiries at your premises.",
    includes: ["Appointment as External Member (term agreed in writing)", "On-site IC meetings and hearings", "Travel and stay, if any, confirmed in the quote"] },

  { id: "inquiry-support", img: "img/st-two-women.jpg", cat: "committee", icon: "<i class=wi-doc aria-hidden=true></i>", name: "Complaint Inquiry Support", more: "corporate-enquiry.html",
    price: 7999, unit: "per case",
    desc: "Procedural assistance and documentation for IC inquiries.",
    includes: ["Procedure guidance", "Notices and timelines", "Inquiry report support"] },

  { id: "annual-report", img: "img/st-computer.jpg", cat: "compliance", icon: "<i class=wi-chart aria-hidden=true></i>", name: "Annual PoSH Report", more: "guide-report.html",
    price: 3999, unit: "per establishment",
    desc: "Annual report preparation and submission guidance.",
    includes: ["Report preparation", "Submission guidance", "Record checklist"] },

  { id: "annual-checklist", img: "img/st-laptop-docs.jpg", cat: "free", icon: "<i class=wi-clip aria-hidden=true></i>", name: "PoSH Annual Report Checklist 2026 – Free", more: "posh-annual-report-format.html",
    price: 0, unit: "Word file · free download", badge: "Free", download: "downloads/WE-PoSH-Annual-Report-Checklist-2026.docx",
    desc: "Step-by-step checklist to prepare, approve and submit your Internal Committee's annual report for 1 Jan – 31 Dec 2026.",
    includes: ["Records to collect and figures to reconcile", "Rule 14 contents, tick by tick", "Approval, signing and submission steps", "Section 22 / Board's report reminder"] },

  { id: "posh-kit", img: "img/st-laptop-docs.jpg", cat: "compliance", icon: "<i class=wi-layers aria-hidden=true></i>", name: "WE PoSH Kit", more: "posh-kit.html",
    price: 9999, unit: "per organisation · Word + PDF", badge: "New",
    desc: "13 ready-to-use PoSH documents in Word and PDF. Secure download link by email after payment.",
    includes: ["PoSH Policy template", "IC order formats, appointment letters and notices", "IC meeting agenda and minutes", "Training records, acknowledgements and posters", "IC annual report and Board's Report disclosure", "Compliance checklist and SHe-Box guide"] },

  { id: "shebox-reg", img: "img/st-laptop-docs.jpg", cat: "compliance", icon: "<i class=wi-layers aria-hidden=true></i>", name: "SHe-Box Registration (done for you)", more: "shebox-registration.html",
    price: 4999, unit: "per organisation · 1 year updates", badge: "New",
    desc: "WE registers your organisation, Nodal Officer and Internal Committee on the Government SHe-Box portal.",
    includes: ["Organisation and Nodal Officer registration", "Internal Committee details added", "IC constitution order and display notice", "Updates for member changes for 1 year"] },

  { id: "annual-format", img: "img/st-office-desks.jpg", cat: "compliance", icon: "<i class=wi-doc aria-hidden=true></i>", name: "PoSH Annual Report Format – State & District-wise", more: "posh-annual-report-format.html",
    price: 199, unit: "per format · Word file", badge: "New", plans: ["Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"], planLabel: "State / UT", askDistrict: true,
    desc: "Ready-to-fill Word format for your State and District, with a cover letter to your District Officer. Secure download link by email after payment.",
    includes: ["Rule 14 annual report, ready to fill", "Cover letter addressed to your District Officer", "Notes from your State / District notices, where published", "Nil-report wording included"] },

  { id: "policy-docs", img: "img/st-laptop-docs.jpg", cat: "compliance", icon: "<i class=wi-pen aria-hidden=true></i>", name: "Policy & IC Documentation", more: "posh-policy.html",
    price: 5999,
    desc: "IC constitution order, policy drafting or review, notices and minutes.",
    includes: ["IC constitution order", "Policy drafting / review", "Notices and MoM formats"] },

  { id: "audit-cert", img: "img/st-office-desks.jpg", cat: "compliance", icon: "<i class=wi-checkc aria-hidden=true></i>", name: "Audit & Training Certification", more: "posh-audit.html",
    price: 12999,
    desc: "Gap assessment plus training completion certificates.",
    includes: ["Compliance gap assessment", "Employee / IC training certificates", "Action plan"] },

  { id: "pkg-starter", img: "img/st-woman-office.jpg", cat: "packages", icon: "<i class=wi-leaf aria-hidden=true></i>", name: "Essential PoSH Starter", more: "service-areas.html",
    price: 24999, from: true, unit: "per year · up to 50 employees", badge: "Limited scope",
    desc: "For organisations that need a focused compliance foundation.",
    includes: ["WE PoSH Kit included (digital download)", "Policy review discussion", "IC constitution checklist", "Basic documentation guidance"] },

  { id: "pocso-school", img: "img/st-training-room.jpg", cat: "packages", icon: "<i class=wi-heart aria-hidden=true></i>", name: "PoCSO School Package (Annual)", more: "pocso-school.html",
    price: 24999, unit: "per year · per school", badge: "New",
    desc: "Child protection for schools under the PoCSO Act, 2012 – policy, training, reporting and student awareness.",
    includes: ["Child protection policy and code of conduct", "Staff and teacher PoCSO training", "Mandatory reporting process, register and formats", "Age-appropriate student awareness session"] },

  { id: "pkg-training", img: "img/st-trainer.jpg", cat: "packages", icon: "<i class=wi-target aria-hidden=true></i>", name: "Training & Awareness Package", more: "service-areas.html",
    price: 19999, badge: "Most requested",
    desc: "For teams that want structured training support.",
    includes: ["IC capacity-building session", "Employee awareness session", "Training documentation guidance"] },

  { id: "pkg-partner", img: "img/st-open-office.jpg", cat: "packages", icon: "<i class=wi-heart aria-hidden=true></i>", name: "Complete PoSH Partner (Annual)", more: "corporate-enquiry.html",
    price: 49999, from: true, unit: "per year · up to 200 employees",
    desc: "Ongoing compliance coordination and advisory support.",
    includes: ["WE PoSH Kit included (digital download)", "IC and External Member support", "Policy and meeting documentation", "Policy, notices and records", "Training and annual reporting", "Multi-location or larger organisations: custom quote"] },

/* ---------- E-LEARNING (paid, per learner) — fees are suggestions: edit freely ---------- */
  { id: "el-awareness-cert", img: "img/st-online-learner.jpg", cat: "elearning", icon: "<i class=wi-cap aria-hidden=true></i>", name: "PoSH Awareness with Certificate", more: "industries.html",
    price: 499, unit: "per employee seat", badge: "For organisations", level: "All employees · 60 min",
    slabs: [[10, 399], [100, 299], [500, 199]],
    desc: "For organisations: buy a seat for each employee. WE enrols every employee, each gets a personal certificate, and WE shares a completion list with HR.",
    includes: ["Video lessons + case studies", "End-of-course assessment", "Personal completion certificate for each employee", "Completion list for HR", "Bulk: 10–99 seats ₹399 · 100–499 ₹299 · 500+ ₹199 per seat (over 50 seats: send a group enquiry)"] },

  { id: "compliance-suite", soon: true, img: "img/st-open-office.jpg", cat: "elearning", icon: "<i class=wi-shield aria-hidden=true></i>", name: "WE Compliance Suite – yearly e-learning for every employee",
    price: 1499, unit: "per employee / year", badge: "Coming soon", level: "Organisations · 100+ employees: ₹999 · 500+: ₹699 · 1000+: ₹499",
    desc: "One yearly subscription for your whole workforce: PoSH plus new courses on data protection (DPDP), Code of Conduct and Whistleblower policy, with HR tracking and certificates in your client portal.",
    includes: ["Every employee enrolled from your client portal", "Progress, certificates and a downloadable training register for HR", "PoSH course now; DPDP, Code of Conduct and Whistleblower as each one launches"] },

  { id: "el-managers", aud: "individual", img: "img/st-presentation.jpg", cat: "elearning", icon: "<i class=wi-brief aria-hidden=true></i>", name: "PoSH for Managers & Supervisors", more: "industries.html",
    price: 999, unit: "per learner", level: "Managers · 90 min",
    desc: "How managers prevent, spot and respond to inappropriate conduct in their teams.",
    includes: ["Duties of managers", "Handling disclosures", "Certificate"] },

  { id: "el-ic-cert", aud: "individual", img: "img/st-meeting.jpg", cat: "elearning", icon: "<i class=wi-scale aria-hidden=true></i>", name: "IC Member Certification Course", more: "ic-member-training.html",
    price: 2499, unit: "per learner", badge: "Recommended", level: "IC members · 4 hrs",
    desc: "In-depth course for Internal Committee members on the full inquiry process.",
    includes: ["Law, rules and timelines", "Inquiry procedure", "Assessment + certificate"] },

  { id: "el-inquiry-report", aud: "individual", img: "img/st-laptop-video.jpg", cat: "elearning", icon: "<i class=wi-pen aria-hidden=true></i>", name: "Inquiry & Report Writing", more: "ic-member-training.html",
    price: 2999, unit: "per learner", level: "IC / HR · 3 hrs",
    desc: "Conduct fair hearings, record evidence and write sound inquiry reports.",
    includes: ["Hearing management", "Evidence and documentation", "Report templates"] },

  { id: "el-ic-1hr", aud: "individual", soon: true, img: "img/st-meeting.jpg", cat: "elearning", icon: "<i class=wi-users aria-hidden=true></i>", name: "IC Member Essentials – 1-hour online course",
    price: 999, unit: "per learner · recorded", badge: "Coming soon", level: "Individuals · 1 hr",
    desc: "A short recorded course for anyone who is, or will be, an Internal Committee member: your role, the law and what to do when a complaint comes in.",
    includes: ["Recorded lessons – learn at your own pace", "Role and duties of an IC member", "Certificate after the online assessment"] },

  { id: "el-inquiry-1hr", aud: "individual", soon: true, img: "img/st-laptop-video.jpg", cat: "elearning", icon: "<i class=wi-pen aria-hidden=true></i>", name: "How a PoSH Inquiry is Handled – 1-hour online course",
    price: 999, unit: "per learner · recorded", badge: "Coming soon", level: "Individuals · 1 hr",
    desc: "Understand, step by step, how a complaint is received and how the inquiry is run, from the first meeting to the final report.",
    includes: ["Recorded lessons – learn at your own pace", "Complaint to report: each step explained", "Certificate after the online assessment"] },

  { id: "el-external-member", aud: "individual", img: "img/st-handshake.jpg", cat: "elearning", icon: "<i class=wi-shield aria-hidden=true></i>", name: "External Member Masterclass", more: "external-ic-member.html",
    price: 4999, unit: "per learner", level: "Professionals · 5 hrs",
    desc: "For lawyers, social workers and HR professionals preparing to serve as External Members.",
    includes: ["Role and independence", "Complex case studies", "Certificate"] },

  /* ---------- PoSH TRAIN-THE-TRAINER (TTT) — fees are suggestions: edit freely ---------- */
  { id: "ttt-online", aud: "individual", img: "img/st-video-laptop.jpg", cat: "elearning", icon: "<i class=wi-laptop aria-hidden=true></i>", name: "PoSH Train-the-Trainer — Self-paced Online", more: "train-the-trainer.html",
    price: 2999, unit: "per learner · 30-day access", badge: "New", level: "Self-paced · approx. 6 hrs",
    desc: "Computer-based TTT programme to become a PoSH awareness trainer, at your own pace.",
    includes: ["Approx. 6 hours of self-paced video lessons, 30-day access", "Law, rules and case studies in depth", "Facilitation skills and session design", "Ready-to-use trainer deck and handouts", "Online assessment + TTT certificate", "Best for busy HR and L&D professionals"] },

  { id: "ttt-live", aud: "individual", img: "img/st-speaker.jpg", cat: "elearning", icon: "<i class=wi-mic aria-hidden=true></i>", name: "PoSH Train-the-Trainer — Virtual (Live Online)", more: "train-the-trainer.html", pickDate: true,
    price: 4999, unit: "per participant · 2 live sessions × 3 hrs", badge: "Most popular", level: "Live virtual batch · 2 sessions",
    desc: "Instructor-led TTT on Zoom/Google Meet with practice delivery and personal feedback. A new batch starts twice every month – choose a date that suits you.",
    includes: ["2 live sessions of 3 hours with an expert trainer", "Practice teach-back with feedback", "Trainer deck, handouts and activity kit", "Assessment + TTT certificate", "Small batches for real interaction", "Group, bulk & corporate discounts – ask us"] },

  { id: "ttt-inperson", img: "img/st-training-room.jpg", cat: "training", icon: "<i class=wi-users aria-hidden=true></i>", name: "PoSH Train-the-Trainer — In-person", more: "train-the-trainer.html", pickDate: true,
    price: 9999, unit: "per participant · full-day classroom", badge: "New", level: "In-person batch · PAN India",
    desc: "Classroom TTT with an expert trainer – at your premises or a WE batch. Choose a date that suits you.",
    includes: ["Full-day classroom programme with an expert trainer", "Practice teach-back with feedback", "Printed trainer kit, deck and activity material", "Assessment + TTT certificate", "Group, bulk & corporate discounts – ask us"] },

  /* ---------- FREE RESOURCES — not sold; each card opens the free page ---------- */
  { id: "free-course-awareness", img: "img/st-online-learner.jpg", cat: "free", icon: "<i class=wi-cap aria-hidden=true></i>", name: "Free Course – PoSH Awareness for Employees", more: "learn.html?course=awareness",
    price: 0, unit: "online · free certificate", badge: "Free", link: "learn.html?course=awareness", linkLabel: "Start free",
    desc: "What counts as sexual harassment, where the law applies, how to raise a concern and how to be an active bystander.",
    includes: ["Lessons and progress tracking", "Final assessment", "Free certificate"] },

  { id: "free-course-hric", img: "img/st-meeting.jpg", cat: "free", icon: "<i class=wi-scale aria-hidden=true></i>", name: "Free Course – PoSH Basics for HR & IC Members", more: "learn.html?course=hric",
    price: 0, unit: "online · free certificate", badge: "Free", link: "learn.html?course=hric", linkLabel: "Start free",
    desc: "Employer duties, IC constitution, receiving complaints, conducting a fair inquiry and annual reporting.",
    includes: ["Lessons and progress tracking", "Final assessment", "Free certificate"] },

  { id: "free-30-point", img: "img/st-laptop-docs.jpg", cat: "free", icon: "<i class=wi-checkc aria-hidden=true></i>", name: "Free 30-Point PoSH Check", more: "assessment.html",
    price: 0, unit: "online · no sign-up", badge: "Free", link: "assessment.html", linkLabel: "Start the check",
    desc: "Answer 30 quick questions and see your company's PoSH Act 2013 compliance score instantly. Free, no sign-up, with clear next steps.",
    includes: ["30 quick questions", "Instant compliance score", "Clear next steps"] },

  { id: "free-ic-check", img: "img/st-office-meeting.jpg", cat: "free", icon: "<i class=wi-users aria-hidden=true></i>", name: "Free IC Composition Check", more: "ic-check.html",
    price: 0, unit: "online · 2 minutes", badge: "Free", link: "ic-check.html", linkLabel: "Check my IC",
    desc: "Check in 2 minutes whether your Internal Committee meets the PoSH Act, 2013.",
    includes: ["IC composition score", "What meets the Act and what to fix"] },

  { id: "free-eligibility", img: "img/st-computer.jpg", cat: "free", icon: "<i class=wi-compass aria-hidden=true></i>", name: "Free Applicability Checker", more: "eligibility.html",
    price: 0, unit: "online · 1 minute", badge: "Free", link: "eligibility.html", linkLabel: "Check now",
    desc: "Check in one minute whether your organisation must form an Internal Committee, appoint an External Member and file the PoSH annual report.",
    includes: ["Does the PoSH Act apply?", "IC and External Member duties", "Annual report duty"] },

  { id: "free-demo", img: "img/st-video-laptop.jpg", cat: "free", icon: "<i class=wi-laptop aria-hidden=true></i>", name: "Free Corporate PoSH Training Demo", more: "posh-training-demo/#demo",
    price: 0, unit: "online demo", badge: "Free", link: "posh-training-demo/#demo", linkLabel: "Try the demo",
    desc: "Try WE's corporate PoSH e-learning: training demo, employee assessment and personalised certificate.",
    includes: ["Training demo", "Employee assessment", "Personalised demo certificate (not proof of compliance)"] }
];

/* Old item ids that were merged (owner decision 20 Dec 2026). A saved cart or an old link with the old id uses the new one. */
window.WE_ALIASES = { "annual-management": "pkg-partner" };
