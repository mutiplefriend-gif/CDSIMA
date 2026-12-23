import { makeGkQ, type GkChapterContent } from '../gkTypes.js';

export const NATIONAL_INCOME_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-EC-001',
  slug: 'national-income-inflation',
  branch: 'economy',
  branchLabel: 'Indian Economy',
  title: 'Basic Economics, GDP/GNP, National Income & Inflation',
  classification: 'official',
  sourceReferences: ['NCERT Class XII Introductory Macroeconomics', 'MoSPI National Income Concepts'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Macroeconomics in CDS avoids heavy maths and tests clear concepts: what counts in GDP vs GNP, why Nominal GDP differs from Real GDP, who measures CPI vs WPI inflation, and who wins or loses during rising prices.',
  part2Prerequisites: ['None required — introductory Indian Economy concepts.'],
  part3LearningObjectives: [
    'Convert cleanly among GDP, GNP, NDP, and NNP using NFIA and Depreciation.',
    'Distinguish Real GDP (constant prices) from Nominal GDP (current prices).',
    'Contrast Demand-Pull vs Cost-Push inflation, Deflation, Stagflation, and CPI vs WPI.',
  ],
  part4Theory: [
    'GDP (Gross Domestic Product) measures the market value of all FINAL goods and services produced WITHIN a country’s domestic borders in a year (regardless of producer nationality). GNP adds Net Factor Income from Abroad (NFIA): GNP = GDP + NFIA. Subtracting Depreciation converts Gross to Net (NDP = GDP − Depreciation; NNP at factor cost = National Income).',
    'Nominal GDP uses current market prices (inflated by price rise), whereas Real GDP uses constant base-year prices (shows true volume growth). GDP Deflator = (Nominal GDP / Real GDP) × 100.',
    'Inflation is a sustained rise in the general price level (lowering purchasing power). Demand-pull ("too much money chasing too few goods") contrasts with Cost-push (rising input/oil/wage costs). Deflation = negative inflation (falling prices); Disinflation = slower rate of positive inflation; Stagflation = high inflation + stagnant growth + high unemployment. During inflation, debtors generally gain and fixed-income creditors lose.',
  ],
  part5Definitions: [
    { term: 'GDP Deflator', definition: 'Ratio of Nominal GDP to Real GDP × 100 — broadest price-level gauge in an economy.' },
    { term: 'Stagflation', definition: 'Painful combination of economic stagnation, high unemployment, and persistent inflation.' },
  ],
  part6CoreConcepts: [
    { heading: 'CPI vs WPI in India', explanation: 'CPI (Consumer Price Index — retail prices, includes goods AND services; compiled by NSO/MoSPI; RBI’s inflation-targeting benchmark!). WPI (Wholesale Price Index — bulk prices, GOODS ONLY, no services; compiled by OEA, Ministry of Commerce).' },
    { heading: 'What GDP Excludes', explanation: 'Intermediate goods (avoid double counting), second-hand sales, unpaid household work, and pure transfer payments (pensions/scholarships).' },
  ],
  part7ImportantFacts: [
    { fact: 'Three GDP Measurement Methods', context: 'Product/Value-Added Method, Income Method, and Expenditure Method (GDP = C + I + G + [X − M]).' },
    { fact: 'RBI Inflation Target Band', context: '4% CPI (±2% tolerance band: 2% to 6%).' },
  ],
  part8Classifications: [
    {
      title: 'Inflation Terms Compared',
      headers: ['Term', 'Meaning'],
      rows: [
        ['Inflation', 'General prices rising (+ rate)'],
        ['Disinflation', 'Inflation still positive, but slowing down (e.g., 7% → 4%)'],
        ['Deflation', 'General prices falling (negative rate)'],
        ['Stagflation', 'High inflation + slow/zero growth + high unemployment'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'diagram',
    title: 'National Income Conversion Chain',
    items: [
      { marker: 'GDP → GNP', detail: 'Add Net Factor Income from Abroad (NFIA).' },
      { marker: 'Gross → Net', detail: 'Subtract Depreciation (consumption of fixed capital).' },
      { marker: 'Market Price → Factor Cost', detail: 'Subtract Net Indirect Taxes (Indirect Taxes − Subsidies).' },
      { marker: 'NNP at Factor Cost', detail: 'Traditional definition of National Income.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Spotting CPI vs WPI service coverage',
      prompt: 'Which index tracks changes in RETAIL prices including education and healthcare services?',
      steps: ['WPI covers ONLY bulk goods (no services).', 'CPI covers retail basket of both goods and services.'],
      answer: 'CPI (Consumer Price Index)',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ec1-b1', 'economy', 'GK-EC-001', 'National Income', 'beginner', 'To convert Gross Domestic Product (GDP) into Net Domestic Product (NDP), we subtract:', ['Indirect taxes', 'Depreciation', 'Exports', 'Subsidies'], 'B', 'Net = Gross − Depreciation (wear and tear of capital).'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ec1-i1', 'economy', 'GK-EC-001', 'Inflation', 'intermediate', 'Which economic condition combines high inflation, stagnant growth, and high unemployment?', ['Deflation', 'Disinflation', 'Stagflation', 'Hyperinflation'], 'C', 'Stagflation = stagnation + inflation.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ec1-a1', 'economy', 'GK-EC-001', 'GDP', 'advanced', 'Which of the following is NOT included when computing India’s GDP?', ['New factory machines built this year', 'Sale of a five-year-old used car', 'Banking services', 'Harvested wheat sold at market'], 'B', 'Resale of second-hand goods is excluded to avoid double counting production from an earlier year.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ec1-c1', 'economy', 'GK-EC-001', 'Indices', 'cds_level', 'Which statement correctly distinguishes India’s Wholesale Price Index (WPI) from Consumer Price Index (CPI)?', ['WPI tracks retail services while CPI excludes food.', 'WPI excludes services, whereas CPI tracks retail prices of both goods and services.', 'Both indices exclude fuel.', 'RBI targets WPI exclusively.'], 'B', 'WPI tracks wholesale goods only; CPI tracks retail goods + services and guides RBI’s MPC target.'),
    makeGkQ('ec1-c2', 'economy', 'GK-EC-001', 'Inflation Effects', 'cds_level', 'During unanticipated high inflation, which group generally benefits financially?', ['Creditors/lenders holding fixed-interest loans', 'Debtors/borrowers repaying fixed-interest loans', 'Pensioners on fixed nominal income', 'Bondholders with fixed coupons'], 'B', 'Debtors repay loans in money whose real purchasing power has fallen.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Domestic vs National', method: 'Domestic = INSIDE borders (geography); National = BY citizens (nationality, + NFIA).', whenToUse: 'GDP vs GNP MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Thinking "disinflation" means falling prices.', correction: 'Disinflation = slower price rise (still >0%); Deflation = negative price change (<0%).' },
  ],
  part18ChapterTest: [
    makeGkQ('ec1-t1', 'economy', 'GK-EC-001', 'GNP', 'beginner', 'GNP equals GDP plus:', ['Depreciation', 'Net Factor Income from Abroad (NFIA)', 'Inflation rate', 'Fiscal deficit'], 'B', 'GNP = GDP + NFIA.'),
    makeGkQ('ec1-t2', 'economy', 'GK-EC-001', 'Real GDP', 'intermediate', 'Real GDP differs from Nominal GDP because Real GDP is valued at:', ['Current market prices', 'Constant base-year prices', 'Future projected prices', 'Foreign exchange only'], 'B', 'Constant base-year prices strip out inflation to measure true real output growth.'),
    makeGkQ('ec1-t3', 'economy', 'GK-EC-001', 'Cost-Push', 'intermediate', 'Inflation triggered primarily by a sudden spike in crude oil prices is an example of:', ['Demand-pull inflation', 'Cost-push inflation', 'Disinflation', 'Deflation'], 'B', 'Rising production/input costs push supply prices upward.'),
    makeGkQ('ec1-t4', 'economy', 'GK-EC-001', 'Transfers', 'cds_level', 'Pure transfer payments such as government old-age pensions are excluded from GDP because:', ['They are paid in foreign currency', 'No current good or service is produced in exchange', 'They exceed tax receipts', 'They are private loans'], 'B', 'GDP counts only value produced during the period.'),
    makeGkQ('ec1-t5', 'economy', 'GK-EC-001', 'Deflator', 'cds_level', 'The GDP Deflator is calculated as:', ['(Real GDP / Nominal GDP) × 100', '(Nominal GDP / Real GDP) × 100', 'GDP − Depreciation', 'CPI − WPI'], 'B', 'Nominal / Real × 100 reveals overall price change across the entire economy.'),
  ],
  part19RevisionNotes: [
    'GNP = GDP + NFIA; Net = Gross − Depreciation; Real GDP = base-year prices.',
    'CPI = retail (goods+services, RBI target); WPI = wholesale (goods only).',
    'Inflation helps debtors; Stagflation = stagnation + inflation; Disinflation ≠ Deflation.',
  ],
  part20RecommendedNext: { title: 'Banking System, RBI & Monetary Policy', targetSlug: 'banking-rbi-monetary-policy', reason: 'Shows how the central bank actively steers inflation and growth.' },
};

export const BANKING_RBI_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-EC-002',
  slug: 'banking-rbi-monetary-policy',
  branch: 'economy',
  branchLabel: 'Indian Economy',
  title: 'Banking System, RBI & Monetary Policy',
  classification: 'official',
  sourceReferences: ['Reserve Bank of India (rbi.org.in)', 'NCERT Class XII Macroeconomics'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'The Reserve Bank of India (established 1 April 1935 via RBI Act 1934, nationalised 1949) regulates currency, banking, and inflation. Every CDS Economy set loves Repo, Reverse Repo, CRR, SLR, and Open Market Operations.',
  part2Prerequisites: ['National Income & Inflation (GK-EC-001).'],
  part3LearningObjectives: [
    'Trace RBI’s core functions and the 6-member Monetary Policy Committee (MPC).',
    'Distinguish quantitative tools (Repo, Bank Rate, CRR, SLR, OMO) and their exact impact on inflation/liquidity.',
    'Understand M1–M3 money supply measures and Scheduled Commercial / Payments / Small Finance Banks.',
  ],
  part4Theory: [
    'RBI operates as banker to the government, banker’s bank, lender of last resort, currency issuer (all notes ₹2 and above; ₹1 note & coins issued by Ministry of Finance, though RBI distributes them!), and custodian of foreign exchange reserves.',
    'Monetary Policy Committee (MPC — 6 members: 3 from RBI including Governor with casting vote + 3 Government appointees) sets the policy Repo Rate to target CPI inflation at 4% ± 2%.',
    'To FIGHT INFLATION (tight/hawkish policy): RBI RAISES Repo Rate, CRR, or SLR and SELLS government securities (OMO) — absorbing excess liquidity so borrowing gets costlier. To BOOST GROWTH (dovish/easy policy): RBI LOWERS rates and BUYS bonds to inject liquidity.',
  ],
  part5Definitions: [
    { term: 'Repo Rate', definition: 'Short-term interest rate at which commercial banks borrow funds from RBI against government securities.' },
    { term: 'CRR vs SLR', definition: 'CRR = cash % banks keep with RBI (earns zero interest). SLR = liquid asset % (cash, gold, govt bonds) banks keep with themselves.' },
  ],
  part6CoreConcepts: [
    { heading: 'Open Market Operations (OMO)', explanation: 'RBI selling govt bonds pulls cash OUT of banks (curbs inflation); RBI buying govt bonds pushes cash INTO banks (supports growth).' },
    { heading: 'Broad Money (M3)', explanation: 'M1 (narrow money: currency + demand deposits) is most liquid; M3 = M1 + time deposits with banks (widely used aggregate monetary resource).' },
  ],
  part7ImportantFacts: [
    { fact: '₹1 Note Signature', context: 'Signed by the Finance Secretary (Govt of India), NOT the RBI Governor.' },
    { fact: 'RBI Nationalisation', context: 'Founded 1935 (Hilton Young Commission); nationalised 1 January 1949; HQ Mumbai.' },
    { fact: 'Bank Rate vs Repo Rate', context: 'Repo = short-term with collateral; Bank Rate = long-term rediscount rate (no collateral).' },
  ],
  part8Classifications: [
    {
      title: 'How RBI Tools Fight Inflation vs Slowdown',
      headers: ['Tool', 'To Curb Inflation (Tighten)', 'To Boost Growth (Ease)'],
      rows: [
        ['Repo Rate', 'Raise', 'Cut'],
        ['CRR / SLR', 'Raise', 'Cut'],
        ['Open Market Ops (OMO)', 'Sell govt bonds', 'Buy govt bonds'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'diagram',
    title: 'Inflation-Fighting Transmission Chain',
    items: [
      { marker: '1. RBI Action', detail: 'Raises Repo Rate / CRR / sells bonds via OMO.' },
      { marker: '2. Bank Liquidity', detail: 'Less loanable money; cost of funds rises.' },
      { marker: '3. Economy Effect', detail: 'Loans get costlier → demand cools → inflation eases.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Checking CRR vs SLR holder',
      prompt: 'Which reserve is deposited in cash strictly with the RBI?',
      steps: ['CRR = Cash Reserve Ratio (kept with RBI).', 'SLR = Statutory Liquidity Ratio (kept by the bank itself in cash/gold/G-secs).'],
      answer: 'CRR',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ec2-b1', 'economy', 'GK-EC-002', 'RBI History', 'beginner', 'The Reserve Bank of India (RBI) was established in which year?', ['1929', '1935', '1949', '1955'], 'B', 'RBI began operations on 1 April 1935 (nationalised in 1949).'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ec2-i1', 'economy', 'GK-EC-002', 'Currency', 'intermediate', 'In India, the one-rupee currency note bears the signature of the:', ['RBI Governor', 'Finance Secretary, Government of India', 'Prime Minister', 'President'], 'B', 'Ministry of Finance issues the ₹1 note and coins; RBI issues ₹2 and above.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ec2-a1', 'economy', 'GK-EC-002', 'Monetary Tools', 'advanced', 'If RBI wants to ABSORB excess liquidity from the banking system via Open Market Operations, it will:', ['Buy government securities', 'Sell government securities', 'Cut CRR to zero', 'Print currency'], 'B', 'Selling bonds collects cash from banks, reducing money supply.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ec2-c1', 'economy', 'GK-EC-002', 'SLR', 'cds_level', 'Which assets qualify for a bank to maintain its Statutory Liquidity Ratio (SLR)?', ['Cash, gold, and approved government securities kept with the bank itself', 'Only US dollar notes held in Mumbai', 'Unsecured personal loans', 'Agricultural land plots'], 'A', 'SLR mandates safe liquid assets held by the bank itself.'),
    makeGkQ('ec2-c2', 'economy', 'GK-EC-002', 'MPC', 'cds_level', 'Under the flexible inflation-targeting framework, India’s Monetary Policy Committee (MPC) targets CPI inflation at:', ['2% ± 1%', '4% ± 2%', '6% ± 2%', '8% ± 1%'], 'B', 'India’s statutory CPI inflation target is 4% with a tolerance band of 2%–6%.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Rule of Higher Rate', method: 'When inflation is HIGH → RBI raises rates (fights heat). When growth slows → RBI cuts rates.', whenToUse: 'Policy direction MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Saying RBI issues the ₹1 note.', correction: 'Ministry of Finance issues ₹1 note & coins; Finance Secretary signs the ₹1 note.' },
  ],
  part18ChapterTest: [
    makeGkQ('ec2-t1', 'economy', 'GK-EC-002', 'Repo', 'beginner', 'The short-term rate at which commercial banks borrow from the RBI against collateral is the:', ['Repo Rate', 'SLR', 'Fiscal Deficit', 'Exchange Rate'], 'A', 'Repo = Repurchase Option rate.'),
    makeGkQ('ec2-t2', 'economy', 'GK-EC-002', 'MPC', 'intermediate', 'How many total members serve on India’s Monetary Policy Committee (MPC)?', ['3', '5', '6', '9'], 'C', '3 from RBI (incl. Governor) + 3 appointed by Central Government.'),
    makeGkQ('ec2-t3', 'economy', 'GK-EC-002', 'Money Supply', 'intermediate', 'Which monetary aggregate is called "Narrow Money" and is most liquid?', ['M0', 'M1', 'M3', 'M4'], 'B', 'M1 (currency + demand deposits + other deposits with RBI) is Narrow Money; M3 is Broad Money.'),
    makeGkQ('ec2-t4', 'economy', 'GK-EC-002', 'Commission', 'cds_level', 'RBI was set up on the recommendation of which Royal Commission?', ['Sarkaria Commission', 'Hilton Young Commission', 'Kothari Commission', 'Narasimham Committee'], 'B', 'The Hilton Young Commission (1926) recommended establishing a central bank.'),
    makeGkQ('ec2-t5', 'economy', 'GK-EC-002', 'CRR', 'cds_level', 'An increase in the Cash Reserve Ratio (CRR) immediately tends to:', ['Increase banks’ lending capacity', 'Reduce banks’ lendable surplus', 'Abolish income tax', 'Turn fiscal deficit positive'], 'B', 'Higher CRR locks up more cash at RBI, lowering funds available for loans.'),
  ],
  part19RevisionNotes: [
    'RBI: est. 1935 (Hilton Young), nationalised 1949; ₹1 note = Finance Secretary.',
    'MPC = 6 members; CPI target 4% ± 2%.',
    'Fight inflation: ↑Repo, ↑CRR, ↑SLR, SELL bonds (OMO).',
  ],
  part20RecommendedNext: { title: 'Fiscal Policy, Union Budget, Taxation, GST & Public Debt', targetSlug: 'fiscal-policy-budget-tax-gst', reason: 'Contrasts RBI Monetary Policy with Government Fiscal Policy.' },
};

export const FISCAL_GST_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-EC-003',
  slug: 'fiscal-policy-budget-tax-gst',
  branch: 'economy',
  branchLabel: 'Indian Economy',
  title: 'Fiscal Policy, Union Budget, Taxation, GST & Public Debt',
  classification: 'official',
  sourceReferences: ['Ministry of Finance / Union Budget Concepts (indiabudget.gov.in)', 'GST Council (gstcouncil.gov.in)'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'While RBI runs Monetary Policy, the Government of India runs Fiscal Policy via taxation, borrowing, and spending inside the Union Budget (Annual Financial Statement, Article 112). Fiscal deficit, Revenue vs Capital expenditure, and GST are staple CDS concepts.',
  part2Prerequisites: ['Banking & RBI (GK-EC-002).'],
  part3LearningObjectives: [
    'Differentiate Revenue vs Capital receipts and expenditures clearly.',
    'Compute Fiscal, Revenue, and Primary Deficits accurately.',
    'Contrast Direct vs Indirect Taxes, progressive vs regressive taxation, and GST structure.',
  ],
  part4Theory: [
    'Revenue transactions neither create assets nor reduce liabilities (salaries, interest payments, subsidies, taxes). Capital transactions DO alter assets or liabilities (building highways/railways, buying machinery, borrowings, disinvestment). Quality development budgets favour higher Capital Expenditure (Capex).',
    'Key Deficit Formulas: Fiscal Deficit = Total Expenditure − Total Receipts (excluding borrowings) = Government’s total borrowing requirement! Revenue Deficit = Revenue Expenditure − Revenue Receipts. Primary Deficit = Fiscal Deficit − Interest Payments (measures current-year gap excluding past debt servicing).',
    'Direct Taxes (Income Tax, Corporate Tax) fall directly on the payer (cannot be shifted) and are typically progressive. Indirect Taxes (GST, Customs Duty) can be shifted to the final consumer and are destination-based consumption taxes. GST (implemented 1 July 2017 via 101st Amendment) replaced multiple indirect taxes with CGST, SGST/UTGST, and IGST (interstate).',
  ],
  part5Definitions: [
    { term: 'Fiscal Deficit', definition: 'Total expenditure minus total non-debt receipts — equals total new borrowing needed that year.' },
    { term: 'Primary Deficit', definition: 'Fiscal Deficit minus Interest Payments on past debt.' },
  ],
  part6CoreConcepts: [
    { heading: 'Progressive vs Regressive Tax', explanation: 'Progressive: tax rate rises as income rises (Income Tax). Regressive/Proportional: hits lower earners harder as a share of income (flat indirect tax on essentials).' },
    { heading: 'FRBM Act (2003)', explanation: 'Fiscal Responsibility and Budget Management Act promotes disciplined borrowing and transparent medium-term fiscal targets.' },
  ],
  part7ImportantFacts: [
    { fact: 'GST Launch Date', context: '1 July 2017 (101st Constitutional Amendment Act, 2016; GST Council = Art. 279A).' },
    { fact: 'Items Outside GST', context: 'Alcohol for human consumption and key petroleum products (petrol, diesel, ATF, crude, natural gas) remain outside GST currently.' },
    { fact: 'Who Chairs GST Council?', context: 'Union Finance Minister (voting weight: Centre 1/3rd, States 2/3rds).' },
  ],
  part8Classifications: [
    {
      title: 'Revenue vs Capital Budget Examples',
      headers: ['Bucket', 'Receipts', 'Expenditure'],
      rows: [
        ['Revenue', 'Taxes, dividends, fees', 'Salaries, pensions, interest, subsidies'],
        ['Capital', 'Borrowings, disinvestment, loan recovery', 'Highways, rail tracks, schools, loan repayment'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'diagram',
    title: 'Three Core Budget Deficits',
    items: [
      { marker: 'Revenue Deficit', detail: 'Revenue Expenditure − Revenue Receipts.' },
      { marker: 'Fiscal Deficit', detail: 'Total Expenditure − Total Receipts (excl. borrowings).' },
      { marker: 'Primary Deficit', detail: 'Fiscal Deficit − Interest Payments.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Primary Deficit calculation',
      prompt: 'If Fiscal Deficit is ₹100 crore and Interest Payments are ₹35 crore, find Primary Deficit.',
      steps: ['Primary Deficit = Fiscal Deficit − Interest Payments.', '100 − 35 = ₹65 crore.'],
      answer: '₹65 crore',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ec3-b1', 'economy', 'GK-EC-003', 'Taxes', 'beginner', 'Which of the following is a DIRECT tax in India?', ['GST', 'Customs Duty', 'Personal Income Tax', 'Excise on petrol'], 'C', 'Income Tax and Corporate Tax are direct taxes borne by the taxpayer.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ec3-i1', 'economy', 'GK-EC-003', 'Deficits', 'intermediate', 'Primary Deficit is obtained by subtracting which item from Fiscal Deficit?', ['Subsidies', 'Interest payments', 'Capital expenditure', 'Direct taxes'], 'B', 'Primary Deficit = Fiscal Deficit − Interest Payments.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ec3-a1', 'economy', 'GK-EC-003', 'Budget', 'advanced', 'Spending by the government on building national highways and ports is classified as:', ['Revenue expenditure', 'Capital expenditure', 'Transfer payment', 'Direct subsidy'], 'B', 'Creating long-term physical assets is Capital Expenditure (Capex).'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ec3-c1', 'economy', 'GK-EC-003', 'GST', 'cds_level', 'GST in India is best described as a:', ['Origin-based direct tax', 'Destination-based indirect tax', 'Progressive wealth tax', 'State-only property levy'], 'B', 'Tax accrues to the state where final consumption takes place (destination principle).'),
    makeGkQ('ec3-c2', 'economy', 'GK-EC-003', 'Fiscal Deficit', 'cds_level', 'Fiscal Deficit in the Union Budget directly measures the government’s:', ['Total export earnings', 'Total borrowing requirement during the financial year', 'Total foreign exchange reserves', 'RBI gold holdings'], 'B', 'Fiscal deficit equals total expenditure minus non-debt receipts, i.e., net borrowings needed.'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'Asset/Liability Test', method: 'Does it build an asset or change debt? YES = Capital. NO (routine recurring) = Revenue.', whenToUse: 'Union Budget classification MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Calling "Interest payments" capital expenditure.', correction: 'Interest payment is recurring REVENUE expenditure; repaying loan principal is CAPITAL expenditure.' },
  ],
  part18ChapterTest: [
    makeGkQ('ec3-t1', 'economy', 'GK-EC-003', 'GST', 'beginner', 'GST was rolled out across India on:', ['1 April 2016', '1 July 2017', '15 August 2017', '1 January 2018'], 'B', 'Launched midnight 1 July 2017.'),
    makeGkQ('ec3-t2', 'economy', 'GK-EC-003', 'GST Council', 'intermediate', 'Who chairs the GST Council (Article 279A)?', ['Prime Minister', 'Union Finance Minister', 'RBI Governor', 'CAG'], 'B', 'Union Finance Minister chairs the GST Council.'),
    makeGkQ('ec3-t3', 'economy', 'GK-EC-003', 'Direct/Indirect', 'intermediate', 'A tax where the burden cannot easily be shifted onto another person is a:', ['Direct tax', 'Indirect tax', 'Tariff', 'Destination levy'], 'A', 'Impact and incidence rest on the same person for direct taxes.'),
    makeGkQ('ec3-t4', 'economy', 'GK-EC-003', 'FRBM', 'cds_level', 'What does the acronym FRBM stand for in Indian fiscal law?', ['Foreign Reserve Banking Mandate', 'Fiscal Responsibility and Budget Management', 'Federal Revenue Balance Mechanism', 'Finance Regulatory Board Measure'], 'B', 'FRBM Act, 2003 targets fiscal prudence and deficit transparency.'),
    makeGkQ('ec3-t5', 'economy', 'GK-EC-003', 'Capital', 'cds_level', 'Which receipt is classified as a CAPITAL receipt?', ['GST collection', 'Corporate tax', 'Proceeds from PSU disinvestment', 'Passport fee'], 'C', 'Disinvestment sells government equity (reduces asset) → non-debt Capital Receipt.'),
  ],
  part19RevisionNotes: [
    'Capital = changes assets/liabilities; Revenue = recurring routine (interest paid = revenue!).',
    'Fiscal Deficit = borrowing need; Primary = Fiscal − Interest.',
    'GST: 1 July 2017, destination-based indirect tax, 101st Amend, Art. 279A (FM chairs).',
  ],
  part20RecommendedNext: { title: 'Poverty, Sectors, Balance of Payments, Forex & Planning', targetSlug: 'poverty-sectors-trade-schemes', reason: 'Completes Economy with external trade, BoP, and structural planning.' },
};

export const TRADE_BOP_PLANNING_CHAPTER: GkChapterContent = {
  syllabusCode: 'GK-EC-004',
  slug: 'poverty-sectors-trade-schemes',
  branch: 'economy',
  branchLabel: 'Indian Economy',
  title: 'Poverty, Sectors, Balance of Payments, Forex & Planning',
  classification: 'official',
  sourceReferences: ['NCERT Class XI Indian Economic Development', 'NCERT Class XII Open-Economy Macroeconomics'],
  lastVerifiedDate: '2026-12-22',
  part1Introduction:
    'Rounding out Indian Economy, this chapter links domestic development (sectors, unemployment types, poverty committees, 1991 LPG reforms, NITI Aayog) with external trade (Balance of Payments, Current vs Capital Account, currency appreciation vs depreciation).',
  part2Prerequisites: ['Fiscal Policy & Budget (GK-EC-003).'],
  part3LearningObjectives: [
    'Identify Primary, Secondary, and Tertiary sectors plus disguised, frictional, and structural unemployment.',
    'Separate Balance of Trade (goods only) from Current Account (goods + services + remittances) and Capital Account.',
    'Summarise the 1991 LPG reforms and Planning Commission → NITI Aayog shift.',
  ],
  part4Theory: [
    'Economic sectors: Primary (agriculture, mining, fishing), Secondary (manufacturing, construction), Tertiary (services — IT, banking, transport, largest share of India’s GDP!). Common unemployment types: Disguised (marginal productivity ≈ 0, common in farms), Structural (skill mismatch), Frictional (temporary job switch), Cyclical (recession-driven).',
    'Balance of Payments (BoP) records ALL economic transactions between residents and the rest of the world. Balance of Trade (BoT) covers ONLY visible merchandise goods (Exports − Imports). Current Account adds invisible services, income, and remittances. Capital Account records FDI, FPI (portfolio equity), and external loans.',
    'India’s 1991 Balance-of-Payments crisis triggered LPG reforms: Liberalisation (end of Licence Raj), Privatisation (disinvestment), and Globalisation (lower tariffs, FDI opening). In 2015, the Planning Commission (1950–2014, 12 Five-Year Plans) was replaced by NITI Aayog (non-constitutional think tank emphasising cooperative federalism; PM = Chairperson).',
  ],
  part5Definitions: [
    { term: 'Disguised Unemployment', definition: 'More workers employed than needed — removing extra workers does not reduce output (zero marginal productivity).' },
    { term: 'Depreciation vs Devaluation', definition: 'Depreciation = market-driven fall in currency value (floating rate). Devaluation = deliberate official cut (fixed rate).' },
  ],
  part6CoreConcepts: [
    { heading: 'FDI vs FPI', explanation: 'FDI (Foreign Direct Investment): long-term stake & management control (factories/plants). FPI (Foreign Portfolio Investment): short-term stock/bond flows ("hot money").' },
    { heading: 'Impact of Rupee Depreciation', explanation: 'Makes Indian EXPORTS cheaper/more competitive abroad, while making IMPORTS (like crude oil) more expensive domestically.' },
  ],
  part7ImportantFacts: [
    { fact: 'NITI Aayog (1 Jan 2015)', context: 'National Institution for Transforming India; replaced Planning Commission; chaired by PM.' },
    { fact: '1991 LPG Reforms', context: 'Under PM P.V. Narasimha Rao and Finance Minister Dr. Manmohan Singh.' },
    { fact: 'Remittances', context: 'Count inside the Current Account (transfers), NOT Capital Account.' },
  ],
  part8Classifications: [
    {
      title: 'BoP Account Breakdown',
      headers: ['Account', 'Includes'],
      rows: [
        ['Current Account', 'Merchandise goods (BoT), services (IT), income, remittances'],
        ['Capital Account', 'FDI, FPI, ECB loans, banking capital, forex reserve changes'],
      ],
    },
  ],
  part9VisualGuide: {
    kind: 'timeline',
    title: 'Post-Independence Planning & Reform Milestones',
    items: [
      { marker: '1950 / 1951', detail: 'Planning Commission created; First Five-Year Plan (agriculture).' },
      { marker: '1956–1961', detail: 'Second Five-Year Plan (Mahalanobis model — heavy industry).' },
      { marker: '1991', detail: 'LPG Economic Reforms end Licence Raj.' },
      { marker: '1 Jan 2015', detail: 'NITI Aayog replaces Planning Commission.' },
    ],
  },
  part10SolvedExamples: [
    {
      title: 'Distinguishing BoT from Current Account',
      prompt: 'India exports ₹100B in IT software services. Does this improve Balance of Trade or Current Account?',
      steps: ['BoT = visible GOODS only.', 'Software services = invisibles inside Current Account.'],
      answer: 'Current Account (not Balance of Trade)',
    },
  ],
  part11BeginnerPractice: [
    makeGkQ('ec4-b1', 'economy', 'GK-EC-004', 'Sectors', 'beginner', 'Which sector currently contributes the LARGEST share of India’s GDP?', ['Primary (Agriculture)', 'Secondary (Manufacturing)', 'Tertiary (Services)', 'Mining only'], 'C', 'Services (Tertiary sector) accounts for over half of India’s GDP.'),
  ],
  part12IntermediatePractice: [
    makeGkQ('ec4-i1', 'economy', 'GK-EC-004', 'Unemployment', 'intermediate', 'When 7 people cultivate a plot that actually needs only 4 without raising output, the extra 3 face:', ['Frictional unemployment', 'Disguised unemployment', 'Cyclical unemployment', 'Seasonal migration'], 'B', 'Zero marginal productivity of extra labour defines disguised unemployment.'),
  ],
  part13AdvancedPractice: [
    makeGkQ('ec4-a1', 'economy', 'GK-EC-004', 'Forex', 'advanced', 'If the Indian Rupee depreciates against the US Dollar, what happens immediately to Indian exports and crude-oil imports?', ['Exports become cheaper abroad; imports become costlier', 'Both become cheaper', 'Imports become cheaper; exports costlier', 'No price change'], 'A', 'A weaker rupee gives exporters more rupees per dollar, while raising rupee cost of dollar-priced imports.'),
  ],
  part14CdsLevelPractice: [
    makeGkQ('ec4-c1', 'economy', 'GK-EC-004', 'BoP', 'cds_level', 'Which transaction is recorded under the CAPITAL Account of India’s Balance of Payments?', ['Export of software services', 'Remittances from diaspora workers', 'Foreign Direct Investment (FDI) into an Indian factory', 'Crude oil imports'], 'C', 'FDI changes long-term cross-border asset/liability claims → Capital Account.'),
    makeGkQ('ec4-c2', 'economy', 'GK-EC-004', 'Planning', 'cds_level', 'India’s Second Five-Year Plan (1956–61), focused on rapid heavy industrialisation, was based on the model of:', ['Harrod–Domar', 'P.C. Mahalanobis', 'Amartya Sen', 'Raghuram Rajan'], 'B', '1st Plan = Harrod–Domar (agriculture); 2nd Plan = P.C. Mahalanobis (heavy industry).'),
  ],
  part15VerifiedPyqStatus: 'No official UPSC PYQs are bundled in this chapter yet. All questions are verified original_practice items.',
  part16ExamTechniques: [
    { title: 'FDI vs FPI Memory Hook', method: 'D = Direct/Durable (factory, management). P = Portfolio/Paper (shares, bonds).', whenToUse: 'Capital account MCQs.' },
  ],
  part17CommonMistakes: [
    { mistake: 'Confusing Currency Depreciation (market) with Devaluation (government decision).', correction: 'Depreciation = floating market move; Devaluation = official fixed-rate reduction.' },
  ],
  part18ChapterTest: [
    makeGkQ('ec4-t1', 'economy', 'GK-EC-004', 'NITI', 'beginner', 'Who serves as the ex-officio Chairperson of NITI Aayog?', ['Finance Minister', 'Prime Minister of India', 'RBI Governor', 'Chief Justice'], 'B', 'PM chairs NITI Aayog.'),
    makeGkQ('ec4-t2', 'economy', 'GK-EC-004', 'BoT', 'intermediate', 'Balance of Trade (BoT) measures the difference between exports and imports of:', ['Visible merchandise goods only', 'Services only', 'FDI and FPI', 'Remittances'], 'A', 'Services/invisibles are added in the Current Account.'),
    makeGkQ('ec4-t3', 'economy', 'GK-EC-004', 'LPG', 'intermediate', 'In 1991 LPG reforms, the letters LPG stand for:', ['Loans, Prices, Growth', 'Liberalisation, Privatisation, Globalisation', 'Labour, Production, Goods', 'Local, Public, Global'], 'B', 'Landmark 1991 structural economic reforms.'),
    makeGkQ('ec4-t4', 'economy', 'GK-EC-004', 'Unemployment', 'cds_level', 'Short-term unemployment while a worker leaves one job and searches for another is called:', ['Disguised', 'Frictional', 'Structural', 'Chronic'], 'B', 'Frictional unemployment reflects normal transition/search lag.'),
    makeGkQ('ec4-t5', 'economy', 'GK-EC-004', 'Remittances', 'cds_level', 'Money sent home by Indian workers abroad (remittances) enters which BoP component?', ['Capital Account', 'Current Account (transfers)', 'Gold reserves only', 'Unrecorded errors'], 'B', 'Unilateral private transfers like remittances belong in the Current Account.'),
  ],
  part19RevisionNotes: [
    'Primary (farm), Secondary (industry), Tertiary (services — largest GDP share).',
    'BoT = goods only; Current Account = goods + services + remittances; Capital = FDI/FPI/loans.',
    '1st Plan (Harrod–Domar), 2nd Plan (Mahalanobis), 1991 LPG, 2015 NITI Aayog (PM chairs).',
  ],
  part20RecommendedNext: { title: 'Units, Motion, Laws of Motion, Energy, Gravitation & Pressure', targetSlug: 'physics-mechanics-gravitation', reason: 'Enters General Science — typically the highest-ROI part of CDS GK!' },
};
