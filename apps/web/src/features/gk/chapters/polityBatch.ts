import { makeGkQ, type GkChapterContent } from '../gkTypes.js';

export const CONSTITUTION_PREAMBLE_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-PO-001',
  slug: 'constitution-history-preamble',
  branch: 'polity',
  branchLabel: 'Indian Polity & Constitution',
  title: 'Historical Background, Constituent Assembly & Preamble',
  classification: 'official',
  sourceReferences: ['Constitution of India (indiacode.nic.in)', 'NCERT Class XI Indian Constitution at Work'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'The Constitution of India (adopted 26 November 1949; effective 26 January 1950) is the supreme law of the republic. Knowing its evolution, Drafting Committee, borrowed sources, and Preamble keywords makes the rest of Indian Polity click immediately.',
  part2Prerequisites: ['Modern India constitutional Acts overview (GK-IH-006) helps.'],
  part3LearningObjectives: [
    'Trace key constitutional steps from Regulating Act 1773 to Indian Independence Act 1947.',
    'Recall Constituent Assembly leadership, key committees, and adoption vs commencement dates.',
    'Explain every Preamble keyword and the 42nd Amendment (1976) additions.',
  ],
  part4Theory: [
    'Early British statutes shaped Indian administration: Regulating Act 1773 (Governor-General of Bengal), Charter Act 1833 (Governor-General of India — Bentinck), Government of India Act 1858 (Crown rule & Viceroy — Canning), Act of 1909 (separate electorates), Act of 1919 (provincial dyarchy), and Act of 1935 (federal blueprint, provincial autonomy, Federal Court).',
    'Under the Cabinet Mission Plan (1946), the Constituent Assembly first met on 9 December 1946 (interim president Dr. Sachchidananda Sinha; permanent president Dr. Rajendra Prasad). Dr. B.R. Ambedkar chaired the 7-member Drafting Committee. Final drafting took 2 years, 11 months, and 18 days; it was adopted on 26 Nov 1949 (Constitution Day) and enforced on 26 Jan 1950 (commemorating 1930 Purna Swaraj Day).',
    'The Preamble reflects Jawaharlal Nehru’s Objectives Resolution. It declares India a Sovereign, Socialist, Secular, Democratic, Republic (Socialist, Secular, and Integrity were added ONCE by the 42nd Constitutional Amendment Act, 1976). In Kesavananda Bharati (1973), the Supreme Court held that the Preamble IS part of the Constitution and subject to the Basic Structure Doctrine.',
  ],
  part5Definitions: [
    { term: 'Republic', definition: 'Head of state (President) is elected — never a hereditary monarch.' },
    { term: 'Basic Structure Doctrine', definition: 'SC ruling (Kesavananda Bharati, 1973) that Parliament may amend the Constitution but cannot destroy its core framework.' },
  ],
  part6CoreConcepts: [
    { heading: 'Key Borrowed Features', explanation: 'UK (Parliamentary system, rule of law, single citizenship); USA (Fundamental Rights, judicial review, impeachment); Ireland (DPSP); Canada (strong Centre); Australia (Concurrent List); Germany/Weimar (suspension of FRs during emergency); USSR (Fundamental Duties).' },
    { heading: 'Objective Resolution → Preamble', explanation: 'Moved by Jawaharlal Nehru on 13 December 1946; adopted 22 January 1947.' },
  ],
  part7ImportantFacts: [
    { fact: '26 November 1949 vs 26 January 1950', context: 'Adopted (Constitution Day) = 26 Nov 1949; Commenced (Republic Day) = 26 Jan 1950.' },
    { fact: '42nd Amendment Act (1976)', context: 'The only amendment ever to alter the Preamble (added Socialist, Secular, Integrity).' },
  ],
  part8Classifications: [
    {
      title: 'Constitutional Borrowings Quick Map',
      headers: ['Feature', 'Borrowed From'],
      rows: [
        ['Parliamentary Govt & Writs', 'United Kingdom'],
        ['Fundamental Rights & Judicial Review', 'USA'],
        ['DPSP', 'Ireland'],
        ['Fundamental Duties', 'USSR (now Russia)'],
        ['Amendment Procedure', 'South Africa'],
        ['Concurrent List & Joint Sitting', 'Australia'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'timeline',
    title: 'Making of the Constitution',
    items: [
      { marker: '9 Dec 1946', detail: 'First sitting of Constituent Assembly.' },
      { marker: '13 Dec 1946', detail: 'Nehru moves Objectives Resolution.' },
      { marker: '29 Aug 1947', detail: 'Drafting Committee formed (Chair: Dr. B.R. Ambedkar).' },
      { marker: '26 Nov 1949', detail: 'Constitution adopted.' },
      { marker: '26 Jan 1950', detail: 'Constitution enters full force (Republic Day).' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Spotting non-original Preamble words',
      prompt: 'Which word was NOT in the original 1950 Preamble: Sovereign, Democratic, Secular, or Republic?',
      steps: ['Original 1950: Sovereign, Democratic, Republic.', '42nd Amendment (1976) added: Socialist, Secular, Integrity.'],
      answer: 'Secular',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('po1-b1', 'polity', 'GK-PO-001', 'Assembly', 'beginner', 'Who chaired the Drafting Committee of the Indian Constituent Assembly?', ['Dr. Rajendra Prasad', 'Dr. B.R. Ambedkar', 'Jawaharlal Nehru', 'Sardar Patel'], 'B', 'Dr. B.R. Ambedkar chaired the 7-member Drafting Committee; Dr. Rajendra Prasad was Assembly President.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('po1-i1', 'polity', 'GK-PO-001', 'Sources', 'intermediate', 'The Directive Principles of State Policy (DPSP) in the Indian Constitution were inspired by the Constitution of:', ['USA', 'Ireland', 'Canada', 'Australia'], 'B', 'Ireland provided DPSP; USA provided Fundamental Rights.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('po1-a1', 'polity', 'GK-PO-001', 'Preamble', 'advanced', 'Which three words were added to the Preamble by the 42nd Amendment Act, 1976?', ['Federal, Socialist, Secular', 'Socialist, Secular, Integrity', 'Democratic, Secular, Unity', 'Sovereign, Secular, Fraternity'], 'B', 'The 42nd Amendment inserted Socialist, Secular, and Integrity.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('po1-c1', 'polity', 'GK-PO-001', 'Landmark Case', 'cds_level', 'In which landmark case did the Supreme Court declare the Preamble an integral part of the Constitution and establish the Basic Structure Doctrine?', ['Berubari Union (1960)', 'Kesavananda Bharati (1973)', 'Golaknath (1967)', 'Minerva Mills (1980)'], 'B', 'Kesavananda Bharati (1973, 13-judge bench) overruled Berubari’s view on Preamble and articulated Basic Structure.'),
    makeGkQ('po1-c2', 'polity', 'GK-PO-001', 'British Acts', 'cds_level', 'Which Act created the office of "Governor-General of India" for the first time?', ['Regulating Act, 1773', 'Pitt’s India Act, 1784', 'Charter Act, 1833', 'Charter Act, 1853'], 'C', 'Charter Act of 1833 elevated the Governor-General of Bengal to Governor-General of India (Lord William Bentinck).'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Exact Sequence of Preamble Ideals', method: 'S-S-S-D-R (Sovereign, Socialist, Secular, Democratic, Republic) and J-L-E-F (Justice, Liberty, Equality, Fraternity).', whenToUse: 'CDS sequence questions.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Calling Preamble enforceable in court.', correction: 'The Preamble is non-justiciable — it guides interpretation but cannot be enforced independently.' },
  ],
  part18ChapterTest: [
    makeGkQ('po1-t1', 'polity', 'GK-PO-001', 'Dates', 'beginner', 'Constitution Day (Samvidhan Diwas) is observed on:', ['26 January', '15 August', '26 November', '2 October'], 'C', 'Adopted 26 November 1949.'),
    makeGkQ('po1-t2', 'polity', 'GK-PO-001', 'Sources', 'intermediate', 'Fundamental Duties in Part IV-A were inspired by:', ['UK', 'USA', 'USSR', 'Germany'], 'C', 'Borrowed from the former USSR via the 42nd Amendment (1976).'),
    makeGkQ('po1-t3', 'polity', 'GK-PO-001', 'Assembly', 'intermediate', 'Who served as the permanent President of the Constituent Assembly?', ['B.N. Rau', 'Dr. Rajendra Prasad', 'B.R. Ambedkar', 'Maulana Azad'], 'B', 'Dr. Rajendra Prasad was elected permanent President on 11 Dec 1946.'),
    makeGkQ('po1-t4', 'polity', 'GK-PO-001', 'Terms', 'cds_level', 'In constitutional usage, the term "Republic" signifies that India:', ['Has a parliamentary legislature', 'Has an elected Head of State rather than a hereditary monarch', 'Maintains a federal list', 'Has a secular judiciary'], 'B', 'The President of India is indirectly elected for a fixed term.'),
    makeGkQ('po1-t5', 'polity', 'GK-PO-001', 'Sources', 'cds_level', 'The "Concurrent List" in India’s Seventh Schedule was borrowed from:', ['Canada', 'Australia', 'Japan', 'South Africa'], 'B', 'Australia inspired both the Concurrent List and joint sitting of Parliament.'),
  ],
  part19RevisionNotes: [
    '26 Nov 1949 (adopted); 26 Jan 1950 (enforced). Ambedkar = Drafting Chair; Rajendra Prasad = Assembly President.',
    '42nd Amendment (1976) added Socialist, Secular, Integrity. Kesavananda Bharati (1973) = Basic Structure.',
    'Sources: UK (Parliament), USA (FR), Ireland (DPSP), USSR (Duties), Australia (Concurrent List).',
  ],
  part20RecommendedNext: { title: 'Fundamental Rights, DPSP, Fundamental Duties & Citizenship', targetSlug: 'fundamental-rights-dpsp-duties', reason: 'Covers the exact Articles most tested in CDS Polity.' },
};

export const FR_DPSP_DUTIES_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-PO-002',
  slug: 'fundamental-rights-dpsp-duties',
  branch: 'polity',
  branchLabel: 'Indian Polity & Constitution',
  title: 'Fundamental Rights, DPSP, Fundamental Duties & Citizenship',
  classification: 'official',
  sourceReferences: ['Constitution of India Parts II, III, IV, IV-A (indiacode.nic.in)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Parts III, IV, and IV-A represent the soul of the Constitution: enforceable Fundamental Rights (Articles 12–35), welfare-guiding Directive Principles (Articles 36–51), and citizen Fundamental Duties (Article 51A). Almost every CDS paper tests these Articles and the 5 writs.',
  part2Prerequisites: ['Constitutional History & Preamble (GK-PO-001).'],
  part3LearningObjectives: [
    'Map all 6 Fundamental Right groups (Articles 14–32) and remember which apply ONLY to citizens.',
    'Distinguish the 5 Supreme Court / High Court writs accurately.',
    'Contrast Fundamental Rights (justiciable) vs DPSP (non-justiciable) and recall Article 51A duties.',
  ],
  part4Theory: [
    'Six Fundamental Rights (Part III): Right to Equality (14–18), Right to Freedom (19–22), Right against Exploitation (23–24), Freedom of Religion (25–28), Cultural & Educational Rights (29–30), Constitutional Remedies (32 — called "heart and soul" by Dr. Ambedkar). Right to Property (Art. 31) was moved to legal right Art. 300A by the 44th Amendment (1978)!',
    'Only 5 Fundamental Rights apply EXCLUSIVELY to Indian citizens (not foreigners): Articles 15, 16, 19, 29, and 30. All others (like Art. 14 equality before law, Art. 21 life & liberty) protect both citizens and foreigners.',
    'Part IV DPSP (Articles 36–51) guides socioeconomic welfare (e.g., Art. 40 Village Panchayats, Art. 44 Uniform Civil Code, Art. 50 Separation of Judiciary & Executive). Part IV-A (Article 51A) added 10 Fundamental Duties via the 42nd Amendment (Swaran Singh Committee, 1976); the 86th Amendment (2002) added the 11th duty (education for children aged 6–14) alongside Art. 21A.',
  ],
  part5Definitions: [
    { term: 'Justiciable', definition: 'Directly enforceable in court — Fundamental Rights are justiciable; DPSP and Duties are non-justiciable.' },
    { term: 'Single Citizenship', definition: 'Indians hold only Indian citizenship (no separate state citizenship); governed by Articles 5–11 and Citizenship Act 1955.' },
  ],
  part6CoreConcepts: [
    { heading: 'Five Constitutional Writs (Art. 32 & 226)', explanation: 'Habeas Corpus (produce the body — illegal detention), Mandamus (command public official to perform duty), Prohibition (higher court stops lower court exceeding jurisdiction), Certiorari (quash/transfer completed order), Quo Warranto (challenge authority to hold public office).' },
    { heading: 'Emergency Suspension Rule (44th Amendment)', explanation: 'Articles 20 and 21 can NEVER be suspended even during a National Emergency!' },
  ],
  part7ImportantFacts: [
    { fact: 'Article 17 & Article 21A', context: 'Art. 17 abolishes untouchability; Art. 21A guarantees free elementary education (6–14 yrs, 86th Amendment 2002).' },
    { fact: 'Article 32 vs Article 226', context: 'SC issues writs under Art. 32 (FRs only); HCs issue writs under Art. 226 (broader: FRs + other legal rights).' },
    { fact: 'Citizenship Acquisition (1955 Act)', context: '5 ways: Birth, Descent, Registration, Naturalisation, Incorporation of territory.' },
  ],
  part8Classifications: [
    {
      title: 'Quick Comparison: FR vs DPSP vs Duties',
      headers: ['Feature', 'Fundamental Rights', 'DPSP', 'Fundamental Duties'],
      rows: [
        ['Part / Articles', 'Part III (12–35)', 'Part IV (36–51)', 'Part IV-A (51A)'],
        ['Justiciable?', 'Yes (Art. 32/226)', 'No', 'No'],
        ['Applies To', 'Mostly all; 15,16,19,29,30 citizens only', 'State policy guidance', 'Citizens only'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'table',
    title: 'Key Articles Cheat-Sheet (Part III & IV)',
    items: [
      { marker: 'Art. 14 / 17 / 18', detail: 'Equality before law / Abolition of untouchability / Abolition of titles.' },
      { marker: 'Art. 19 / 20 / 21', detail: '6 freedoms / Protection in conviction / Life & personal liberty.' },
      { marker: 'Art. 23–24', detail: 'No forced labour & trafficking / No child labour below 14 in hazardous jobs.' },
      { marker: 'Art. 40 / 44 / 50', detail: 'Gram Panchayats / Uniform Civil Code / Judiciary–Executive separation.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Selecting the right writ',
      prompt: 'Which writ challenges whether a person legally holds a public office?',
      steps: ['"Quo Warranto" literally means "by what authority/warrant?".', 'Distinct from Habeas Corpus (detention) or Mandamus (perform duty).'],
      answer: 'Quo Warranto',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('po2-b1', 'polity', 'GK-PO-002', 'Articles', 'beginner', 'Which Article of the Indian Constitution abolishes Untouchability?', ['Article 14', 'Article 17', 'Article 21', 'Article 23'], 'B', 'Article 17 abolishes untouchability and forbids its practice in any form.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('po2-i1', 'polity', 'GK-PO-002', 'Writs', 'intermediate', 'Which writ literally translates to "have the body" and guards against unlawful detention?', ['Mandamus', 'Habeas Corpus', 'Certiorari', 'Quo Warranto'], 'B', 'Habeas Corpus directs authorities to produce a detained person before the court.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('po2-a1', 'polity', 'GK-PO-002', 'Amendments', 'advanced', 'Which Constitutional Amendment removed Right to Property from Fundamental Rights and made it a legal right under Article 300A?', ['42nd Amendment', '44th Amendment (1978)', '73rd Amendment', '86th Amendment'], 'B', 'The 44th Amendment Act, 1978 shifted property rights to Art. 300A.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('po2-c1', 'polity', 'GK-PO-002', 'Citizens Only', 'cds_level', 'Which set of Fundamental Rights is available EXCLUSIVELY to citizens of India (and NOT foreigners)?', ['Articles 14, 20, 21', 'Articles 15, 16, 19, 29, 30', 'Articles 25, 26, 27', 'Articles 23, 24, 32'], 'B', 'Only Articles 15, 16, 19, 29, and 30 are restricted to Indian citizens.'),
    makeGkQ('po2-c2', 'polity', 'GK-PO-002', 'Emergency', 'cds_level', 'Even during a National Emergency, which two Fundamental Rights can NEVER be suspended?', ['Articles 14 and 19', 'Articles 20 and 21', 'Articles 19 and 22', 'Articles 25 and 29'], 'B', 'After the 44th Amendment, Articles 20 (conviction safeguards) and 21 (life & liberty) cannot be suspended.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Citizen-Only Code: 15-16-19-29-30', method: 'Memorise those 5 numbers; every other FR covers foreigners too.', whenToUse: 'CDS statement MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Thinking Fundamental Duties existed in the original 1950 Constitution.', correction: 'Added in 1976 (42nd Amendment, Swaran Singh Committee); 11th duty added in 2002 (86th Amendment).' },
  ],
  part18ChapterTest: [
    makeGkQ('po2-t1', 'polity', 'GK-PO-002', 'DPSP', 'beginner', 'Article 44 of the Indian Constitution deals with:', ['Village Panchayats', 'Uniform Civil Code', 'Free legal aid', 'International peace'], 'B', 'Art. 44 = UCC; Art. 40 = Village Panchayats; Art. 51 = International peace.'),
    makeGkQ('po2-t2', 'polity', 'GK-PO-002', 'Duties', 'intermediate', 'Fundamental Duties were added on the recommendation of which committee?', ['Sarkaria Committee', 'Swaran Singh Committee', 'Balwant Rai Mehta Committee', 'Kelkar Committee'], 'B', 'Swaran Singh Committee recommended Part IV-A (42nd Amendment, 1976).'),
    makeGkQ('po2-t3', 'polity', 'GK-PO-002', 'Remedies', 'intermediate', 'Who described Article 32 as the "heart and soul" of the Indian Constitution?', ['Jawaharlal Nehru', 'Dr. B.R. Ambedkar', 'Mahatma Gandhi', 'Sardar Patel'], 'B', 'Dr. Ambedkar called Right to Constitutional Remedies the heart and soul.'),
    makeGkQ('po2-t4', 'polity', 'GK-PO-002', 'Writs', 'cds_level', 'Which writ is issued by a higher court to a public official directing them to perform a legal duty they refused?', ['Mandamus', 'Prohibition', 'Quo Warranto', 'Habeas Corpus'], 'A', 'Mandamus means "we command".'),
    makeGkQ('po2-t5', 'polity', 'GK-PO-002', 'Education', 'cds_level', 'Article 21A (Right to free and compulsory education, ages 6–14) was inserted by which Amendment?', ['73rd', '86th (2002)', '91st', '101st'], 'B', 'The 86th Amendment inserted Art. 21A, updated Art. 45, and added the 11th Fundamental Duty.'),
  ],
  part19RevisionNotes: [
    'Citizen-only FRs: 15, 16, 19, 29, 30. Never suspended: 20 & 21.',
    'Property moved to 300A (44th Amend 1978); Duties added 42nd Amend (Swaran Singh); Art. 21A 86th Amend.',
    '5 writs: Habeas Corpus, Mandamus, Prohibition, Certiorari, Quo Warranto.',
  ],
  part20RecommendedNext: { title: 'Union Executive & Parliament of India', targetSlug: 'union-executive-parliament', reason: 'Explains how laws are actually passed and executed at the Centre.' },
};

export const UNION_PARLIAMENT_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-PO-003',
  slug: 'union-executive-parliament',
  branch: 'polity',
  branchLabel: 'Indian Polity & Constitution',
  title: 'Union Executive & Parliament of India',
  classification: 'official',
  sourceReferences: ['Constitution of India Part V (indiacode.nic.in)', 'NCERT Class XI Indian Constitution at Work'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'In India’s parliamentary democracy, the President is the nominal/constitutional head of state while real executive power rests with the Prime Minister and Council of Ministers, collectively responsible to the Lok Sabha.',
  part2Prerequisites: ['FR, DPSP & Duties (GK-PO-002).'],
  part3LearningObjectives: [
    'Know election, term, powers, and impeachment of the President and Vice-President.',
    'Compare Lok Sabha and Rajya Sabha composition, powers, and Money Bill procedure (Art. 110).',
    'Recall key parliamentary tools: Joint Sitting (Art. 108), Ordinance (Art. 123), and No-Confidence Motion.',
  ],
  part4Theory: [
    'The President (minimum age 35, 5-year term) is elected indirectly by an Electoral College comprising ONLY elected members of Parliament and elected members of State/UT Legislative Assemblies (nominated members do NOT vote!). Impeachment (Art. 61) requires "violation of the Constitution" and a 2/3rds majority of total membership of both Houses. The Vice-President (min age 35, elected by all MPs) is ex-officio Chairman of Rajya Sabha.',
    'The PM and Council of Ministers (capped at 15% of Lok Sabha strength by 91st Amendment, 2003) are collectively responsible to the Lok Sabha (Art. 75).',
    'Parliament = President + Lok Sabha (House of the People, max 550 elected post-104th Amendment removal of Anglo-Indian nomination; min age 25) + Rajya Sabha (Council of States, max 250 — 238 elected + 12 nominated; permanent House, 1/3rd retire every 2 years; min age 30). Money Bills (Art. 110, certified exclusively by Speaker) can ONLY start in Lok Sabha; Rajya Sabha can hold them at most 14 days. Joint Sitting (Art. 108) is summoned by the President and presided over by the Speaker (never for Money or Constitutional Amendment bills).',
  ],
  part5Definitions: [
    { term: 'Money Bill (Art. 110)', definition: 'Bill dealing solely with taxation, borrowing, or Consolidated Fund; certified finally by Lok Sabha Speaker.' },
    { term: 'Ordinance (Art. 123)', definition: 'Temporary law issued by the President when Parliament is not in session; lapses 6 weeks after reassembly unless approved.' },
  ],
  part6CoreConcepts: [
    { heading: 'No-Confidence Motion', explanation: 'Can be moved ONLY in the Lok Sabha (requires support of 50 members to admit); if passed, the entire Council of Ministers must resign.' },
    { heading: 'Three Parliamentary Funds', explanation: 'Consolidated Fund of India (Art. 266 — requires parliamentary approval to withdraw), Public Account (Art. 266), Contingency Fund (Art. 267 — President’s disposal for urgent needs).' },
  ],
  part7ImportantFacts: [
    { fact: 'Minimum Age Ladder', context: 'Gram Panchayat = 21 | Lok Sabha / Assembly = 25 | Rajya Sabha / Council = 30 | President / VP / Governor = 35.' },
    { fact: 'Attorney General of India (Art. 76)', context: 'Highest law officer of India; may speak in Parliament without voting rights.' },
    { fact: 'Pocket Veto', context: 'Used famously by President Giani Zail Singh on the Indian Post Office (Amendment) Bill.' },
  ],
  part8Classifications: [
    {
      title: 'Lok Sabha vs Rajya Sabha',
      headers: ['Feature', 'Lok Sabha', 'Rajya Sabha'],
      rows: [
        ['Term', '5 years (can be dissolved earlier)', 'Permanent (1/3rd retire every 2 yrs)'],
        ['Minimum Age', '25 years', '30 years'],
        ['Money Bill Power', 'Originates & dominates', 'Max 14 days to recommend'],
        ['Unique Power', 'No-Confidence Motion', 'Art. 249 (State List) & Art. 312 (All-India Services)'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'table',
    title: 'Key Part V Constitutional Articles',
    items: [
      { marker: 'Art. 52 / 61 / 72', detail: 'President / Impeachment / Pardoning powers.' },
      { marker: 'Art. 76 / 108 / 110', detail: 'Attorney General / Joint Sitting / Money Bill.' },
      { marker: 'Art. 112 / 123', detail: 'Annual Financial Statement (Budget) / Ordinance power.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Checking Joint Sitting eligibility',
      prompt: 'Can the President call a Joint Sitting (Art. 108) to break a deadlock on a Constitutional Amendment Bill?',
      steps: ['Art. 108 applies ONLY to Ordinary and certain Financial Bills.', 'Money Bills and Constitutional Amendment Bills NEVER have a Joint Sitting.'],
      answer: 'No',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('po3-b1', 'polity', 'GK-PO-003', 'Ages', 'beginner', 'What is the minimum age required to contest election to the Rajya Sabha?', ['21 years', '25 years', '30 years', '35 years'], 'C', '25 = Lok Sabha, 30 = Rajya Sabha, 35 = President/VP/Governor.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('po3-i1', 'polity', 'GK-PO-003', 'Money Bill', 'intermediate', 'Who has the final authority to decide whether a Bill is a Money Bill?', ['Prime Minister', 'President', 'Speaker of the Lok Sabha', 'Chief Justice of India'], 'C', 'Article 110(3) vests final certification authority in the Lok Sabha Speaker.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('po3-a1', 'polity', 'GK-PO-003', 'Ordinance', 'advanced', 'An Ordinance promulgated by the President (Art. 123) ceases to operate how long after Parliament reassembles (if not approved earlier)?', ['2 weeks', '6 weeks', '3 months', '6 months'], 'B', '6 weeks from reassembly (max theoretical life = 6 months gap + 6 weeks).'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('po3-c1', 'polity', 'GK-PO-003', 'President Election', 'cds_level', 'Who among the following does NOT participate in the Electoral College for the President of India?', ['Elected members of Lok Sabha', 'Elected members of State Legislative Assemblies', 'Nominated members of Rajya Sabha', 'Elected members of Delhi & Puducherry Assemblies'], 'C', 'Only ELECTED members of both Houses and State/UT Assemblies vote; nominated MPs and all MLCs are excluded.'),
    makeGkQ('po3-c2', 'polity', 'GK-PO-003', 'Rajya Sabha', 'cds_level', 'Under which Article can the Rajya Sabha authorise Parliament to create a new All-India Service?', ['Article 249', 'Article 312', 'Article 356', 'Article 368'], 'B', 'Art. 312 deals with All-India Services (2/3rd majority present & voting in Rajya Sabha); Art. 249 empowers legislating on State List.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Compare President vs VP Election', method: 'President = Elected MPs + Elected MLAs. VP = ALL MPs (both elected & nominated), zero MLAs!', whenToUse: 'Executive comparison MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Saying the President presides over a Joint Sitting.', correction: 'The President SUMMONS it; the Lok Sabha Speaker PRESIDES over it.' },
  ],
  part18ChapterTest: [
    makeGkQ('po3-t1', 'polity', 'GK-PO-003', 'Parliament', 'beginner', 'A Money Bill can be retained by the Rajya Sabha for at most:', ['7 days', '14 days', '30 days', '6 months'], 'B', 'After 14 days, a Money Bill is deemed passed by Parliament.'),
    makeGkQ('po3-t2', 'polity', 'GK-PO-003', 'VP', 'intermediate', 'Who acts as the ex-officio Chairman of the Rajya Sabha?', ['Speaker', 'Vice-President of India', 'Prime Minister', 'Leader of Opposition'], 'B', 'The Vice-President presides over Rajya Sabha sessions.'),
    makeGkQ('po3-t3', 'polity', 'GK-PO-003', 'Size Cap', 'intermediate', 'The 91st Amendment Act (2003) capped the Council of Ministers (including PM) at what percentage of Lok Sabha strength?', ['10%', '12%', '15%', '20%'], 'C', 'Capped at 15% of the total number of Lok Sabha members.'),
    makeGkQ('po3-t4', 'polity', 'GK-PO-003', 'Joint Sitting', 'cds_level', 'Who presides over a Joint Sitting of both Houses of Parliament under Article 108?', ['President', 'Vice-President', 'Speaker of the Lok Sabha', 'Chief Justice of India'], 'C', 'Order: Speaker → Deputy Speaker → Deputy Chairman of Rajya Sabha (never VP).'),
    makeGkQ('po3-t5', 'polity', 'GK-PO-003', 'Budget', 'cds_level', 'The Constitution does not use the word "Budget"; instead Article 112 calls it:', ['Fiscal Statement', 'Annual Financial Statement', 'Union Revenue Bill', 'Consolidated Plan'], 'B', 'Article 112 officially terms it the Annual Financial Statement.'),
  ],
  part19RevisionNotes: [
    'Ages: 21 Panchayat, 25 LS, 30 RS, 35 Pres/VP/Gov. Council cap = 15% (91st Amend).',
    'Money Bill (Art. 110): LS only, Speaker certifies, RS max 14 days. Joint Sitting (Art. 108): Speaker presides.',
    'President = elected MPs + elected MLAs; VP = all MPs. Budget = Art. 112; Ordinance = Art. 123.',
  ],
  part20RecommendedNext: { title: 'Judiciary, State Government, Federalism & Panchayati Raj', targetSlug: 'judiciary-state-gov-federalism', reason: 'Extends governance downward to Courts, States, and local self-government.' },
};

export const JUDICIARY_STATE_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-PO-004',
  slug: 'judiciary-state-gov-federalism',
  branch: 'polity',
  branchLabel: 'Indian Polity & Constitution',
  title: 'Judiciary, State Government, Federalism & Panchayati Raj',
  classification: 'official',
  sourceReferences: ['Constitution of India Parts VI, IX, IX-A, XI (indiacode.nic.in)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'India operates a single integrated judiciary (Supreme Court at top, High Courts in states, subordinate courts below) alongside a cooperative federal structure sharing subjects through the Seventh Schedule and grassroots 3-tier Panchayati Raj.',
  part2Prerequisites: ['Union Executive & Parliament (GK-PO-003).'],
  part3LearningObjectives: [
    'Understand Supreme Court & High Court jurisdictions, retirement ages, and judicial review.',
    'Recall Governor/CM powers and Seventh Schedule Union/State/Concurrent Lists.',
    'Master the 73rd (Panchayati Raj, 11th Schedule) and 74th (Municipalities, 12th Schedule) Amendments.',
  ],
  part4Theory: [
    'Supreme Court judges (Article 124) retire at age 65; High Court judges (Article 214) retire at age 62. Key SC jurisdictions: Original (Art. 131 — federal disputes between Centre & States), Writ (Art. 32), Appellate, and Advisory (Art. 143 — President may seek SC opinion, non-binding).',
    'States mirror the Centre: Governor (appointed by President, holds office during President’s pleasure, ordinance Art. 213), CM & State Council of Ministers. Seventh Schedule splits legislative power into Union List (defence, railways, banking), State List (police, public health, agriculture), and Concurrent List (education, forests, marriage — Parliament prevails on conflict). Residuary powers belong to the Centre (Art. 248).',
    'Grassroots democracy gained constitutional status in 1992: 73rd Amendment (Part IX, 11th Schedule — 29 subjects, 3-tier Panchayati Raj: Gram/Block/Zila, min 1/3rd women reservation, Balwant Rai Mehta legacy) and 74th Amendment (Part IX-A, 12th Schedule — 18 subjects, Urban Local Bodies).',
  ],
  part5Definitions: [
    { term: 'Residuary Power (Art. 248)', definition: 'Authority to legislate on new matters NOT listed in any of the three Seventh Schedule lists — vested in Parliament.' },
    { term: 'Judicial Review', definition: 'Power of SC/HCs to examine and strike down laws violating the Constitution.' },
  ],
  part6CoreConcepts: [
    { heading: '73rd vs 74th Amendments', explanation: '73rd = Panchayats (rural), 11th Schedule, 29 items, 24 April Panchayati Raj Day. 74th = Municipalities (urban), 12th Schedule, 18 items.' },
    { heading: '42nd Amendment Subject Shift', explanation: 'Moved 5 subjects from State List to Concurrent List: Education, Forests, Weights & Measures, Protection of Wild Animals/Birds, Administration of Justice.' },
  ],
  part7ImportantFacts: [
    { fact: 'Retirement Ages', context: 'Supreme Court judge = 65 years; High Court judge = 62 years.' },
    { fact: 'Governor Ordinance Power', context: 'Article 213 (mirroring President’s Art. 123).' },
    { fact: 'Sarkaria Commission (1983)', context: 'Landmark commission reviewing Centre–State federal relations.' },
  ],
  part8Classifications: [
    {
      title: 'Seventh Schedule — Three Legislative Lists',
      headers: ['List', 'Primary Lawmaker', 'Key Examples'],
      rows: [
        ['Union List', 'Parliament', 'Defence, Foreign Affairs, Currency, Railways'],
        ['State List', 'State Legislature', 'Police, Public Health, Agriculture, Local Govt'],
        ['Concurrent List', 'Both (Centre prevails on clash)', 'Education, Forests, Criminal Law, Electricity'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'diagram',
    title: 'Integrated Judicial & Federal Hierarchy',
    items: [
      { marker: 'Apex', detail: 'Supreme Court of India (Art. 124, retirement 65).' },
      { marker: 'State', detail: 'High Courts (Art. 214, Art. 226 writs, retirement 62).' },
      { marker: 'District', detail: 'District & Sessions Courts / Subordinate Judiciary.' },
      { marker: 'Local (1992)', detail: '3-tier Panchayati Raj (73rd Amend) & Municipalities (74th Amend).' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Locating Defence & Police in Seventh Schedule',
      prompt: 'Which Seventh Schedule lists contain "Defence" and "Police"?',
      steps: ['Defence affects entire nation → Union List.', 'Police is a state law-and-order subject → State List.'],
      answer: 'Defence = Union List; Police = State List',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('po4-b1', 'polity', 'GK-PO-004', 'Judiciary', 'beginner', 'At what age does a Judge of the Supreme Court of India retire?', ['60 years', '62 years', '65 years', '70 years'], 'C', 'SC judges retire at 65; High Court judges retire at 62.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('po4-i1', 'polity', 'GK-PO-004', 'Local Govt', 'intermediate', 'Which Constitutional Amendment granted constitutional status to Panchayati Raj Institutions?', ['42nd Amendment', '73rd Amendment (1992)', '74th Amendment (1992)', '86th Amendment'], 'B', '73rd Amendment = Panchayats (11th Schedule); 74th = Municipalities (12th Schedule).'),
  ],
  part13AdvancedPractice: [
    makeGkQ('po4-a1', 'polity', 'GK-PO-004', 'Federalism', 'advanced', 'In India, "Education" and "Forests" currently belong to which list of the Seventh Schedule?', ['Union List', 'State List', 'Concurrent List', 'Residuary List'], 'C', 'The 42nd Amendment (1976) moved Education and Forests from State List to Concurrent List.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('po4-c1', 'polity', 'GK-PO-004', 'SC Advisory', 'cds_level', 'Under which Article can the President of India seek the advisory opinion of the Supreme Court?', ['Article 124', 'Article 131', 'Article 143', 'Article 226'], 'C', 'Article 143 allows Presidential reference; the Court’s opinion is advisory (non-binding).'),
    makeGkQ('po4-c2', 'polity', 'GK-PO-004', 'State Executive', 'cds_level', 'Which Article empowers a State Governor to promulgate an Ordinance when the State Legislature is not in session?', ['Article 123', 'Article 155', 'Article 213', 'Article 248'], 'C', 'Hint: flip 1-2-3 → 2-1-3 (President = Art. 123; Governor = Art. 213).'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Flip Trick: 123 ↔ 213', method: 'President Ordinance = Art. 123; Governor Ordinance = Art. 213.', whenToUse: 'Centre vs State Article MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Confusing 73rd (11th Schedule, 29 subjects) with 74th (12th Schedule, 18 subjects).', correction: '73 = rural Panchayats (11th); 74 = urban Municipalities (12th).' },
  ],
  part18ChapterTest: [
    makeGkQ('po4-t1', 'polity', 'GK-PO-004', 'HC Age', 'beginner', 'A High Court judge holds office until attaining the age of:', ['60 years', '62 years', '65 years', '68 years'], 'B', 'HC = 62; SC = 65.'),
    makeGkQ('po4-t2', 'polity', 'GK-PO-004', 'Residuary', 'intermediate', 'In India, residuary legislative powers (Art. 248) belong to:', ['State Legislatures', 'Parliament (Union)', 'Supreme Court', 'NITI Aayog'], 'B', 'Unlike the USA, India vests residuary powers in the Union Parliament (borrowed from Canada).'),
    makeGkQ('po4-t3', 'polity', 'GK-PO-004', 'Panchayats', 'intermediate', 'How many functional subjects are listed in the Eleventh Schedule (Panchayats)?', ['18', '22', '29', '47'], 'C', '11th Schedule = 29 subjects; 12th Schedule = 18 subjects.'),
    makeGkQ('po4-t4', 'polity', 'GK-PO-004', 'Federal', 'cds_level', 'Which commission (1983) reviewed Centre–State relations in India?', ['Sarkaria Commission', 'Swaran Singh Committee', 'Mandal Commission', 'Kothari Commission'], 'A', 'Sarkaria Commission submitted landmark recommendations on cooperative federalism.'),
    makeGkQ('po4-t5', 'polity', 'GK-PO-004', 'SC Original', 'cds_level', 'Disputes strictly between the Government of India and one or more States fall under the Supreme Court’s:', ['Advisory Jurisdiction (Art. 143)', 'Original Jurisdiction (Art. 131)', 'Review Jurisdiction', 'Special Leave Petition'], 'B', 'Article 131 gives the Supreme Court exclusive original jurisdiction over federal disputes.'),
  ],
  part19RevisionNotes: [
    'SC retirement = 65, HC = 62; Art. 123 (Pres ord.) vs Art. 213 (Gov ord.); Art. 143 advisory.',
    'Seventh Schedule: Union, State, Concurrent (Education/Forests shifted by 42nd Amend); Residuary = Centre.',
    '73rd = Panchayats (11th Sch, 29 items); 74th = Municipalities (12th Sch, 18 items).',
  ],
  part20RecommendedNext: { title: 'Emergency, Amendments, Constitutional Bodies & Schedules', targetSlug: 'emergency-amendments-bodies-schedules', reason: 'Completes Polity with the highest-frequency static tables in CDS.' },
};

export const EMERGENCY_BODIES_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-PO-005',
  slug: 'emergency-amendments-bodies-schedules',
  branch: 'polity',
  branchLabel: 'Indian Polity & Constitution',
  title: 'Emergency, Amendments, Constitutional Bodies & Schedules',
  classification: 'official',
  sourceReferences: ['Constitution of India Parts XV, XVIII, XX & Schedules (indiacode.nic.in)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Rounding out Polity are four favourite CDS tables: the three Emergencies (352/356/360), Constitutional Amendment procedure (Art. 368), Constitutional vs Statutory bodies (EC, CAG, Finance Commission, UPSC vs NHRC, NITI Aayog), and all 12 Schedules.',
  part2Prerequisites: ['Union & State Polity (GK-PO-003, GK-PO-004).'],
  part3LearningObjectives: [
    'Distinguish Articles 352, 356, and 360 grounds, approval deadlines, and historical usage.',
    'Classify major institutions accurately as Constitutional vs Statutory vs Executive.',
    'Memorise all 12 Schedules via the classic TEARS OF OLD PM mnemonic.',
  ],
  part4Theory: [
    'Three Emergency provisions (Part XVIII): National Emergency (Art. 352 — war, external aggression, or "armed rebellion" replacing "internal disturbance" via 44th Amend; Parliament must approve in 1 month), President’s Rule / State Emergency (Art. 356 — failure of constitutional machinery; 2 months to approve), Financial Emergency (Art. 360 — NEVER proclaimed in India yet!).',
    'Constitutional Amendments (Art. 368) take two main routes (plus simple-majority changes outside Art. 368): Special Majority of Parliament, or Special Majority + ratification by at least half the States (federal provisions). No Joint Sitting exists for Amendment Bills.',
    'Constitutional Bodies derive directly from Articles: Election Commission (Art. 324), CAG (Art. 148 — guardian of public purse), Finance Commission (Art. 280 — Centre–State tax sharing), UPSC (Art. 315), GST Council (Art. 279A — 101st Amendment). Non-constitutional bodies include Statutory (NHRC, SEBI, Lokpal, RBI) and Executive (NITI Aayog, NDC).',
  ],
  part5Definitions: [
    { term: 'Constitutional vs Statutory Body', definition: 'Constitutional = created by an Article of the Constitution (EC, CAG, UPSC). Statutory = created by an Act of Parliament (NHRC, SEBI, CBI).' },
    { term: 'Anti-Defection Law', definition: 'Added to the 10th Schedule by the 52nd Amendment (1985) to curb floor-crossing by legislators.' },
  ],
  part6CoreConcepts: [
    { heading: '12 Schedules Mnemonic: TEARS OF OLD PM', explanation: 'T=Territories (1), E=Emoluments (2), A=Affirmations/Oaths (3), R=Rajya Sabha seats (4), S=Scheduled Areas (5), O=Other Tribal Areas (6 — AMTM: Assam, Meghalaya, Tripura, Mizoram), F=Federal Lists (7), O=Official Languages (8 — 22 languages), L=Land Reforms (9), D=Defection (10), P=Panchayats (11), M=Municipalities (12).' },
  ],
  part7ImportantFacts: [
    { fact: 'Sixth Schedule States (AMTM)', context: 'Assam, Meghalaya, Tripura, Mizoram — NOT Manipur!' },
    { fact: 'Financial Emergency (Art. 360)', context: 'Has NEVER been declared in independent India.' },
    { fact: '101st Amendment (2016)', context: 'Introduced GST and created GST Council (Article 279A).' },
  ],
  part8Classifications: [
    {
      title: 'Key Constitutional Bodies & Articles',
      headers: ['Body', 'Article', 'Core Mandate'],
      rows: [
        ['CAG of India', 'Art. 148', 'Audits Union & State public accounts'],
        ['GST Council', 'Art. 279A', 'Recommends GST rates & rules'],
        ['Finance Commission', 'Art. 280', 'Recommends tax devolution (every 5 yrs)'],
        ['UPSC', 'Art. 315', 'Recruits All-India & Central services (incl. CDS)'],
        ['Election Commission', 'Art. 324', 'Conducts Parliament, State & Pres/VP elections'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'table',
    title: 'Three Emergencies Compared (352 / 356 / 360)',
    items: [
      { marker: 'Art. 352 (National)', detail: 'War / External Aggression / Armed Rebellion; approve in 1 month.' },
      { marker: 'Art. 356 (State)', detail: 'Breakdown of constitutional machinery; approve in 2 months.' },
      { marker: 'Art. 360 (Financial)', detail: 'Threat to financial stability; NEVER imposed in India.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Spotting non-constitutional body',
      prompt: 'Which is NOT a Constitutional Body: CAG, Election Commission, Finance Commission, or NITI Aayog?',
      steps: ['CAG (148), EC (324), FC (280) all sit inside the Constitution.', 'NITI Aayog was created by an executive resolution (2015).'],
      answer: 'NITI Aayog',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('po5-b1', 'polity', 'GK-PO-005', 'Schedules', 'beginner', 'Which Schedule of the Constitution contains the Anti-Defection Law?', ['Eighth Schedule', 'Ninth Schedule', 'Tenth Schedule', 'Eleventh Schedule'], 'C', 'Tenth Schedule was inserted by the 52nd Amendment Act (1985).'),
  ],
  part12IntermediatePractice: [
    makeGkQ('po5-i1', 'polity', 'GK-PO-005', 'Bodies', 'intermediate', 'Which Article provides for the Finance Commission of India?', ['Article 148', 'Article 280', 'Article 315', 'Article 324'], 'B', 'Art. 280 = Finance Commission; Art. 148 = CAG; Art. 315 = UPSC; Art. 324 = EC.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('po5-a1', 'polity', 'GK-PO-005', 'Sixth Schedule', 'advanced', 'Which northeastern state is NOT covered under the Sixth Schedule?', ['Assam', 'Meghalaya', 'Manipur', 'Mizoram'], 'C', 'Sixth Schedule covers AMTM: Assam, Meghalaya, Tripura, Mizoram (never Manipur).'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('po5-c1', 'polity', 'GK-PO-005', 'Emergency', 'cds_level', 'Which phrase replaced "internal disturbance" as a ground for National Emergency (Art. 352) via the 44th Amendment Act (1978)?', ['Public unrest', 'Armed rebellion', 'Economic breakdown', 'State deadlock'], 'B', 'The 44th Amendment narrowed Art. 352 to war, external aggression, or "armed rebellion".'),
    makeGkQ('po5-c2', 'polity', 'GK-PO-005', 'Languages', 'cds_level', 'How many official languages are currently recognised in the Eighth Schedule of the Indian Constitution?', ['14', '18', '22', '24'], 'C', 'Originally 14 languages; now 22 (most recently Bodo, Dogri, Maithili, Santhali added by 92nd Amend 2003).'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'TEARS OF OLD PM', method: 'Maps all 12 Schedules in 5 seconds during CDS exams.', whenToUse: 'Schedule matching MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Calling NHRC or NITI Aayog "Constitutional Bodies".', correction: 'NHRC = Statutory (1993 Act); NITI Aayog = Executive resolution (2015).' },
  ],
  part18ChapterTest: [
    makeGkQ('po5-t1', 'polity', 'GK-PO-005', 'Emergency', 'beginner', 'Which Emergency has NEVER been proclaimed in India?', ['Art. 352', 'Art. 356', 'Art. 360', 'All three were imposed'], 'C', 'Financial Emergency (Art. 360) has never been invoked.'),
    makeGkQ('po5-t2', 'polity', 'GK-PO-005', 'Bodies', 'intermediate', 'Who acts as the "guardian of the public purse" auditing Union and State expenditures?', ['Attorney General', 'CAG (Art. 148)', 'Solicitor General', 'RBI Governor'], 'B', 'Comptroller and Auditor General of India audits public receipts and spending.'),
    makeGkQ('po5-t3', 'polity', 'GK-PO-005', 'Amendments', 'intermediate', 'Constitutional Amendment procedure is laid down in which Article?', ['Article 352', 'Article 360', 'Article 368', 'Article 370'], 'C', 'Part XX, Article 368 governs formal Constitutional Amendments.'),
    makeGkQ('po5-t4', 'polity', 'GK-PO-005', 'EC', 'cds_level', 'The Election Commission of India (Art. 324) does NOT conduct elections to:', ['Lok Sabha', 'Rajya Sabha', 'President of India', 'Panchayats & Municipalities'], 'D', 'Local-body elections are conducted by separate State Election Commissions (Art. 243K/243ZA).'),
    makeGkQ('po5-t5', 'polity', 'GK-PO-005', 'GST', 'cds_level', 'Which Constitutional Amendment established the Goods and Services Tax (GST) Council under Article 279A?', ['99th', '100th', '101st', '103rd'], 'C', 'The 101st Amendment Act, 2016 ushered in GST.'),
  ],
  part19RevisionNotes: [
    'Emergencies: 352 National (armed rebellion), 356 State, 360 Financial (never used).',
    'Constitutional Articles: 148 CAG, 279A GST Council, 280 FC, 315 UPSC, 324 EC, 368 Amend.',
    'TEARS OF OLD PM; 6th Schedule = AMTM (not Manipur); 8th Schedule = 22 languages.',
  ],
  part20RecommendedNext: { title: 'Basic Economics, GDP/GNP, National Income & Inflation', targetSlug: 'national-income-inflation', reason: 'Begins Indian Economy with macro fundamentals.' },
};
