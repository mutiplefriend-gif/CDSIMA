import type { GtoContentItemDTO, GtoResourceDTO } from '@cdsima/shared';

export const SEED_GTO_CONTENT: readonly GtoContentItemDTO[] = [
  // GD (9)
  { id: '00000000-0000-4000-9000-000000000001', moduleSlug: 'gd', slug: 'gd-defence-modernisation', title: 'Balancing Defence Modernisation and Indigenisation', category: 'Defence & National Security', difficulty: 'intermediate', summary: 'Discuss practical trade-offs between rapid capability acquisition and domestic manufacturing.', details: { leads: ['Domestic R&D builds long-term resilience', 'Selective urgent imports bridge immediate gaps', 'Public-private partnerships accelerate testing'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 1 },
  { id: '00000000-0000-4000-9000-000000000002', moduleSlug: 'gd', slug: 'gd-tech-ai-education', title: 'Responsible Use of Digital Tools in Classrooms', category: 'Technology', difficulty: 'basic', summary: 'Examine how technology assists learning versus risks of passive reliance.', details: { leads: ['Guided tools improve practice', 'Core fundamentals still require human guidance', 'Digital literacy protects students online'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 2 },
  { id: '00000000-0000-4000-9000-000000000003', moduleSlug: 'gd', slug: 'gd-skill-education', title: 'Vocational Skills vs Traditional Degrees', category: 'Education', difficulty: 'basic', summary: 'Explore ways higher education and hands-on skills can complement each other.', details: { leads: ['Practical training improves employability', 'Foundational theory supports long-term growth', 'Apprenticeships link campuses with industry'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 3 },
  { id: '00000000-0000-4000-9000-000000000004', moduleSlug: 'gd', slug: 'gd-economy-digital-payments', title: 'Growth of Cashless Transactions in Smaller Towns', category: 'Economy', difficulty: 'basic', summary: 'Discuss adoption drivers, infrastructure gaps, and user awareness needs.', details: { leads: ['Ease of small-value payments', 'Need for reliable connectivity', 'Cyber-fraud awareness for first-time users'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 4 },
  { id: '00000000-0000-4000-9000-000000000005', moduleSlug: 'gd', slug: 'gd-social-rural-healthcare', title: 'Strengthening Primary Healthcare Access', category: 'Social Development', difficulty: 'intermediate', summary: 'Focus on preventive health, staffing, and community participation.', details: { leads: ['Early screening reduces severe illness', 'Tele-consultation supports remote clinics', 'Clean water and sanitation reinforce health'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 5 },
  { id: '00000000-0000-4000-9000-000000000006', moduleSlug: 'gd', slug: 'gd-env-urban-water', title: 'Urban Water Conservation & Drainage', category: 'Environment', difficulty: 'basic', summary: 'Discuss citizen habits, rainwater harvesting, and civic upkeep.', details: { leads: ['Protecting local water bodies', 'Household greywater reuse', 'Routine pre-monsoon drain clearing'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 6 },
  { id: '00000000-0000-4000-9000-000000000007', moduleSlug: 'gd', slug: 'gd-ir-regional-cooperation', title: 'Value of Regional Humanitarian & Disaster Cooperation', category: 'International Relations', difficulty: 'intermediate', summary: 'Examine shared logistics, early warning systems, and trust-building.', details: { leads: ['Shared weather alerts save lives', 'Joint drills improve response speed', 'Neutral relief efforts build goodwill'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 7 },
  { id: '00000000-0000-4000-9000-000000000008', moduleSlug: 'gd', slug: 'gd-lead-teamwork-pressure', title: 'Leadership Under Tight Deadlines: Directive vs Collaborative', category: 'Leadership & Teamwork', difficulty: 'basic', summary: 'Discuss when calm delegation works best versus consensus building.', details: { leads: ['Context determines leadership style', 'Clear communication prevents duplication', 'Ownership keeps morale steady'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 8 },
  { id: '00000000-0000-4000-9000-000000000009', moduleSlug: 'gd', slug: 'gd-ca-renewable-transition', title: 'Practical Pace for Clean Energy Transition', category: 'Current Affairs (Verify Facts)', difficulty: 'advanced', summary: 'Discuss balancing grid reliability, affordability, and clean energy adoption. Verify latest official statistics before citing numbers.', details: { leads: ['Grid storage and transmission matter', 'Community solar reduces local load', 'Verify current official targets before citing figures'] }, requiresVerification: true, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 9 },

  // GPE (2)
  { id: '00000000-0000-4000-9000-000000000011', moduleSlug: 'gpe', slug: 'gpe-kaveri-camp-junction', title: 'Fictional Scenario: Camp Junction Evening Tasks', category: 'Multi-Problem Planning', difficulty: 'intermediate', summary: 'Your group of 6 volunteers is at fictional Hillview Camp Junction at 4:00 PM with 90 minutes before dusk.', details: { location: 'Fictional Hillview Camp Junction', people: '6 fit volunteers (you included)', resources: ['1 utility jeep (4 seats)', '2 bicycles', '1 basic first-aid kit', '2 flashlights', 'charged mobile phones'], timeAvailable: '90 minutes before dusk (5:30 PM)', objective: 'Address urgent safety issue first, complete secondary errands, and regroup safely by 5:30 PM.', problems: ['A hiker sprained an ankle near North Trail (3 km unpaved path).', 'Local clinic 5 km East needs sealed medicine parcel before 5:00 PM.', 'A broken culvert signboard sits at West Crossing (2 km away) risking evening cyclists.', 'Group must return all borrowed lanterns to Camp Office by 5:30 PM.'], safetyConsiderations: ['Do not send a lone injured person unattended', 'Obey daylight and speed limits on unpaved paths', 'Keep at least two phones with battery reserve'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 1 },
  { id: '00000000-0000-4000-9000-000000000012', moduleSlug: 'gpe', slug: 'gpe-ridge-village-fest', title: 'Fictional Scenario: Meadow Ridge Community Fair', category: 'Community Logistics', difficulty: 'basic', summary: 'Five student volunteers are coordinating a small fictional town fair when three simultaneous issues appear.', details: { location: 'Fictional Meadow Ridge Grounds', people: '5 student volunteers', resources: ['1 scooter', '2 walkie-talkies', '1 megaphone', '1 water dispenser'], timeAvailable: '60 minutes before chief guest arrives', objective: 'Ensure crowd safety, drinking water continuity, and smooth arrival.', problems: ['A child is separated from parents near Gate B.', 'Water drum near Stage C is nearly empty.', 'An electrical cord across Walkway A is creating a tripping hazard.'], safetyConsiderations: ['Prioritise child safety and electrical hazard immediately', 'Avoid creating panic over the megaphone'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 2 },

  // PGT (2)
  { id: '00000000-0000-4000-9000-000000000021', moduleSlug: 'pgt', slug: 'pgt-stream-crossing-concept', title: 'Conceptual Exercise: Multi-Stage Zone Crossing', category: 'Coordination & Rules', difficulty: 'intermediate', summary: 'Plan how a team of 8 coordinates helping materials across a sequence of colour-coded boundary zones conceptually.', details: { rules: ['Respect out-of-bounds ground zones', 'Move helping materials and team together', 'Do not leave teammates or load stranded', 'Keep ideas simple and safe'], materials: ['1 flat plank', '1 wooden pole', '1 short rope'], focus: ['Cooperation', 'Communication', 'Initiative', 'Planning', 'Responsibility'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 1 },
  { id: '00000000-0000-4000-9000-000000000022', moduleSlug: 'pgt', slug: 'pgt-courtyard-supply-line', title: 'Conceptual Exercise: Courtyard Supply Line', category: 'Resource Planning', difficulty: 'basic', summary: 'Coordinate role rotation so two members check stability, two pass equipment, and two communicate sequence clearly.', details: { rules: ['Check support before shifting load', 'Listen before proposing a competing plan', 'Adapt calmly if a rule blocks the first idea'], materials: ['2 short boards', '1 strap'], focus: ['Adaptability', 'Group Coordination', 'Communication'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 2 },

  // HGT (1)
  { id: '00000000-0000-4000-9000-000000000031', moduleSlug: 'hgt', slug: 'hgt-small-team-bridge', title: 'Half Group Coordination: Four-Member Plan', category: 'Small-Group Teamwork', difficulty: 'intermediate', summary: 'With half the group size, every member carries greater responsibility for idea generation, stability checks, and clear communication.', details: { comparison: 'Unlike PGT (larger group with multiple simultaneous voices), HGT exposes quieter members and requires balanced initiative without dominating.', focus: ['Active participation', 'Constructive listening', 'Shared responsibility'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 1 },

  // Individual Obstacles (6)
  { id: '00000000-0000-4000-9000-000000000041', moduleSlug: 'individual-obstacles', slug: 'io-balance-beam', title: 'Balance Walk (Conceptual Awareness)', category: 'Balance & Focus', difficulty: 'basic', summary: 'Controlled steady walk across a low flat beam focusing on posture and calm gaze.', details: { safety: 'Practice only on approved, dry, low-height equipment with proper footwear and supervision.' }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 1 },
  { id: '00000000-0000-4000-9000-000000000042', moduleSlug: 'individual-obstacles', slug: 'io-zigzag-walk', title: 'Zig-Zag Balance Pattern', category: 'Balance & Coordination', difficulty: 'basic', summary: 'Changing direction smoothly while maintaining steady breath and balance.', details: { safety: 'Warm up ankles and knees first; avoid slippery surfaces.' }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 2 },
  { id: '00000000-0000-4000-9000-000000000043', moduleSlug: 'individual-obstacles', slug: 'io-low-wall-vault', title: 'Wall Crossing Technique (Progressive)', category: 'Upper Body & Technique', difficulty: 'intermediate', summary: 'General awareness of progressive upper-body strength and controlled landing mechanics.', details: { safety: 'Use regulated height and padded landing surfaces only under qualified supervision.' }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 3 },
  { id: '00000000-0000-4000-9000-000000000044', moduleSlug: 'individual-obstacles', slug: 'io-rope-climb-basic', title: 'Vertical Grip & Climb Prep', category: 'Grip & Endurance', difficulty: 'advanced', summary: 'Progressive grip strength, core stability, and safe descent principles.', details: { safety: 'Never slide down rapidly; use crash mats and supervision.' }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 4 },
  { id: '00000000-0000-4000-9000-000000000045', moduleSlug: 'individual-obstacles', slug: 'io-broad-jump-drill', title: 'Controlled Broad Jump Awareness', category: 'Lower Body Power', difficulty: 'intermediate', summary: 'Focus on safe knee-bent landing and balanced posture rather than reckless distance.', details: { safety: 'Warm up calves, hamstrings, and hips before jumping on soft, level ground.' }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 5 },
  { id: '00000000-0000-4000-9000-000000000046', moduleSlug: 'individual-obstacles', slug: 'io-shuttle-agility', title: 'Pacing & Agility Awareness', category: 'Stamina & Pacing', difficulty: 'basic', summary: 'Maintaining smooth breathing and turning mechanics over short intervals.', details: { safety: 'Hydrate adequately and follow progressive conditioning plans.' }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 6 },

  // Command Task (2)
  { id: '00000000-0000-4000-9000-000000000051', moduleSlug: 'command-task', slug: 'ct-medical-kit-relay', title: 'Command Scenario: Relief Kit Transfer', category: 'Delegation & Briefing', difficulty: 'intermediate', summary: 'As task leader, select 2 helpers from your group and plan how to move a fragile supply box across a restricted courtyard layout.', details: { helpers: ['2 peer helpers selected by you'], constraints: ['Box must stay upright', 'No running inside restricted zone', 'One approach path becomes unavailable midway'], checklist: ['State objective clearly', 'Assign specific roles', 'Check understanding before starting', 'Adapt calmly to changes', 'Verify safety'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 1 },
  { id: '00000000-0000-4000-9000-000000000052', moduleSlug: 'command-task', slug: 'ct-damaged-marker-plan', title: 'Command Scenario: Alternate Route Adjustment', category: 'Adaptability', difficulty: 'advanced', summary: 'Mid-task, a primary boundary becomes blocked. Re-brief helpers concisely without losing composure or blaming anyone.', details: { helpers: ['2 peer helpers'], constraints: ['Limited verbal briefing time', 'Maintain calm tone', 'Keep team aligned on safety'], checklist: ['Acknowledge constraint', 'Choose simplest alternate', 'Re-confirm roles', 'Complete safely'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 2 },

  // Snake Race (1)
  { id: '00000000-0000-4000-9000-000000000061', moduleSlug: 'snake-race', slug: 'gor-team-pacing-plan', title: 'Conceptual Plan: Team Rhythm & Safe Pacing', category: 'Group Obstacle Race', difficulty: 'intermediate', summary: 'Plan communication cues, teammate encouragement, and safe sequencing for a group carrying a shared object conceptually.', details: { principles: ['Keep everyone together rather than leaving slower members behind', 'Use crisp, encouraging verbal cues', 'Never rush landings or misuse equipment', 'Follow facilitator safety rules strictly'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 1 },

  // Lecturette (9)
  { id: '00000000-0000-4000-9000-000000000071', moduleSlug: 'lecturette', slug: 'lec-defence-indigenisation', title: 'Role of Indigenisation in National Security', category: 'Defence', difficulty: 'intermediate', summary: 'Cover strategic autonomy, supply-chain resilience, and R&D collaboration. Verify latest official figures before speaking.', details: { suggestedStructure: ['Definition & relevance', 'Key benefits & challenges', 'Balanced conclusion'] }, requiresVerification: true, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 1 },
  { id: '00000000-0000-4000-9000-000000000072', moduleSlug: 'lecturette', slug: 'lec-tech-cyber-hygiene', title: 'Everyday Cyber Hygiene for Citizens', category: 'Science & Technology', difficulty: 'basic', summary: 'Practical habits for passwords, phishing awareness, and safe device use.', details: { suggestedStructure: ['Why it matters', '3 practical habits', 'Summary'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 2 },
  { id: '00000000-0000-4000-9000-000000000073', moduleSlug: 'lecturette', slug: 'lec-edu-lifelong-learning', title: 'Importance of Lifelong Learning', category: 'Education', difficulty: 'basic', summary: 'How curiosity and continuous upskilling help across any career.', details: { suggestedStructure: ['Changing world', 'Examples of continuous learning', 'Takeaway'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 3 },
  { id: '00000000-0000-4000-9000-000000000074', moduleSlug: 'lecturette', slug: 'lec-econ-msme-growth', title: 'Small Businesses and Local Employment', category: 'Economy', difficulty: 'intermediate', summary: 'Discuss credit access, digital adoption, and quality standards. Verify latest official stats before citing numbers.', details: { suggestedStructure: ['Role of MSMEs', 'Practical challenges', 'Support pathways'] }, requiresVerification: true, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 4 },
  { id: '00000000-0000-4000-9000-000000000075', moduleSlug: 'lecturette', slug: 'lec-society-civic-sense', title: 'Everyday Civic Responsibility', category: 'Society', difficulty: 'basic', summary: 'Queue discipline, cleanliness, traffic patience, and neighbourhood respect.', details: { suggestedStructure: ['Meaning', 'Small daily actions', 'Community impact'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 5 },
  { id: '00000000-0000-4000-9000-000000000076', moduleSlug: 'lecturette', slug: 'lec-env-waste-management', title: 'Source Segregation & Waste Reduction', category: 'Environment', difficulty: 'basic', summary: 'Why reducing and sorting waste at home eases municipal pressure.', details: { suggestedStructure: ['Problem overview', 'Home-level habits', 'Long-term benefit'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 6 },
  { id: '00000000-0000-4000-9000-000000000077', moduleSlug: 'lecturette', slug: 'lec-ir-maritime-security', title: 'Maritime Connectivity and Cooperation', category: 'International Relations', difficulty: 'advanced', summary: 'Discuss sea-lane stability, humanitarian aid, and regional dialogue.', details: { suggestedStructure: ['Geography & trade', 'Shared challenges', 'Cooperative outlook'] }, requiresVerification: true, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 7 },
  { id: '00000000-0000-4000-9000-000000000078', moduleSlug: 'lecturette', slug: 'lec-lead-ethical-choices', title: 'Integrity When No One Is Watching', category: 'Leadership', difficulty: 'basic', summary: 'Small everyday choices that build long-term trust in any team.', details: { suggestedStructure: ['Definition', 'Everyday scenario', 'Reflection'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 8 },
  { id: '00000000-0000-4000-9000-000000000079', moduleSlug: 'lecturette', slug: 'lec-ga-disaster-preparedness', title: 'Community Disaster Preparedness', category: 'General Awareness', difficulty: 'basic', summary: 'Emergency contacts, basic first aid, and calm local coordination.', details: { suggestedStructure: ['Preparedness vs panic', '3 simple steps', 'Conclusion'] }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 9 },

  // FGT (1)
  { id: '00000000-0000-4000-9000-000000000081', moduleSlug: 'fgt', slug: 'fgt-final-relay-coordination', title: 'Final Group Task: Integrated Teamwork Plan', category: 'Full-Group Synthesis', difficulty: 'advanced', summary: 'Synthesise communication, time management, and cooperative planning across the full group.', details: { comparison: { pgt: 'Full group progressive rules; foundational teamwork observed.', hgt: 'Smaller half-group; individual clarity and initiative more visible.', fgt: 'Full group again; confirms consistency, adaptability, and time discipline.' } }, requiresVerification: false, isOriginalPractice: true, provenance: 'ORIGINAL PRACTICE', displayOrder: 1 },
];

export const GTO_RESOURCES: readonly GtoResourceDTO[] = [
  {
    id: 'gto-res-official-army',
    title: 'Join Indian Army (Official Portal)',
    category: 'official',
    topic: 'Official SSB Instructions',
    description: 'Official recruitment notices, SSB call-up instructions, and officer entry criteria.',
    url: 'https://joinindianarmy.nic.in',
  },
  {
    id: 'gto-res-official-upsc',
    title: 'Union Public Service Commission (UPSC)',
    category: 'official',
    topic: 'CDS Examination',
    description: 'Official CDS examination notifications, syllabus, and schedules.',
    url: 'https://upsc.gov.in',
  },
  {
    id: 'gto-res-edu-gd',
    title: 'Constructive Group Discussion Habits',
    category: 'educational',
    topic: 'Communication & GD',
    description: 'Speak calmly, listen before responding, support points with everyday logic, and avoid interrupting peers.',
    url: null,
  },
  {
    id: 'gto-res-edu-safety',
    title: 'Safe Progressive Physical Preparation',
    category: 'educational',
    topic: 'Safety & Individual Obstacles',
    description: 'Focus on warm-up, mobility, hydration, qualified supervision, and gradual progression rather than risky stunts.',
    url: null,
  },
  {
    id: 'gto-res-edu-mistakes',
    title: 'Common GTO Preparation Mistakes',
    category: 'educational',
    topic: 'Common Mistakes',
    description: 'Avoid dominating teammates, memorising canned GPE solutions, ignoring constraints, or rushing safety rules.',
    url: null,
  },
  {
    id: 'gto-res-orig-planning',
    title: 'CDSIMA Original GPE & Command Planning Guide',
    category: 'original_practice',
    topic: 'Planning & Leadership',
    description: 'Step-by-step practice framework: clarify objective, identify safety priorities, assign helpers, and plan contingencies.',
    url: null,
  },
  {
    id: 'gto-res-orig-progression',
    title: 'CDSIMA PGT vs HGT vs FGT Comparison Notes',
    category: 'original_practice',
    topic: 'Teamwork & Adaptability',
    description: 'Original educational summary explaining how group size and task sequence shift participation expectations across Day 3–4.',
    url: null,
  },
];
