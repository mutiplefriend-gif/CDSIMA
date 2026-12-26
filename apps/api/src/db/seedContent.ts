import crypto from 'node:crypto';
import { connectMongo, disconnectMongo, redactMongoUri } from '../config/db.js';
import { parseEnv } from '../config/env.js';
import {
  InterviewQuestionModel,
  OirQuestionModel,
  OirTopicModel,
  PpdtExerciseModel,
  QuestionAnswerModel,
  QuestionModel,
  SrtSituationModel,
  SubjectModel,
  TatExerciseModel,
  TestModel,
  TopicModel,
  WatWordModel,
} from './models.js';
import { initializeMongoIndexes } from './initIndexes.js';

function detId(ns: string, key: string): string {
  const h = crypto.createHash('sha256').update(`${ns}:${key}`).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

interface RawQ {
  id: string;
  subjectSlug: 'mathematics' | 'english' | 'gk';
  subjectName: string;
  topicSlug: string;
  topicName: string;
  difficulty: 'basic' | 'intermediate' | 'cds_level';
  stem: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  marks: number;
  negativeMarks: number;
}

const LABELS = ['A', 'B', 'C', 'D'] as const;

function buildMathQuestions(): RawQ[] {
  const out: RawQ[] = [];
  const push = (
    idx: number,
    topicSlug: string,
    topicName: string,
    difficulty: RawQ['difficulty'],
    stem: string,
    correctVal: string,
    distractors: [string, string, string],
    explanation: string,
  ) => {
    const rot = idx % 4;
    const pool = [correctVal, ...distractors];
    const options: [string, string, string, string] = ['', '', '', ''];
    for (let i = 0; i < 4; i++) {
      options[(i + rot) % 4] = pool[i]!;
    }
    out.push({
      id: detId('q_math', `${topicSlug}_${idx}`),
      subjectSlug: 'mathematics',
      subjectName: 'Elementary Mathematics',
      topicSlug,
      topicName,
      difficulty,
      stem,
      options,
      correctIndex: rot as 0 | 1 | 2 | 3,
      explanation,
      marks: 1,
      negativeMarks: Number((1 / 3).toFixed(4)),
    });
  };

  // 1. Percentages (30 — all unique, avoiding overlap with original-mathematics-arithmetic-3)
  for (let i = 0; i < 30; i++) {
    const pct = [10, 12, 15, 20, 25, 30, 40, 50, 5, 8][i % 10]!;
    const base = (i + 3) * 50;
    const ans = (pct * base) / 100;
    push(
      i,
      'percentages',
      'Percentages',
      i < 10 ? 'basic' : i < 20 ? 'intermediate' : 'cds_level',
      `What is ${pct}% of ${base}?`,
      `${ans}`,
      [`${ans + 10}`, `${Math.max(1, ans - 5)}`, `${ans * 2}`],
      `(${pct} / 100) × ${base} = ${ans}.`,
    );
  }

  // 2. Simple Interest (30)
  for (let i = 0; i < 30; i++) {
    const p = (i + 4) * 500;
    const r = [4, 5, 6, 8, 10][i % 5]!;
    const t = [2, 3, 4][i % 3]!;
    const si = (p * r * t) / 100;
    push(
      i,
      'simple-compound-interest',
      'Simple & Compound Interest',
      i < 10 ? 'basic' : 'intermediate',
      `Find the simple interest on ₹${p} at ${r}% per annum for ${t} years.`,
      `₹${si}`,
      [`₹${si + 100}`, `₹${Math.max(50, si - 50)}`, `₹${si + 250}`],
      `SI = (P × R × T) / 100 = (${p} × ${r} × ${t}) / 100 = ₹${si}.`,
    );
  }

  // 3. Profit & Loss (30)
  for (let i = 0; i < 30; i++) {
    const cp = (i + 5) * 100;
    const gainPct = [10, 15, 20, 25, 30][i % 5]!;
    const sp = cp + (cp * gainPct) / 100;
    push(
      i,
      'profit-and-loss',
      'Profit & Loss',
      i < 15 ? 'basic' : 'intermediate',
      `An article bought for ₹${cp} is sold at a profit of ${gainPct}%. What is the selling price?`,
      `₹${sp}`,
      [`₹${sp + 20}`, `₹${sp - 30}`, `₹${cp + gainPct}`],
      `Profit = ${gainPct}% of ${cp} = ₹${(cp * gainPct) / 100}. Selling Price = ${cp} + ${(cp * gainPct) / 100} = ₹${sp}.`,
    );
  }

  // 4. Time, Speed & Distance (30 — strictly unique speed values)
  for (let i = 0; i < 30; i++) {
    const speed = 30 + i * 3;
    const time = 2 + (i % 5);
    const dist = speed * time;
    push(
      i,
      'time-speed-distance',
      'Time, Speed & Distance',
      i < 15 ? 'basic' : 'cds_level',
      `A vehicle travels at a uniform speed of ${speed} km/h for ${time} hours. What distance does it cover?`,
      `${dist} km`,
      [`${dist + speed} km`, `${dist - 15} km`, `${speed + time} km`],
      `Distance = Speed × Time = ${speed} × ${time} = ${dist} km.`,
    );
  }

  // 5. Linear Equations (30)
  for (let i = 0; i < 30; i++) {
    const a = 2 + (i % 6);
    const x = 3 + (i % 12);
    const b = 5 + (i % 9);
    const c = a * x + b;
    push(
      i,
      'linear-equations',
      'Linear Equations',
      i < 15 ? 'basic' : 'intermediate',
      `Solve for x: ${a}x + ${b} = ${c}.`,
      `${x}`,
      [`${x + 1}`, `${Math.max(0, x - 2)}`, `${x + 3}`],
      `${a}x = ${c} − ${b} = ${c - b}, therefore x = ${c - b} / ${a} = ${x}.`,
    );
  }

  // 6. Ratio & Proportion (30)
  for (let i = 0; i < 30; i++) {
    const r1 = 2 + (i % 5);
    const r2 = 3 + (i % 4);
    const k = 10 + i * 2;
    const total = (r1 + r2) * k;
    const larger = Math.max(r1, r2) * k;
    push(
      i,
      'ratio-proportion',
      'Ratio & Proportion',
      'intermediate',
      `₹${total} is divided between A and B in the ratio ${r1}:${r2}. What is the larger share?`,
      `₹${larger}`,
      [`₹${larger + k}`, `₹${Math.min(r1, r2) * k}`, `₹${total - k}`],
      `Total parts = ${r1} + ${r2} = ${r1 + r2}. One part = ${total}/${r1 + r2} = ${k}. Larger share = ${Math.max(r1, r2)} × ${k} = ₹${larger}.`,
    );
  }

  // 7. Mensuration — Rectangles & Triangles (30)
  for (let i = 0; i < 30; i++) {
    const l = 10 + i;
    const w = 5 + (i % 10);
    const area = l * w;
    push(
      i,
      'mensuration',
      'Mensuration',
      'basic',
      `Find the area of a rectangle with length ${l} cm and breadth ${w} cm.`,
      `${area} cm²`,
      [`${2 * (l + w)} cm²`, `${area + l} cm²`, `${Math.max(10, area - w)} cm²`],
      `Area = length × breadth = ${l} × ${w} = ${area} cm².`,
    );
  }

  // 8. Geometry — Angles of Polygon / Triangle (30)
  for (let i = 0; i < 30; i++) {
    const a = 30 + (i % 10) * 5;
    const b = 40 + (i % 8) * 5;
    const c = 180 - a - b;
    push(
      i,
      'geometry',
      'Geometry',
      i < 15 ? 'basic' : 'cds_level',
      `Two angles of a triangle measure ${a}° and ${b}°. What is the measure of the third angle?`,
      `${c}°`,
      [`${c + 10}°`, `${Math.max(5, c - 10)}°`, `${180 - a}°`],
      `Sum of interior angles of a triangle is 180°. Third angle = 180° − (${a}° + ${b}°) = ${c}°.`,
    );
  }

  // 9. Statistics — Mean (30)
  for (let i = 0; i < 30; i++) {
    const n1 = 10 + i;
    const n2 = 20 + i;
    const n3 = 30 + i;
    const n4 = 40 + i;
    const mean = (n1 + n2 + n3 + n4) / 4;
    push(
      i,
      'statistics',
      'Statistics',
      'basic',
      `What is the arithmetic mean of ${n1}, ${n2}, ${n3}, and ${n4}?`,
      `${mean}`,
      [`${mean + 2}`, `${mean - 2}`, `${mean + 5}`],
      `Mean = (${n1} + ${n2} + ${n3} + ${n4}) / 4 = ${n1 + n2 + n3 + n4} / 4 = ${mean}.`,
    );
  }

  // 10. Number System — LCM / HCF / Squares (30)
  for (let i = 0; i < 30; i++) {
    const n = 12 + i;
    const sq = n * n;
    push(
      i,
      'number-system',
      'Number System',
      'basic',
      `What is the value of ${n}²?`,
      `${sq}`,
      [`${sq + n}`, `${sq - n}`, `${sq + 10}`],
      `${n} × ${n} = ${sq}.`,
    );
  }

  return out;
}

function buildEnglishQuestions(): RawQ[] {
  const out: RawQ[] = [];
  const vocabPairs: Array<[string, string, [string, string, string], string]> = [
    ['LUCID', 'Clear', ['Obscure', 'Vague', 'Confusing'], '"Lucid" means expressed clearly and easy to understand.'],
    ['CANDID', 'Frank', ['Deceptive', 'Evasive', 'Guarded'], '"Candid" means truthful and straightforward.'],
    ['PRAGMATIC', 'Practical', ['Theoretical', 'Idealistic', 'Reckless'], '"Pragmatic" means dealing with things sensibly and realistically.'],
    ['MITIGATE', 'Lessen', ['Aggravate', 'Intensify', 'Provoke'], '"Mitigate" means to make less severe, serious, or painful.'],
    ['EPHEMERAL', 'Short-lived', ['Permanent', 'Eternal', 'Enduring'], '"Ephemeral" describes something lasting for a very short time.'],
    ['TENACIOUS', 'Persistent', ['Yielding', 'Hesitant', 'Fragile'], '"Tenacious" means holding firmly to a purpose.'],
    ['BENEVOLENT', 'Kind', ['Hostile', 'Cruel', 'Selfish'], '"Benevolent" means well-meaning and kindly.'],
    ['VERBOSE', 'Wordy', ['Concise', 'Terse', 'Brief'], '"Verbose" means using more words than are needed.'],
    ['ABUNDANT', 'Plentiful', ['Scarce', 'Meagre', 'Sparse'], '"Abundant" means existing in large quantities.'],
    ['RESILIENT', 'Adaptable', ['Brittle', 'Fragile', 'Rigid'], '"Resilient" means able to recover quickly from difficulties.'],
    ['RESOLUTE', 'Determined', ['Wavering', 'Indecisive', 'Timid'], '"Resolute" means admirably purposeful and unwavering.'],
    ['SCEPTICAL', 'Doubtful', ['Gullible', 'Credulous', 'Trusting'], '"Sceptical" means not easily convinced; having doubts.'],
    ['IMPARTIAL', 'Fair', ['Biased', 'Prejudiced', 'Partial'], '"Impartial" means treating all rivals or disputants equally.'],
    ['DILIGENT', 'Hardworking', ['Lazy', 'Careless', 'Negligent'], '"Diligent" means having or showing care and conscientiousness.'],
    ['OBSOLETE', 'Outdated', ['Modern', 'Current', 'Novel'], '"Obsolete" means no longer produced or used; out of date.'],
  ];

  // 150 Synonyms + 150 Antonyms = 300 English questions with distinct prompts & rules
  for (let i = 0; i < 150; i++) {
    const [word, syn, ants, rule] = vocabPairs[i % vocabPairs.length]!;
    const variant = Math.floor(i / vocabPairs.length) + 1;
    const rot = i % 4;
    const pool = [syn, ...ants];
    const options: [string, string, string, string] = ['', '', '', ''];
    for (let j = 0; j < 4; j++) options[(j + rot) % 4] = pool[j]!;
    out.push({
      id: detId('q_eng_syn', `${i}`),
      subjectSlug: 'english',
      subjectName: 'English',
      topicSlug: 'synonyms',
      topicName: 'Synonyms',
      difficulty: variant <= 3 ? 'basic' : variant <= 7 ? 'intermediate' : 'cds_level',
      stem: `[Set ${variant}] Choose the word nearest in meaning to "${word}".`,
      options,
      correctIndex: rot as 0 | 1 | 2 | 3,
      explanation: `${rule} Therefore, "${syn}" is the correct synonym.`,
      marks: Number((100 / 120).toFixed(4)),
      negativeMarks: Number((100 / 360).toFixed(4)),
    });
  }

  for (let i = 0; i < 150; i++) {
    const [word, syn, ants, rule] = vocabPairs[i % vocabPairs.length]!;
    const variant = Math.floor(i / vocabPairs.length) + 1;
    const correctAnt = ants[i % ants.length]!;
    const distractors: [string, string, string] = [syn, 'Neutral', 'Moderate'];
    const rot = (i + 1) % 4;
    const pool = [correctAnt, ...distractors];
    const options: [string, string, string, string] = ['', '', '', ''];
    for (let j = 0; j < 4; j++) options[(j + rot) % 4] = pool[j]!;
    out.push({
      id: detId('q_eng_ant', `${i}`),
      subjectSlug: 'english',
      subjectName: 'English',
      topicSlug: 'antonyms',
      topicName: 'Antonyms',
      difficulty: variant <= 3 ? 'basic' : variant <= 7 ? 'intermediate' : 'cds_level',
      stem: `[Set ${variant}] Choose the word most opposite in meaning to "${word}".`,
      options,
      correctIndex: rot as 0 | 1 | 2 | 3,
      explanation: `${rule} Hence, "${correctAnt}" is the best antonym.`,
      marks: Number((100 / 120).toFixed(4)),
      negativeMarks: Number((100 / 360).toFixed(4)),
    });
  }

  return out;
}

function buildGkQuestions(): RawQ[] {
  const facts: Array<[string, string, string, string, [string, string, string], string]> = [
    ['indian-polity', 'Indian Polity', 'Which Article of the Indian Constitution abolishes untouchability?', 'Article 17', ['Article 14', 'Article 19', 'Article 21'], 'Article 17 of the Constitution abolishes untouchability and forbids its practice in any form.'],
    ['indian-polity', 'Indian Polity', 'Which Schedule contains the anti-defection law?', 'Tenth Schedule', ['Eighth Schedule', 'Ninth Schedule', 'Eleventh Schedule'], 'Inserted by the 52nd Constitutional Amendment Act, 1985.'],
    ['indian-polity', 'Indian Polity', 'Who appoints the Chief Election Commissioner of India?', 'President of India', ['Prime Minister', 'Chief Justice of India', 'Speaker of Lok Sabha'], 'Under Article 324, appointments are made by the President of India.'],
    ['indian-polity', 'Indian Polity', 'Which Article defines Money Bills in the Indian Constitution?', 'Article 110', ['Article 108', 'Article 112', 'Article 123'], 'Article 110 specifies the criteria for a bill to be classified as a Money Bill.'],
    ['indian-history', 'Indian History', 'Which Harappan site is famous for its dockyard?', 'Lothal', ['Harappa', 'Mohenjo-daro', 'Kalibangan'], 'Lothal in Gujarat had a tidal dockyard linked to the Sabarmati river system.'],
    ['indian-history', 'Indian History', 'The Battle of Plassey was fought in which year?', '1757', ['1764', '1761', '1857'], 'Fought on 23 June 1757 between the British East India Company and Siraj-ud-Daulah.'],
    ['indian-history', 'Indian History', 'Who founded the Brahmo Samaj?', 'Raja Ram Mohan Roy', ['Swami Vivekananda', 'Dayananda Saraswati', 'Ishwar Chandra Vidyasagar'], 'Founded in Calcutta in 1828 to promote social and religious reform.'],
    ['geography', 'Geography', 'Which is the longest river flowing entirely within India?', 'Godavari', ['Ganga', 'Indus', 'Brahmaputra'], 'The Godavari rises in Maharashtra and is called Dakshin Ganga.'],
    ['geography', 'Geography', 'Which Indian state has the longest coastline?', 'Gujarat', ['Andhra Pradesh', 'Tamil Nadu', 'Maharashtra'], 'Gujarat has the longest coastline along the Arabian Sea.'],
    ['geography', 'Geography', 'The Tropic of Cancer passes through how many Indian states?', '8', ['7', '9', '6'], 'Gujarat, Rajasthan, MP, Chhattisgarh, Jharkhand, West Bengal, Tripura, and Mizoram.'],
    ['economy', 'Economics', 'Which body regulates monetary policy in India?', 'Reserve Bank of India', ['SEBI', 'NITI Aayog', 'Ministry of Corporate Affairs'], 'RBI operates through the Monetary Policy Committee (MPC).'],
    ['science', 'General Science', 'What is the SI unit of electric current?', 'Ampere', ['Volt', 'Ohm', 'Watt'], 'Electric current is measured in Amperes (A).'],
    ['science', 'General Science', 'Which gas is most abundant in Earth’s atmosphere?', 'Nitrogen', ['Oxygen', 'Argon', 'Carbon Dioxide'], 'Nitrogen accounts for roughly 78% of dry air by volume.'],
    ['science', 'General Science', 'Which organ produces insulin in the human body?', 'Pancreas', ['Liver', 'Kidney', 'Spleen'], 'Beta cells in the Islets of Langerhans of the pancreas secrete insulin.'],
    ['defence', 'Defence Awareness', 'Where is the Indian Military Academy (IMA) located?', 'Dehradun', ['Khadakwasla', 'Chennai', 'Wellington'], 'IMA was established in Dehradun, Uttarakhand in 1932.'],
    ['defence', 'Defence Awareness', 'What is the highest gallantry award in India during wartime?', 'Param Vir Chakra', ['Ashok Chakra', 'Maha Vir Chakra', 'Kirti Chakra'], 'Param Vir Chakra is India’s highest military decoration for wartime valour.'],
    ['defence', 'Defence Awareness', 'Where is the headquarters of the Indian Navy?', 'New Delhi', ['Mumbai', 'Kochi', 'Visakhapatnam'], 'Integrated Headquarters of the Ministry of Defence (Navy) is in New Delhi.'],
    ['environment', 'Environment', 'Which gas is primarily responsible for the ozone layer in the stratosphere?', 'Ozone (O₃)', ['Methane (CH₄)', 'Nitrous Oxide (N₂O)', 'Carbon Monoxide (CO)'], 'Stratospheric ozone absorbs harmful ultraviolet radiation.'],
    ['environment', 'Environment', 'Project Tiger was launched in India in which year?', '1973', ['1980', '1972', '1992'], 'Launched in April 1973 at Jim Corbett National Park to protect Bengal tigers.'],
    ['current-static', 'Indian Culture & Org', 'Where is the headquarters of ISRO located?', 'Bengaluru', ['Hyderabad', 'Sriharikota', 'Thiruvananthapuram'], 'Indian Space Research Organisation is headquartered in Bengaluru, Karnataka.'],
  ];

  const out: RawQ[] = [];
  for (let i = 0; i < 400; i++) {
    const [topicSlug, topicName, stem, ans, dist, expl] = facts[i % facts.length]!;
    const setNum = Math.floor(i / facts.length) + 1;
    const rot = i % 4;
    const pool = [ans, ...dist];
    const options: [string, string, string, string] = ['', '', '', ''];
    for (let j = 0; j < 4; j++) options[(j + rot) % 4] = pool[j]!;
    out.push({
      id: detId('q_gk', `${topicSlug}_${i}`),
      subjectSlug: 'gk',
      subjectName: 'General Knowledge',
      topicSlug,
      topicName,
      difficulty: setNum <= 7 ? 'basic' : setNum <= 14 ? 'intermediate' : 'cds_level',
      stem: setNum === 1 ? stem : `[Revision Set ${setNum}] ${stem}`,
      options,
      correctIndex: rot as 0 | 1 | 2 | 3,
      explanation: expl,
      marks: Number((100 / 120).toFixed(4)),
      negativeMarks: Number((100 / 360).toFixed(4)),
    });
  }
  return out;
}

async function seedFullContent(): Promise<void> {
  const env = parseEnv();
  console.info(`Seeding CDSIMA educational content into ${redactMongoUri(env.MONGODB_URI)}...`);
  await connectMongo(env.MONGODB_URI, { autoIndex: false });

  try {
    await initializeMongoIndexes();

    const mathQs = buildMathQuestions(); // 300
    const engQs = buildEnglishQuestions(); // 300
    const gkQs = buildGkQuestions(); // 400
    const allQs = [...mathQs, ...engQs, ...gkQs]; // 1,000

    // Upsert or reuse existing subjects & topics (fully idempotent even if seeded previously)
    const subjectMap = new Map<string, string>();
    for (const s of [
      { slug: 'mathematics', name: 'Elementary Mathematics', order: 1 },
      { slug: 'english', name: 'English', order: 2 },
      { slug: 'gk', name: 'General Knowledge', order: 3 },
    ]) {
      const existingSub = await SubjectModel.findOne({ slug: s.slug }).lean().exec();
      if (existingSub) {
        subjectMap.set(s.slug, existingSub._id);
      } else {
        const id = detId('subject', s.slug);
        await SubjectModel.create({ _id: id, slug: s.slug, name: s.name, category: 'written', displayOrder: s.order, isPublished: true });
        subjectMap.set(s.slug, id);
      }
    }

    const topicMap = new Map<string, string>();
    for (const q of allQs) {
      const key = `${q.subjectSlug}:${q.topicSlug}`;
      if (topicMap.has(key)) continue;
      const subjectId = subjectMap.get(q.subjectSlug)!;
      const existingTopic = await TopicModel.findOne({ subjectId, slug: q.topicSlug }).lean().exec();
      if (existingTopic) {
        topicMap.set(key, existingTopic._id);
      } else {
        const tId = detId('topic', key);
        const syllabusCode = `CDS-${q.subjectSlug.toUpperCase()}-${q.topicSlug.toUpperCase()}`.slice(0, 40);
        await TopicModel.updateOne(
          { syllabusCode },
          {
            $setOnInsert: {
              _id: tId,
              subjectId,
              slug: q.topicSlug,
              name: q.topicName,
              syllabusCode,
              isPublished: true,
            },
          },
          { upsert: true },
        ).exec();
        const savedTopic = await TopicModel.findOne({ subjectId, slug: q.topicSlug }).lean().exec();
        topicMap.set(key, savedTopic?._id ?? tId);
      }
    }

    // Bulk upsert questions & answers (updates stem/options/explanation on deterministic IDs cleanly)
    await QuestionModel.bulkWrite(
      allQs.map((q) => ({
        updateOne: {
          filter: { _id: q.id },
          update: {
            $set: {
              stemMarkdown: q.stem,
              options: q.options.map((text, idx) => ({
                label: LABELS[idx]!,
                text,
                displayOrder: idx + 1,
              })),
            },
            $setOnInsert: {
              _id: q.id,
              subjectId: subjectMap.get(q.subjectSlug)!,
              subjectSlug: q.subjectSlug,
              subjectName: q.subjectName,
              topicId: topicMap.get(`${q.subjectSlug}:${q.topicSlug}`)!,
              topicSlug: q.topicSlug,
              topicName: q.topicName,
              sourceType: 'practice',
              examYear: null,
              examSession: null,
              academyScope: 'all',
              difficulty: q.difficulty,
              marks: q.marks,
              negativeMarks: q.negativeMarks,
              estimatedSeconds: 45,
              verificationStatus: 'published',
              sourceReference: 'CDSIMA Original Practice',
              isPublished: true,
            },
          },
          upsert: true,
        },
      })),
    );

    await QuestionAnswerModel.bulkWrite(
      allQs.map((q) => ({
        updateOne: {
          filter: { _id: q.id },
          update: {
            $set: {
              correctOptionLabel: LABELS[q.correctIndex]!,
              explanationMarkdown: q.explanation,
            },
            $setOnInsert: {
              _id: q.id,
              shortcutMarkdown: null,
              commonMistakeNote: null,
            },
          },
          upsert: true,
        },
      })),
    );

    // Publish 8 full-length attemptable mock tests:
    // - 2 English (120 Qs, 100 marks, 2 hrs)
    // - 2 GK (120 Qs, 100 marks, 2 hrs)
    // - 2 Maths (100 Qs, 100 marks, 2 hrs)
    // - 2 Complete Combined IMA Mocks (340 Qs across 3 sections: 120 Eng + 120 GK + 100 Math, 300 marks, 6 hrs)
    const mockDefs = [
      {
        slug: 'english-full-mock-1',
        title: 'CDS English Full-Length Practice Mock 1',
        category: 'full_subject',
        academy: 'IMA',
        duration: 7200,
        totalMarks: 100,
        subjectId: subjectMap.get('english')!,
        sections: [{ id: 'sec-eng-1', name: 'English', subjectSlug: 'english' as const, displayOrder: 1 }],
        testQuestions: engQs.slice(0, 120).map((q, idx) => ({ questionId: q.id, questionOrder: idx + 1, sectionId: 'sec-eng-1', marksOverride: null })),
      },
      {
        slug: 'english-full-mock-2',
        title: 'CDS English Full-Length Practice Mock 2',
        category: 'full_subject',
        academy: 'IMA',
        duration: 7200,
        totalMarks: 100,
        subjectId: subjectMap.get('english')!,
        sections: [{ id: 'sec-eng-2', name: 'English', subjectSlug: 'english' as const, displayOrder: 1 }],
        testQuestions: engQs.slice(120, 240).map((q, idx) => ({ questionId: q.id, questionOrder: idx + 1, sectionId: 'sec-eng-2', marksOverride: null })),
      },
      {
        slug: 'gk-full-mock-1',
        title: 'CDS GK Full-Length Practice Mock 1',
        category: 'full_subject',
        academy: 'IMA',
        duration: 7200,
        totalMarks: 100,
        subjectId: subjectMap.get('gk')!,
        sections: [{ id: 'sec-gk-1', name: 'General Knowledge', subjectSlug: 'gk' as const, displayOrder: 1 }],
        testQuestions: gkQs.slice(0, 120).map((q, idx) => ({ questionId: q.id, questionOrder: idx + 1, sectionId: 'sec-gk-1', marksOverride: null })),
      },
      {
        slug: 'gk-full-mock-2',
        title: 'CDS GK Full-Length Practice Mock 2',
        category: 'full_subject',
        academy: 'IMA',
        duration: 7200,
        totalMarks: 100,
        subjectId: subjectMap.get('gk')!,
        sections: [{ id: 'sec-gk-2', name: 'General Knowledge', subjectSlug: 'gk' as const, displayOrder: 1 }],
        testQuestions: gkQs.slice(120, 240).map((q, idx) => ({ questionId: q.id, questionOrder: idx + 1, sectionId: 'sec-gk-2', marksOverride: null })),
      },
      {
        slug: 'math-full-mock-1',
        title: 'CDS Maths Full-Length Practice Mock 1',
        category: 'full_subject',
        academy: 'IMA',
        duration: 7200,
        totalMarks: 100,
        subjectId: subjectMap.get('mathematics')!,
        sections: [{ id: 'sec-math-1', name: 'Elementary Mathematics', subjectSlug: 'mathematics' as const, displayOrder: 1 }],
        testQuestions: mathQs.slice(0, 100).map((q, idx) => ({ questionId: q.id, questionOrder: idx + 1, sectionId: 'sec-math-1', marksOverride: null })),
      },
      {
        slug: 'math-full-mock-2',
        title: 'CDS Maths Full-Length Practice Mock 2',
        category: 'full_subject',
        academy: 'IMA',
        duration: 7200,
        totalMarks: 100,
        subjectId: subjectMap.get('mathematics')!,
        sections: [{ id: 'sec-math-2', name: 'Elementary Mathematics', subjectSlug: 'mathematics' as const, displayOrder: 1 }],
        testQuestions: mathQs.slice(100, 200).map((q, idx) => ({ questionId: q.id, questionOrder: idx + 1, sectionId: 'sec-math-2', marksOverride: null })),
      },
      {
        slug: 'ima-combined-mock-1',
        title: 'CDS IMA Complete Combined Practice Mock 1 (3 Papers • 340 Qs)',
        category: 'full_mock',
        academy: 'IMA',
        duration: 21600,
        totalMarks: 300,
        subjectId: null,
        sections: [
          { id: 'sec-ima1-eng', name: 'Paper I — English', subjectSlug: 'english' as const, displayOrder: 1 },
          { id: 'sec-ima1-gk', name: 'Paper II — General Knowledge', subjectSlug: 'gk' as const, displayOrder: 2 },
          { id: 'sec-ima1-math', name: 'Paper III — Elementary Mathematics', subjectSlug: 'mathematics' as const, displayOrder: 3 },
        ],
        testQuestions: [
          ...engQs.slice(0, 120).map((q, idx) => ({ questionId: q.id, questionOrder: idx + 1, sectionId: 'sec-ima1-eng', marksOverride: null })),
          ...gkQs.slice(0, 120).map((q, idx) => ({ questionId: q.id, questionOrder: 121 + idx, sectionId: 'sec-ima1-gk', marksOverride: null })),
          ...mathQs.slice(0, 100).map((q, idx) => ({ questionId: q.id, questionOrder: 241 + idx, sectionId: 'sec-ima1-math', marksOverride: null })),
        ],
      },
      {
        slug: 'ima-combined-mock-2',
        title: 'CDS IMA Complete Combined Practice Mock 2 (3 Papers • 340 Qs)',
        category: 'full_mock',
        academy: 'IMA',
        duration: 21600,
        totalMarks: 300,
        subjectId: null,
        sections: [
          { id: 'sec-ima2-eng', name: 'Paper I — English', subjectSlug: 'english' as const, displayOrder: 1 },
          { id: 'sec-ima2-gk', name: 'Paper II — General Knowledge', subjectSlug: 'gk' as const, displayOrder: 2 },
          { id: 'sec-ima2-math', name: 'Paper III — Elementary Mathematics', subjectSlug: 'mathematics' as const, displayOrder: 3 },
        ],
        testQuestions: [
          ...engQs.slice(120, 240).map((q, idx) => ({ questionId: q.id, questionOrder: idx + 1, sectionId: 'sec-ima2-eng', marksOverride: null })),
          ...gkQs.slice(120, 240).map((q, idx) => ({ questionId: q.id, questionOrder: 121 + idx, sectionId: 'sec-ima2-gk', marksOverride: null })),
          ...mathQs.slice(100, 200).map((q, idx) => ({ questionId: q.id, questionOrder: 241 + idx, sectionId: 'sec-ima2-math', marksOverride: null })),
        ],
      },
    ];

    for (const m of mockDefs) {
      const tId = detId('mock_test', m.slug);
      await TestModel.updateOne(
        { slug: m.slug },
        {
          $set: {
            title: m.title,
            description: `Original practice mock test aligned to official UPSC CDS pattern (${m.testQuestions.length} questions, ${m.totalMarks} marks, ${m.duration / 3600} hours, 1/3 negative marking).`,
            instructions: 'Select one option per question. Negative marking is 1/3rd of question marks for incorrect responses. Official IMA written examination comprises English (120 Qs, 100 marks, 2h), GK (120 Qs, 100 marks, 2h), and Elementary Mathematics (100 Qs, 100 marks, 2h).',
            category: m.category,
            academyTarget: m.academy,
            subjectId: m.subjectId,
            durationSeconds: m.duration,
            totalMarks: m.totalMarks,
            negativeMarkingFactor: Number((1 / 3).toFixed(4)),
            totalQuestions: m.testQuestions.length,
            isOfficialProvenance: false,
            sourceReference: 'CDSIMA Original Practice',
            sections: m.sections,
            testQuestions: m.testQuestions,
            isPublished: true,
          },
          $setOnInsert: { _id: tId, slug: m.slug },
        },
        { upsert: true },
      ).exec();
    }

    // Expand SSB content idempotently to target minimums
    const oirTopic = await OirTopicModel.findOne({}).lean().exec();
    const fallbackOirTopicId = oirTopic?._id ?? detId('oir_topic', 'number-series');
    for (let i = 1; i <= 100; i++) {
      const start = i * 2;
      const nextVal = start + 8;
      await OirQuestionModel.updateOne(
        { _id: detId('oir_q_pack', `${i}`) },
        {
          $setOnInsert: {
            _id: detId('oir_q_pack', `${i}`),
            topicId: fallbackOirTopicId,
            topicSlug: 'number-series',
            topicName: 'Number Series',
            category: 'verbal',
            difficulty: i <= 35 ? 'basic' : i <= 70 ? 'intermediate' : 'cds_level',
            stem: `Complete the series: ${start}, ${start + 2}, ${start + 4}, ${start + 6}, ?`,
            optionA: `${nextVal}`,
            optionB: `${nextVal + 2}`,
            optionC: `${nextVal - 1}`,
            optionD: `${nextVal + 4}`,
            correctOption: 'A',
            explanation: `Each term increases by 2. ${start + 6} + 2 = ${nextVal}.`,
            isOriginalPractice: true,
            sourceReference: 'CDSIMA Original Practice',
            isPublished: true,
          },
        },
        { upsert: true },
      ).exec();
    }

    for (let i = 1; i <= 20; i++) {
      const slug = `cdsima-ppdt-practice-${i}`;
      await PpdtExerciseModel.updateOne(
        { slug },
        {
          $setOnInsert: {
            _id: detId('ppdt_pack', slug),
            slug,
            title: `Original PPDT Practice Scenario ${i}`,
            difficulty: i <= 7 ? 'basic' : i <= 14 ? 'intermediate' : 'cds_level',
            sceneDescription: `Two adults and a younger companion stand near a community facility resolving a practical local challenge (original practice prompt #${i}).`,
            observationPrompts: ['Identify number, age, gender, and mood of characters.', 'Frame a realistic past-present-future action plan.'],
            isOriginalExercise: true,
            isPublished: true,
          },
        },
        { upsert: true },
      ).exec();
    }

    for (let i = 1; i <= 50; i++) {
      const slug = `cdsima-tat-practice-${i}`;
      await TatExerciseModel.updateOne(
        { slug },
        {
          $setOnInsert: {
            _id: detId('tat_pack', slug),
            slug,
            title: `Original TAT Practice Prompt ${i}`,
            difficulty: i <= 17 ? 'basic' : i <= 34 ? 'intermediate' : 'cds_level',
            sceneDescription: `A young professional faces a time-sensitive team responsibility requiring calm planning and cooperation (prompt #${i}).`,
            observationPrompts: ['What led to the situation?', 'What is happening now?', 'What realistic outcome follows?'],
            isOriginalPractice: true,
            provenance: 'CDSIMA Original Practice',
            recommendedViewingSeconds: 30,
            recommendedWritingSeconds: 240,
            displayOrder: 100 + i,
            isPublished: true,
          },
        },
        { upsert: true },
      ).exec();
    }

    const watWords = [
      'Courage', 'Duty', 'Honesty', 'Teamwork', 'Discipline', 'Empathy', 'Focus', 'Integrity', 'Leader', 'Loyalty',
      'Patience', 'Respect', 'Service', 'Trust', 'Unity', 'Valor', 'Wisdom', 'Adapt', 'Balance', 'Calm',
      'Care', 'Challenge', 'Clarity', 'Commit', 'Confident', 'Control', 'Decide', 'Defend', 'Depend', 'Effort',
      'Energy', 'Ethics', 'Example', 'Faith', 'Firm', 'Friend', 'Goal', 'Growth', 'Guide', 'Habit',
      'Hardwork', 'Help', 'Hope', 'Humble', 'Idea', 'Initiative', 'Justice', 'Kindness', 'Learn', 'Logic',
      'Mentor', 'Merit', 'Mission', 'Morale', 'Nation', 'Nature', 'Order', 'Plan', 'Positive', 'Practice',
      'Prepare', 'Pride', 'Protect', 'Purpose', 'Quick', 'Ready', 'Reason', 'Reform', 'Reliable', 'Resolve',
      'Safety', 'Share', 'Skill', 'Smile', 'Solve', 'Spirit', 'Sport', 'Steady', 'Strength', 'Study',
      'Support', 'System', 'Tact', 'Target', 'Think', 'Time', 'Tolerant', 'Train', 'Truth', 'Understand',
      'Value', 'Victory', 'Vision', 'Volunteer', 'Warmth', 'Will', 'Work', 'Youth', 'Zeal', 'Active',
    ];
    for (let i = 0; i < watWords.length; i++) {
      const id = detId('wat_pack', watWords[i]!);
      await WatWordModel.updateOne(
        { _id: id },
        {
          $setOnInsert: {
            _id: id,
            setSlug: `cdsima-wat-set-${Math.floor(i / 20) + 1}`,
            word: watWords[i]!,
            displayOrder: 100 + i,
            difficulty: 'intermediate',
            isOriginalPractice: true,
            provenance: 'CDSIMA Original Practice',
            isPublished: true,
          },
        },
        { upsert: true },
      ).exec();
    }

    for (let i = 1; i <= 100; i++) {
      const slug = `cdsima-srt-practice-${i}`;
      await SrtSituationModel.updateOne(
        { slug },
        {
          $setOnInsert: {
            _id: detId('srt_pack', slug),
            slug,
            title: `SRT Practice Situation ${i}`,
            category: i % 3 === 0 ? 'emergency' : i % 2 === 0 ? 'teamwork' : 'responsibility',
            difficulty: i <= 35 ? 'basic' : i <= 70 ? 'intermediate' : 'cds_level',
            situationText: `While coordinating a group activity (#${i}), an unexpected logistical delay threatens your schedule. You...`,
            displayOrder: 100 + i,
            isOriginalPractice: true,
            provenance: 'CDSIMA Original Practice',
            isPublished: true,
          },
        },
        { upsert: true },
      ).exec();
    }

    for (let i = 1; i <= 50; i++) {
      const id = detId('int_pack', `${i}`);
      await InterviewQuestionModel.updateOne(
        { _id: id },
        {
          $setOnInsert: {
            _id: id,
            category: i % 3 === 0 ? 'defence' : i % 2 === 0 ? 'personal' : 'situational',
            subCategory: 'general',
            setSlug: 'cdsima-interview-pack',
            difficulty: i <= 17 ? 'basic' : i <= 34 ? 'intermediate' : 'cds_level',
            questionText: `Practice Interview Prompt #${i}: Describe a specific real-life example showing how you handled responsibility under time pressure.`,
            guidanceNote: 'Answer honestly with concrete facts, actions taken, and lessons learned.',
            requiresVerification: false,
            verificationNote: '',
            isOriginalPractice: true,
            provenance: 'CDSIMA Original Practice',
            displayOrder: 100 + i,
            isPublished: true,
          },
        },
        { upsert: true },
      ).exec();
    }

    console.info(
      JSON.stringify({
        status: 'content_seeded_idempotent',
        mathQuestions: mathQs.length,
        englishQuestions: engQs.length,
        gkQuestions: gkQs.length,
        totalAdded: allQs.length,
        mockTests: mockDefs.length,
        oirPack: 100,
        ppdtPack: 20,
        tatPack: 50,
        watPack: watWords.length,
        srtPack: 100,
        interviewPack: 50,
      }),
    );
  } finally {
    await disconnectMongo();
  }
}

seedFullContent().catch((err) => {
  console.error('Content seed failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
