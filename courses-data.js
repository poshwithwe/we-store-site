/* ============================================================
   WE FREE COURSES — lessons and final assessments (LMS)
   Pass mark: 95%. Edit text freely; keep the structure.
   Educational content based on the Sexual Harassment of Women at
   Workplace (Prevention, Prohibition and Redressal) Act, 2013 and
   Rules, 2013. Review with a qualified PoSH professional before use.
   ============================================================ */
window.WE_PASS_MARK = 95;
window.WE_COURSES = {

  awareness: {
    id: "awareness", code: "AWR",
    title: "PoSH Awareness for Employees",
    audience: "All employees", duration: "45 min", icon: "<i class=wi-heart aria-hidden=true></i>",
    intro: "Understand what workplace sexual harassment is, where the law applies, how to raise a concern and how to build a respectful workplace.",
    lessons: [
      { title: "The PoSH Act at a glance",
        html: `<p>The <b>Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013</b> — commonly called the <b>PoSH Act</b> — requires every employer in India to prevent sexual harassment, provide a way to complain, and resolve complaints fairly.</p>
<p>The Act built on the Supreme Court's <b>Vishaka guidelines (1997)</b>, which first recognised that sexual harassment at work violates a woman's fundamental rights to equality and to work with dignity.</p>
<ul><li>It protects every woman at the workplace — employees of any kind (permanent, temporary, contract, trainee, intern, volunteer) and also visitors such as clients or vendors.</li>
<li>It applies to the private sector, government, NGOs, hospitals, educational institutions and more.</li>
<li>Many organisations also adopt <b>gender-neutral policies</b> so that every employee is protected under company rules.</li></ul>`,
        check: { q: "Who is protected under the PoSH Act?", options: ["Only permanent women employees", "Any woman at the workplace, including interns, contract staff and visitors", "Only women in government offices"], answer: 1 } },

      { title: "What counts as sexual harassment",
        html: `<p>Under <b>Section 2(n)</b>, sexual harassment includes any one or more of these <b>unwelcome</b> acts or behaviour, directly or by implication:</p>
<ul><li>Physical contact and advances</li><li>A demand or request for sexual favours</li><li>Sexually coloured remarks</li><li>Showing pornography</li><li>Any other unwelcome physical, verbal or non-verbal conduct of a sexual nature</li></ul>
<p><b>Section 3(2)</b> adds situations that may amount to harassment, such as an implied or explicit promise of preferential treatment, a threat of detrimental treatment, a threat about present or future employment, interference with work or creating a hostile or offensive work environment, and humiliating treatment likely to affect health or safety.</p>
<p class="note">What matters is <b>how the behaviour was received</b> (was it unwelcome?), not what the other person says they intended. It can happen in person, by phone, by message, on email or on social media.</p>`,
        check: { q: "Which matters most when deciding whether conduct is sexual harassment?", options: ["Whether the person 'meant it as a joke'", "Whether the conduct was unwelcome to the person receiving it", "Whether it happened during office hours"], answer: 1 } },

      { title: "Where the law applies — the 'workplace'",
        html: `<p>The Act's definition of <b>workplace (Section 2(o))</b> is wide. Besides the office and branches, it covers:</p>
<ul><li>Any place visited by the employee arising out of or during the course of employment</li>
<li><b>Transportation provided by the employer</b> for that journey</li>
<li>Client sites, hotels during official travel, training venues, offsites and work events</li>
<li>Hospitals, nursing homes, sports institutes and stadiums, and a dwelling place or house</li></ul>
<p>Work-related interactions on <b>WhatsApp, email, video calls and other online channels</b> can also fall within the workplace when they arise out of employment.</p>`,
        check: { q: "An incident happens in a cab arranged by the company after a client meeting. Is it covered?", options: ["No — only the office counts", "Yes — employer-provided transport for work is part of the workplace", "Only if it happens before 6 pm"], answer: 1 } },

      { title: "How to raise a concern",
        html: `<ol><li><b>Internal Committee (IC):</b> every employer with 10 or more employees must constitute an IC at each office or unit. Complaints go to the IC.</li>
<li><b>Local Committee (LC):</b> for workplaces with fewer than 10 employees, or when the complaint is against the employer, the District Officer's Local Committee receives it.</li>
<li><b>Time limit:</b> a written complaint should be made within <b>3 months</b> of the incident (or the last incident in a series). The committee may extend this by up to <b>3 more months</b> for recorded reasons.</li>
<li><b>Help to write it:</b> if the woman cannot write, the committee must give reasonable assistance. In some situations (such as physical or mental incapacity, or death) others may file on her behalf.</li></ol>
<p><b>Conciliation</b> is possible only if the aggrieved woman requests it, and <b>no monetary settlement</b> can be its basis. The inquiry must be completed within <b>90 days</b>. During the inquiry she can ask for <b>interim relief</b>, such as a transfer or leave.</p>
<p>Everything about the complaint is <b>confidential</b> (Section 16), and retaliation against a complainant or witness is itself misconduct.</p>`,
        check: { q: "Within what period should a complaint normally be filed?", options: ["Within 7 days", "Within 3 months of the incident (extendable by up to 3 months)", "Within 1 year"], answer: 1 } },

      { title: "Building a respectful workplace",
        html: `<p>Everyone has a role in a safe workplace:</p>
<ul><li><b>Think before you speak or send:</b> jokes, comments on appearance and forwarded "funny" content can be unwelcome.</li>
<li><b>Respect a 'no'</b> — and silence is not consent.</li>
<li><b>Be an active bystander:</b> interrupt the situation, check on the person afterwards, document what you saw and support them in reaching the IC.</li>
<li><b>Keep it confidential:</b> don't share or gossip about complaints.</li></ul>
<p><b>Consequences:</b> proven harassment is misconduct and can lead to action such as a written apology, warning, withholding of promotion or increments, or termination, and compensation may be deducted from salary. A complaint is not "false" simply because it could not be proved; only a deliberately false or malicious complaint can attract action. Employers that fail to comply can be fined up to <b>₹50,000</b>, with higher penalties for repeat violations.</p>`,
        check: { q: "You notice a colleague being repeatedly teased with sexual jokes. What is a good bystander response?", options: ["Ignore it — it's not your business", "Interrupt, check on your colleague, and support them to reach the IC", "Share it in a group chat so others know"], answer: 1 } }
    ],
    quiz: [
      { q: "What is the full name of the PoSH Act?", options: ["Protection of Women at Office Act, 2010", "Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013", "Workplace Dignity Act, 2015", "Indian Labour Harassment Act, 2013"], answer: 1 },
      { q: "Which Supreme Court case laid down the guidelines that preceded the PoSH Act?", options: ["Kesavananda Bharati", "Vishaka v. State of Rajasthan", "Maneka Gandhi", "Puttaswamy"], answer: 1 },
      { q: "Which of these is listed as sexual harassment in Section 2(n)?", options: ["Assigning a tight deadline", "Sexually coloured remarks", "Giving negative performance feedback", "Asking someone to attend a meeting"], answer: 1 },
      { q: "Sending unwelcome sexual messages to a colleague on WhatsApp after hours…", options: ["Is never covered because it's outside office hours", "Can be sexual harassment when connected with work", "Is only covered if sent from a company phone", "Is acceptable if deleted later"], answer: 1 },
      { q: "A promise of promotion in return for a sexual favour is an example of…", options: ["Normal negotiation", "Implied or explicit promise of preferential treatment — harassment", "A performance incentive", "Mentoring"], answer: 1 },
      { q: "Who decides whether conduct was 'unwelcome'?", options: ["The person who did it", "The experience of the person receiving it", "The manager", "The HR policy only"], answer: 1 },
      { q: "Which of these is NOT part of the 'workplace' under the Act?", options: ["A client's office visited for work", "A cab provided by the employer for work travel", "A hotel during official travel", "A private family function with no link to work"], answer: 3 },
      { q: "An intern is harassed by a manager. Is she protected?", options: ["No, only employees on payroll are protected", "Yes, interns and trainees are protected", "Only after 6 months of internship", "Only if she has a contract"], answer: 1 },
      { q: "Employers with how many employees must constitute an Internal Committee?", options: ["5 or more", "10 or more", "50 or more", "100 or more"], answer: 1 },
      { q: "Where can a woman complain if her workplace has fewer than 10 employees?", options: ["Nowhere", "The Local Committee set up by the District Officer", "Only the police", "The company owner"], answer: 1 },
      { q: "What is the normal time limit to file a complaint?", options: ["30 days", "3 months, extendable by up to 3 months", "6 years", "No time limit"], answer: 1 },
      { q: "If the aggrieved woman cannot write the complaint, the committee should…", options: ["Reject it", "Give reasonable assistance to put it in writing", "Ask her to hire a lawyer", "Wait until she can write"], answer: 1 },
      { q: "Conciliation under the Act…", options: ["Is compulsory in every case", "Happens only at the request of the aggrieved woman, and cannot be based on money", "Requires the respondent to pay compensation", "Replaces the inquiry in all cases"], answer: 1 },
      { q: "Within how many days must the inquiry be completed?", options: ["30 days", "60 days", "90 days", "1 year"], answer: 2 },
      { q: "Which is an example of interim relief during an inquiry?", options: ["Promoting the complainant", "Transferring the complainant or respondent, or granting leave", "Closing the case", "Publishing the details"], answer: 1 },
      { q: "Details of a complaint and inquiry are…", options: ["Shared on the notice board", "Confidential under Section 16", "Shared with all team members", "Posted on social media"], answer: 1 },
      { q: "A complaint could not be proved by evidence. This means…", options: ["It is automatically a false complaint", "It is not, by itself, a false or malicious complaint", "The complainant must be dismissed", "The complainant must pay a fine"], answer: 1 },
      { q: "Which is a good bystander action?", options: ["Laughing along", "Interrupting, checking on the person and supporting them to report", "Filming and sharing it", "Telling the person to toughen up"], answer: 1 },
      { q: "Proven harassment can lead to which action?", options: ["Nothing", "Disciplinary action such as warning, withholding increments or termination", "A promotion", "Only a verbal reminder"], answer: 1 },
      { q: "What maximum fine can apply to an employer for non-compliance (first offence)?", options: ["₹5,000", "₹10,000", "₹50,000", "No fine"], answer: 2 }
    ]
  },

  hric: {
    id: "hric", code: "HIC",
    title: "PoSH Basics for HR & IC Members",
    audience: "HR, managers & IC members", duration: "60 min", icon: "<i class=wi-users aria-hidden=true></i>",
    intro: "Learn employer duties, how an Internal Committee is constituted, and how complaints are received, inquired into and reported — fairly and on time.",
    lessons: [
      { title: "Employer duties (Section 19)",
        html: `<p>Every employer must:</p>
<ul><li>Provide a safe working environment, including from visitors and third parties.</li>
<li>Constitute an <b>Internal Committee</b> at every office or unit with 10 or more employees.</li>
<li>Display the <b>penal consequences</b> of sexual harassment and the <b>IC's details</b> at a conspicuous place.</li>
<li>Run regular <b>awareness programmes</b> for employees and <b>orientation programmes</b> for IC members.</li>
<li>Provide the IC with facilities, and help secure the attendance of the respondent and witnesses.</li>
<li>Treat sexual harassment as <b>misconduct</b> under service rules and act on IC recommendations.</li>
<li>Help the woman file a criminal complaint if she chooses, and monitor timely submission of IC reports.</li></ul>`,
        check: { q: "Which is an employer duty under Section 19?", options: ["Keep the IC members' names secret", "Display penal consequences and IC details at a conspicuous place", "Hold awareness sessions only if there's a complaint"], answer: 1 } },

      { title: "Constituting the Internal Committee (Section 4)",
        html: `<p>The IC is constituted by a <b>written order</b> of the employer and must include:</p>
<ul><li><b>Presiding Officer:</b> a woman employed at a senior level. If none is available, one may be nominated from another office or unit of the same employer.</li>
<li><b>At least two members</b> from among employees, preferably committed to the cause of women, or with experience in social work or legal knowledge.</li>
<li><b>One External Member</b> from an NGO or association committed to the cause of women, or a person familiar with issues relating to sexual harassment.</li></ul>
<p><b>At least one-half</b> of the members nominated must be women. Members hold office for <b>not more than 3 years</b>. The External Member is paid fees or allowances for holding proceedings.</p>`,
        check: { q: "Who must be the Presiding Officer of the IC?", options: ["The CEO", "A woman employed at a senior level", "The External Member"], answer: 1 } },

      { title: "Receiving a complaint and conciliation",
        html: `<ol><li>The aggrieved woman submits a <b>written complaint</b> within 3 months (extendable by up to 3 months for recorded reasons). The Rules ask for six copies, with supporting documents and names and addresses of witnesses.</li>
<li>The IC sends a copy to the <b>respondent within 7 working days</b>.</li>
<li>The respondent files a reply, with documents and witnesses, within <b>10 working days</b>.</li>
<li><b>Conciliation (Section 10):</b> before starting the inquiry, and only at the woman's request, the IC may try to settle the matter. <b>No monetary settlement</b> can be the basis. If settled, the IC records it, gives copies to both parties and no further inquiry is held.</li></ol>
<p class="note">Acknowledge every complaint, keep a register, and protect confidentiality from day one.</p>`,
        check: { q: "Can a conciliation settlement include payment of money to the complainant?", options: ["Yes, that's the usual approach", "No — monetary settlement cannot be the basis of conciliation", "Only if both sides agree"], answer: 1 } },

      { title: "Conducting a fair inquiry (Section 11)",
        html: `<ul><li>Follow the <b>principles of natural justice</b>: both parties are heard, see the evidence against them, and may present witnesses.</li>
<li>A <b>minimum of three members including the Presiding Officer</b> must be present for the inquiry.</li>
<li>Parties may <b>not bring a legal practitioner</b> to represent them before the IC.</li>
<li>The IC has the powers of a <b>civil court</b> for summoning and examining persons on oath, and requiring discovery and production of documents.</li>
<li>The inquiry must be completed within <b>90 days</b>.</li>
<li>On the woman's written request, the IC may recommend <b>interim relief</b> (Section 12), such as transferring either party, granting leave of up to 3 months, or restraining the respondent from reporting on her work.</li></ul>`,
        check: { q: "What is the minimum quorum for an IC inquiry?", options: ["Only the Presiding Officer", "Three members, including the Presiding Officer", "All members including the employer"], answer: 1 } },

      { title: "Report, action and annual compliance",
        html: `<ul><li><b>Inquiry report (Section 13):</b> the IC gives its findings to the employer within <b>10 days</b> of completing the inquiry, and copies are made available to both parties.</li>
<li><b>Employer action:</b> the employer acts on the recommendations within <b>60 days</b>. Actions under service rules can include a written apology, warning, reprimand or censure, withholding promotion or increments, counselling or community service, and termination.</li>
<li><b>Compensation (Section 15):</b> the IC may recommend deduction from the respondent's salary considering mental trauma, loss of career opportunity, medical expenses and the respondent's means.</li>
<li><b>Appeal (Section 18):</b> a party may appeal within <b>90 days</b> of the recommendations.</li>
<li><b>Confidentiality (Sections 16–17):</b> identities and proceedings must not be published. Breach can attract a penalty under the service rules.</li>
<li><b>Annual report (Section 21):</b> the IC prepares an annual report for the employer and the District Officer. The employer also includes the number of cases and their disposal in its annual report (Section 22).</li>
<li><b>Penalty (Section 26):</b> non-compliance can attract a fine of up to <b>₹50,000</b>. Repeat violations can attract double the punishment and cancellation of licence or registration.</li></ul>`,
        check: { q: "Within how many days must the employer act on the IC's recommendations?", options: ["10 days", "60 days", "1 year"], answer: 1 } }
    ],
    quiz: [
      { q: "Which section lists the duties of the employer?", options: ["Section 4", "Section 9", "Section 19", "Section 26"], answer: 2 },
      { q: "An IC is mandatory at each office or unit with…", options: ["5 or more employees", "10 or more employees", "20 or more employees", "100 or more employees"], answer: 1 },
      { q: "The IC is constituted by…", options: ["A verbal announcement", "A written order of the employer", "The District Officer", "An employee vote"], answer: 1 },
      { q: "The Presiding Officer must be…", options: ["Any male manager", "A woman employed at a senior level", "An outside lawyer", "The HR intern"], answer: 1 },
      { q: "How many members from among employees must be on the IC at minimum?", options: ["One", "Two", "Five", "Ten"], answer: 1 },
      { q: "The External Member should come from…", options: ["A competitor company", "An NGO/association committed to women's cause, or a person familiar with sexual harassment issues", "The respondent's family", "The board of directors"], answer: 1 },
      { q: "What proportion of nominated IC members must be women?", options: ["At least one-third", "At least one-half", "All", "None required"], answer: 1 },
      { q: "Maximum term of an IC member is…", options: ["1 year", "2 years", "3 years", "5 years"], answer: 2 },
      { q: "After receiving a complaint, the IC sends a copy to the respondent within…", options: ["24 hours", "7 working days", "30 days", "90 days"], answer: 1 },
      { q: "The respondent must reply within…", options: ["10 working days", "3 months", "1 day", "60 days"], answer: 0 },
      { q: "Conciliation can be initiated…", options: ["By the respondent alone", "Only at the request of the aggrieved woman", "By the employer at any time", "Only after the final report"], answer: 1 },
      { q: "A conciliation settlement…", options: ["Must include money", "Cannot be based on monetary settlement", "Requires court approval", "Is kept secret from both parties"], answer: 1 },
      { q: "Minimum members needed to conduct an inquiry hearing?", options: ["1", "2", "3 including the Presiding Officer", "All members"], answer: 2 },
      { q: "Can a party bring a lawyer to represent them before the IC?", options: ["Yes, always", "No, legal practitioners are not allowed to represent parties", "Only the respondent", "Only the complainant"], answer: 1 },
      { q: "The IC has powers similar to a civil court for…", options: ["Sending people to jail", "Summoning and examining persons and requiring production of documents", "Imposing criminal fines", "Arresting the respondent"], answer: 1 },
      { q: "The inquiry must be completed within…", options: ["30 days", "60 days", "90 days", "6 months"], answer: 2 },
      { q: "The IC report is given to the employer within how many days of completing the inquiry?", options: ["10 days", "30 days", "60 days", "90 days"], answer: 0 },
      { q: "An appeal against IC recommendations can be filed within…", options: ["7 days", "30 days", "90 days", "1 year"], answer: 2 },
      { q: "The IC's annual report goes to…", options: ["Only the HR team", "The employer and the District Officer", "Newspapers", "The respondent"], answer: 1 },
      { q: "Maximum fine on an employer for non-compliance (first contravention)?", options: ["₹10,000", "₹25,000", "₹50,000", "₹1,00,000"], answer: 2 }
    ]
  }
};
