-- CDS Warrior Academy — Migration 006: SSB GTO Tasks & Group Testing
-- Forward migration ONLY (DO NOT execute while PostgreSQL verification is pending).
-- Provenance: All seeded content is ORIGINAL PRACTICE material authored for CDSIMA.
-- Fictional GPE scenarios and maps are NOT official SSB exercises.

-- =============================================================================
-- 1. GTO Content Catalogue (All 9 Modules)
-- =============================================================================
CREATE TABLE IF NOT EXISTS ssb_gto_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_slug VARCHAR(32) NOT NULL CHECK (module_slug IN (
    'gd', 'gpe', 'pgt', 'hgt', 'individual-obstacles', 'command-task', 'snake-race', 'lecturette', 'fgt'
  )),
  slug VARCHAR(96) NOT NULL UNIQUE,
  title VARCHAR(180) NOT NULL,
  category VARCHAR(64) NOT NULL,
  difficulty VARCHAR(16) NOT NULL CHECK (difficulty IN ('basic', 'intermediate', 'advanced')),
  summary TEXT NOT NULL,
  details_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  requires_verification BOOLEAN NOT NULL DEFAULT false,
  is_original_practice BOOLEAN NOT NULL DEFAULT true,
  provenance VARCHAR(64) NOT NULL DEFAULT 'ORIGINAL PRACTICE',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ssb_gto_content_module ON ssb_gto_content (module_slug, is_published, display_order ASC);
CREATE INDEX IF NOT EXISTS idx_ssb_gto_content_category ON ssb_gto_content (module_slug, category);

-- =============================================================================
-- 2. GTO User Attempts (GD, GPE, PGT, HGT, CT, GOR, Lecturette, FGT)
-- =============================================================================
CREATE TABLE IF NOT EXISTS ssb_gto_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  module_slug VARCHAR(32) NOT NULL CHECK (module_slug IN (
    'gd', 'gpe', 'pgt', 'hgt', 'command-task', 'snake-race', 'lecturette', 'fgt'
  )),
  content_id UUID REFERENCES ssb_gto_content(id) ON DELETE SET NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'in_progress' CHECK (status IN ('draft', 'in_progress', 'submitted')),
  title VARCHAR(180) NOT NULL,
  payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  reflection_notes TEXT NOT NULL DEFAULT '',
  self_eval_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  word_count INTEGER NOT NULL DEFAULT 0 CHECK (word_count >= 0),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  submitted_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_ssb_gto_attempts_user_mod ON ssb_gto_attempts (user_id, module_slug, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_ssb_gto_attempts_user_status ON ssb_gto_attempts (user_id, status, updated_at DESC);
-- Prevents concurrent tabs from opening multiple active in-progress attempts for the same user & module.
CREATE UNIQUE INDEX IF NOT EXISTS idx_ssb_gto_active_attempt_unique
  ON ssb_gto_attempts (user_id, module_slug)
  WHERE status = 'in_progress';

-- =============================================================================
-- 3. Individual Obstacles Practice Logs (User-Owned Safe Training History)
-- =============================================================================
CREATE TABLE IF NOT EXISTS ssb_gto_obstacle_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  obstacle_id UUID NOT NULL REFERENCES ssb_gto_content(id) ON DELETE RESTRICT,
  attempt_date DATE NOT NULL,
  difficulty VARCHAR(16) NOT NULL CHECK (difficulty IN ('basic', 'intermediate', 'advanced')),
  completion_status VARCHAR(20) NOT NULL CHECK (completion_status IN ('attempted', 'completed', 'skipped', 'modified_safe')),
  performance_notes TEXT NOT NULL DEFAULT '',
  improvement_target TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_ssb_gto_obstacle_logs_user ON ssb_gto_obstacle_logs (user_id, attempt_date DESC, created_at DESC);

-- =============================================================================
-- Preflight Conflict Checks (Abort Loudly on Mismatched Seeded Identifiers)
-- =============================================================================
DO $$
DECLARE
  v_conflict RECORD;
BEGIN
  SELECT c.slug, c.id AS actual_id, v.expected_id
    INTO v_conflict
    FROM ssb_gto_content c
    JOIN (VALUES
      ('00000000-0000-4000-9000-000000000001'::uuid, 'gd-defence-modernisation'),
      ('00000000-0000-4000-9000-000000000002'::uuid, 'gd-tech-ai-education'),
      ('00000000-0000-4000-9000-000000000003'::uuid, 'gd-skill-education'),
      ('00000000-0000-4000-9000-000000000004'::uuid, 'gd-economy-digital-payments'),
      ('00000000-0000-4000-9000-000000000005'::uuid, 'gd-social-rural-healthcare'),
      ('00000000-0000-4000-9000-000000000006'::uuid, 'gd-env-urban-water'),
      ('00000000-0000-4000-9000-000000000007'::uuid, 'gd-ir-regional-cooperation'),
      ('00000000-0000-4000-9000-000000000008'::uuid, 'gd-lead-teamwork-pressure'),
      ('00000000-0000-4000-9000-000000000009'::uuid, 'gd-ca-renewable-transition'),
      ('00000000-0000-4000-9000-000000000011'::uuid, 'gpe-kaveri-camp-junction'),
      ('00000000-0000-4000-9000-000000000012'::uuid, 'gpe-ridge-village-fest'),
      ('00000000-0000-4000-9000-000000000021'::uuid, 'pgt-stream-crossing-concept'),
      ('00000000-0000-4000-9000-000000000022'::uuid, 'pgt-courtyard-supply-line'),
      ('00000000-0000-4000-9000-000000000031'::uuid, 'hgt-small-team-bridge'),
      ('00000000-0000-4000-9000-000000000041'::uuid, 'io-balance-beam'),
      ('00000000-0000-4000-9000-000000000042'::uuid, 'io-zigzag-walk'),
      ('00000000-0000-4000-9000-000000000043'::uuid, 'io-low-wall-vault'),
      ('00000000-0000-4000-9000-000000000044'::uuid, 'io-rope-climb-basic'),
      ('00000000-0000-4000-9000-000000000045'::uuid, 'io-broad-jump-drill'),
      ('00000000-0000-4000-9000-000000000046'::uuid, 'io-shuttle-agility'),
      ('00000000-0000-4000-9000-000000000051'::uuid, 'ct-medical-kit-relay'),
      ('00000000-0000-4000-9000-000000000052'::uuid, 'ct-damaged-marker-plan'),
      ('00000000-0000-4000-9000-000000000061'::uuid, 'gor-team-pacing-plan'),
      ('00000000-0000-4000-9000-000000000071'::uuid, 'lec-defence-indigenisation'),
      ('00000000-0000-4000-9000-000000000072'::uuid, 'lec-tech-cyber-hygiene'),
      ('00000000-0000-4000-9000-000000000073'::uuid, 'lec-edu-lifelong-learning'),
      ('00000000-0000-4000-9000-000000000074'::uuid, 'lec-econ-msme-growth'),
      ('00000000-0000-4000-9000-000000000075'::uuid, 'lec-society-civic-sense'),
      ('00000000-0000-4000-9000-000000000076'::uuid, 'lec-env-waste-management'),
      ('00000000-0000-4000-9000-000000000077'::uuid, 'lec-ir-maritime-security'),
      ('00000000-0000-4000-9000-000000000078'::uuid, 'lec-lead-ethical-choices'),
      ('00000000-0000-4000-9000-000000000079'::uuid, 'lec-ga-disaster-preparedness'),
      ('00000000-0000-4000-9000-000000000081'::uuid, 'fgt-final-relay-coordination')
    ) AS v(expected_id, slug)
      ON c.slug = v.slug
   WHERE c.id <> v.expected_id
   LIMIT 1;

  IF FOUND THEN
    RAISE EXCEPTION
      'Migration 006 aborted: ssb_gto_content slug "%" exists with conflicting id % (expected %). Existing data was not modified.',
      v_conflict.slug, v_conflict.actual_id, v_conflict.expected_id;
  END IF;
END $$;

-- =============================================================================
-- Idempotent Seed Data: ORIGINAL PRACTICE Content Only
-- =============================================================================
INSERT INTO ssb_gto_content (
  id, module_slug, slug, title, category, difficulty, summary, details_json,
  requires_verification, is_original_practice, provenance, display_order, is_published
) VALUES
  -- Group Discussion (9 categories)
  ('00000000-0000-4000-9000-000000000001', 'gd', 'gd-defence-modernisation', 'Balancing Defence Modernisation and Indigenisation', 'Defence & National Security', 'intermediate', 'Discuss practical trade-offs between rapid capability acquisition and domestic manufacturing.', '{"leads":["Domestic R&D builds long-term resilience","Selective urgent imports bridge immediate gaps","Public-private partnerships accelerate testing"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 1, true),
  ('00000000-0000-4000-9000-000000000002', 'gd', 'gd-tech-ai-education', 'Responsible Use of Digital Tools in Classrooms', 'Technology', 'basic', 'Examine how technology assists learning versus risks of passive reliance.', '{"leads":["Guided tools improve practice","Core fundamentals still require human guidance","Digital literacy protects students online"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 2, true),
  ('00000000-0000-4000-9000-000000000003', 'gd', 'gd-skill-education', 'Vocational Skills vs Traditional Degrees', 'Education', 'basic', 'Explore ways higher education and hands-on skills can complement each other.', '{"leads":["Practical training improves employability","Foundational theory supports long-term growth","Apprenticeships link campuses with industry"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 3, true),
  ('00000000-0000-4000-9000-000000000004', 'gd', 'gd-economy-digital-payments', 'Growth of Cashless Transactions in Smaller Towns', 'Economy', 'basic', 'Discuss adoption drivers, infrastructure gaps, and user awareness needs.', '{"leads":["Ease of small-value payments","Need for reliable connectivity","Cyber-fraud awareness for first-time users"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 4, true),
  ('00000000-0000-4000-9000-000000000005', 'gd', 'gd-social-rural-healthcare', 'Strengthening Primary Healthcare Access', 'Social Development', 'intermediate', 'Focus on preventive health, staffing, and community participation.', '{"leads":["Early screening reduces severe illness","Tele-consultation supports remote clinics","Clean water and sanitation reinforce health"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 5, true),
  ('00000000-0000-4000-9000-000000000006', 'gd', 'gd-env-urban-water', 'Urban Water Conservation & Drainage', 'Environment', 'basic', 'Discuss citizen habits, rainwater harvesting, and civic upkeep.', '{"leads":["Protecting local water bodies","Household greywater reuse","Routine pre-monsoon drain clearing"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 6, true),
  ('00000000-0000-4000-9000-000000000007', 'gd', 'gd-ir-regional-cooperation', 'Value of Regional Humanitarian & Disaster Cooperation', 'International Relations', 'intermediate', 'Examine shared logistics, early warning systems, and trust-building.', '{"leads":["Shared weather alerts save lives","Joint drills improve response speed","Neutral relief efforts build goodwill"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 7, true),
  ('00000000-0000-4000-9000-000000000008', 'gd', 'gd-lead-teamwork-pressure', 'Leadership Under Tight Deadlines: Directive vs Collaborative', 'Leadership & Teamwork', 'basic', 'Discuss when calm delegation works best versus consensus building.', '{"leads":["Context determines leadership style","Clear communication prevents duplication","Ownership keeps morale steady"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 8, true),
  ('00000000-0000-4000-9000-000000000009', 'gd', 'gd-ca-renewable-transition', 'Practical Pace for Clean Energy Transition', 'Current Affairs (Verify Facts)', 'advanced', 'Discuss balancing grid reliability, affordability, and clean energy adoption. Verify latest official statistics before citing numbers.', '{"leads":["Grid storage and transmission matter","Community solar reduces local load","Verify current official targets before citing figures"]}'::jsonb, true, true, 'ORIGINAL PRACTICE', 9, true),

  -- GPE (Fictional original scenarios)
  ('00000000-0000-4000-9000-000000000011', 'gpe', 'gpe-kaveri-camp-junction', 'Fictional Scenario: Camp Junction Evening Tasks', 'Multi-Problem Planning', 'intermediate', 'Your group of 6 volunteers is at fictional Hillview Camp Junction at 4:00 PM with 90 minutes before dusk.', '{"location":"Fictional Hillview Camp Junction","people":"6 fit volunteers (you included)","resources":["1 utility jeep (4 seats)","2 bicycles","1 basic first-aid kit","2 flashlights","charged mobile phones"],"timeAvailable":"90 minutes before dusk (5:30 PM)","objective":"Address urgent safety issue first, complete secondary errands, and regroup safely by 5:30 PM.","problems":["A hiker sprained an ankle near North Trail (3 km unpaved path).","Local clinic 5 km East needs sealed medicine parcel before 5:00 PM.","A broken culvert signboard sits at West Crossing (2 km away) risking evening cyclists.","Group must return all borrowed lanterns to Camp Office by 5:30 PM."],"safetyConsiderations":["Do not send a lone injured person unattended","Obey daylight and speed limits on unpaved paths","Keep at least two phones with battery reserve"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 1, true),
  ('00000000-0000-4000-9000-000000000012', 'gpe', 'gpe-ridge-village-fest', 'Fictional Scenario: Meadow Ridge Community Fair', 'Community Logistics', 'basic', 'Five student volunteers are coordinating a small fictional town fair when three simultaneous issues appear.', '{"location":"Fictional Meadow Ridge Grounds","people":"5 student volunteers","resources":["1 scooter","2 walkie-talkies","1 megaphone","1 water dispenser"],"timeAvailable":"60 minutes before chief guest arrives","objective":"Ensure crowd safety, drinking water continuity, and smooth arrival.","problems":["A child is separated from parents near Gate B.","Water drum near Stage C is nearly empty.","An electrical cord across Walkway A is creating a tripping hazard."],"safetyConsiderations":["Prioritise child safety and electrical hazard immediately","Avoid creating panic over the megaphone"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 2, true),

  -- PGT (Conceptual)
  ('00000000-0000-4000-9000-000000000021', 'pgt', 'pgt-stream-crossing-concept', 'Conceptual Exercise: Multi-Stage Zone Crossing', 'Coordination & Rules', 'intermediate', 'Plan how a team of 8 coordinates helping materials across a sequence of colour-coded boundary zones conceptually.', '{"rules":["Respect out-of-bounds ground zones","Move helping materials and team together","Do not leave teammates or load stranded","Keep ideas simple and safe"],"materials":["1 flat plank","1 wooden pole","1 short rope"],"focus":["Cooperation","Communication","Initiative","Planning","Responsibility"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 1, true),
  ('00000000-0000-4000-9000-000000000022', 'pgt', 'pgt-courtyard-supply-line', 'Conceptual Exercise: Courtyard Supply Line', 'Resource Planning', 'basic', 'Coordinate role rotation so two members check stability, two pass equipment, and two communicate sequence clearly.', '{"rules":["Check support before shifting load","Listen before proposing a competing plan","Adapt calmly if a rule blocks the first idea"],"materials":["2 short boards","1 strap"],"focus":["Adaptability","Group Coordination","Communication"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 2, true),

  -- HGT
  ('00000000-0000-4000-9000-000000000031', 'hgt', 'hgt-small-team-bridge', 'Half Group Coordination: Four-Member Plan', 'Small-Group Teamwork', 'intermediate', 'With half the group size, every member carries greater responsibility for idea generation, stability checks, and clear communication.', '{"comparison":"Unlike PGT (larger group with multiple simultaneous voices), HGT exposes quieter members and requires balanced initiative without dominating.","focus":["Active participation","Constructive listening","Shared responsibility"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 1, true),

  -- Individual Obstacles (Safe educational catalogue)
  ('00000000-0000-4000-9000-000000000041', 'individual-obstacles', 'io-balance-beam', 'Balance Walk (Conceptual Awareness)', 'Balance & Focus', 'basic', 'Controlled steady walk across a low flat beam focusing on posture and calm gaze.', '{"safety":"Practice only on approved, dry, low-height equipment with proper footwear and supervision."}'::jsonb, false, true, 'ORIGINAL PRACTICE', 1, true),
  ('00000000-0000-4000-9000-000000000042', 'individual-obstacles', 'io-zigzag-walk', 'Zig-Zag Balance Pattern', 'Balance & Coordination', 'basic', 'Changing direction smoothly while maintaining steady breath and balance.', '{"safety":"Warm up ankles and knees first; avoid slippery surfaces."}'::jsonb, false, true, 'ORIGINAL PRACTICE', 2, true),
  ('00000000-0000-4000-9000-000000000043', 'individual-obstacles', 'io-low-wall-vault', 'Wall Crossing Technique (Progressive)', 'Upper Body & Technique', 'intermediate', 'General awareness of progressive upper-body strength and controlled landing mechanics.', '{"safety":"Use regulated height and padded landing surfaces only under qualified supervision."}'::jsonb, false, true, 'ORIGINAL PRACTICE', 3, true),
  ('00000000-0000-4000-9000-000000000044', 'individual-obstacles', 'io-rope-climb-basic', 'Vertical Grip & Climb Prep', 'Grip & Endurance', 'advanced', 'Progressive grip strength, core stability, and safe descent principles.', '{"safety":"Never slide down rapidly; use crash mats and supervision."}'::jsonb, false, true, 'ORIGINAL PRACTICE', 4, true),
  ('00000000-0000-4000-9000-000000000045', 'individual-obstacles', 'io-broad-jump-drill', 'Controlled Broad Jump Awareness', 'Lower Body Power', 'intermediate', 'Focus on safe knee-bent landing and balanced posture rather than reckless distance.', '{"safety":"Warm up calves, hamstrings, and hips before jumping on soft, level ground."}'::jsonb, false, true, 'ORIGINAL PRACTICE', 5, true),
  ('00000000-0000-4000-9000-000000000046', 'individual-obstacles', 'io-shuttle-agility', 'Pacing & Agility Awareness', 'Stamina & Pacing', 'basic', 'Maintaining smooth breathing and turning mechanics over short intervals.', '{"safety":"Hydrate adequately and follow progressive conditioning plans."}'::jsonb, false, true, 'ORIGINAL PRACTICE', 6, true),

  -- Command Task
  ('00000000-0000-4000-9000-000000000051', 'command-task', 'ct-medical-kit-relay', 'Command Scenario: Relief Kit Transfer', 'Delegation & Briefing', 'intermediate', 'As task leader, select 2 helpers from your group and plan how to move a fragile supply box across a restricted courtyard layout.', '{"helpers":["2 peer helpers selected by you"],"constraints":["Box must stay upright","No running inside restricted zone","One approach path becomes unavailable midway"],"checklist":["State objective clearly","Assign specific roles","Check understanding before starting","Adapt calmly to changes","Verify safety"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 1, true),
  ('00000000-0000-4000-9000-000000000052', 'command-task', 'ct-damaged-marker-plan', 'Command Scenario: Alternate Route Adjustment', 'Adaptability', 'advanced', 'Mid-task, a primary boundary becomes blocked. Re-brief helpers concisely without losing composure or blaming anyone.', '{"helpers":["2 peer helpers"],"constraints":["Limited verbal briefing time","Maintain calm tone","Keep team aligned on safety"],"checklist":["Acknowledge constraint","Choose simplest alternate","Re-confirm roles","Complete safely"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 2, true),

  -- Snake Race / GOR
  ('00000000-0000-4000-9000-000000000061', 'snake-race', 'gor-team-pacing-plan', 'Conceptual Plan: Team Rhythm & Safe Pacing', 'Group Obstacle Race', 'intermediate', 'Plan communication cues, teammate encouragement, and safe sequencing for a group carrying a shared object conceptually.', '{"principles":["Keep everyone together rather than leaving slower members behind","Use crisp, encouraging verbal cues","Never rush landings or misuse equipment","Follow facilitator safety rules strictly"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 1, true),

  -- Lecturette (9 categories)
  ('00000000-0000-4000-9000-000000000071', 'lecturette', 'lec-defence-indigenisation', 'Role of Indigenisation in National Security', 'Defence', 'intermediate', 'Cover strategic autonomy, supply-chain resilience, and R&D collaboration. Verify latest official figures before speaking.', '{"suggestedStructure":["Definition & relevance","Key benefits & challenges","Balanced conclusion"]}'::jsonb, true, true, 'ORIGINAL PRACTICE', 1, true),
  ('00000000-0000-4000-9000-000000000072', 'lecturette', 'lec-tech-cyber-hygiene', 'Everyday Cyber Hygiene for Citizens', 'Science & Technology', 'basic', 'Practical habits for passwords, phishing awareness, and safe device use.', '{"suggestedStructure":["Why it matters","3 practical habits","Summary"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 2, true),
  ('00000000-0000-4000-9000-000000000073', 'lecturette', 'lec-edu-lifelong-learning', 'Importance of Lifelong Learning', 'Education', 'basic', 'How curiosity and continuous upskilling help across any career.', '{"suggestedStructure":["Changing world","Examples of continuous learning","Takeaway"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 3, true),
  ('00000000-0000-4000-9000-000000000074', 'lecturette', 'lec-econ-msme-growth', 'Small Businesses and Local Employment', 'Economy', 'intermediate', 'Discuss credit access, digital adoption, and quality standards. Verify latest official stats before citing numbers.', '{"suggestedStructure":["Role of MSMEs","Practical challenges","Support pathways"]}'::jsonb, true, true, 'ORIGINAL PRACTICE', 4, true),
  ('00000000-0000-4000-9000-000000000075', 'lecturette', 'lec-society-civic-sense', 'Everyday Civic Responsibility', 'Society', 'basic', 'Queue discipline, cleanliness, traffic patience, and neighbourhood respect.', '{"suggestedStructure":["Meaning","Small daily actions","Community impact"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 5, true),
  ('00000000-0000-4000-9000-000000000076', 'lecturette', 'lec-env-waste-management', 'Source Segregation & Waste Reduction', 'Environment', 'basic', 'Why reducing and sorting waste at home eases municipal pressure.', '{"suggestedStructure":["Problem overview","Home-level habits","Long-term benefit"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 6, true),
  ('00000000-0000-4000-9000-000000000077', 'lecturette', 'lec-ir-maritime-security', 'Maritime Connectivity and Cooperation', 'International Relations', 'advanced', 'Discuss sea-lane stability, humanitarian aid, and regional dialogue.', '{"suggestedStructure":["Geography & trade","Shared challenges","Cooperative outlook"]}'::jsonb, true, true, 'ORIGINAL PRACTICE', 7, true),
  ('00000000-0000-4000-9000-000000000078', 'lecturette', 'lec-lead-ethical-choices', 'Integrity When No One Is Watching', 'Leadership', 'basic', 'Small everyday choices that build long-term trust in any team.', '{"suggestedStructure":["Definition","Everyday scenario","Reflection"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 8, true),
  ('00000000-0000-4000-9000-000000000079', 'lecturette', 'lec-ga-disaster-preparedness', 'Community Disaster Preparedness', 'General Awareness', 'basic', 'Emergency contacts, basic first aid, and calm local coordination.', '{"suggestedStructure":["Preparedness vs panic","3 simple steps","Conclusion"]}'::jsonb, false, true, 'ORIGINAL PRACTICE', 9, true),

  -- FGT
  ('00000000-0000-4000-9000-000000000081', 'fgt', 'fgt-final-relay-coordination', 'Final Group Task: Integrated Teamwork Plan', 'Full-Group Synthesis', 'advanced', 'Synthesise communication, time management, and cooperative planning across the full group.', '{"comparison":{"pgt":"Full group progressive rules; foundational teamwork observed.","hgt":"Smaller half-group; individual clarity and initiative more visible.","fgt":"Full group again; confirms consistency, adaptability, and time discipline."}}'::jsonb, false, true, 'ORIGINAL PRACTICE', 1, true)
ON CONFLICT (id) DO NOTHING;
