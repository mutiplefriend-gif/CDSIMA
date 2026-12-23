# CDS Warrior Academy — Complete Website Sitemap

Every route below corresponds to a planned functional module (no empty placeholder pages permitted). Auth requirements are enforced at **both** route guard and backend API layers.

---

## 1. Public Routes

| # | Navigation Label | Route | Sub-routes / Tabs | Access |
|---|---|---|---|---|
| 1 | Home | `/` | Mission, Journey Overview, Official CDS Summary, Auth CTA | Public |
| 2 | Login | `/auth/login` | Email/password login | Public |
| 3 | Register | `/auth/register` | Account creation, validation | Public |

## 2. Main Application Routes (29 Core Navigation Items)

| # | Nav Item | Route | Submenus / Sub-routes | Access |
|---|---|---|---|---|
| 1 | Home | `/` | Public overview | Public |
| 2 | Dashboard | `/dashboard` | Welcome, Progress, Today's Plan, Countdown, Daily Quiz, Weak Subjects, SSB Progress | Authenticated |
| 3 | CDS Examination | `/cds` | `/cds/fundamentals`, `/cds/academies`, `/cds/eligibility` (calculator), `/cds/application-process`, `/cds/exam-pattern`, `/cds/checklist` | Authenticated (read preview optional) |
| 4 | Mathematics | `/mathematics` | `/mathematics/arithmetic`, `/mathematics/algebra`, `/mathematics/trigonometry`, `/mathematics/geometry`, `/mathematics/mensuration`, `/mathematics/statistics`, `/mathematics/:chapterSlug`, `/mathematics/formulas` | Authenticated |
| 5 | English | `/english` | `/english/grammar`, `/english/vocabulary`, `/english/cds-practice`, `/english/reading-comprehension`, `/english/error-notebook`, `/english/:chapterSlug` | Authenticated |
| 6 | General Knowledge | `/gk` | `/gk/history` (ancient/medieval/modern + timelines), `/gk/geography` (map-based), `/gk/polity`, `/gk/economy`, `/gk/physics`, `/gk/chemistry`, `/gk/biology`, `/gk/additional` | Authenticated |
| 7 | Current Affairs | `/current-affairs` | `/current-affairs/:section` (17 views: Dashboard, Daily, Weekly, Monthly, National, International, Defence, Science & Tech, Economy, Environment, Reports, Awards/Appts, Sports, Important Days, Monthly Revision Magazine, CA Quiz, Archive) | Live (Local State) |
| 8 | Defence Awareness | `/defence` | `/defence/:slug` (10 authored 20-part chapters + 2 linked Phase 9 GK), `/defence/ranks`, `/defence/institutions`, `/defence/exercises`, `/defence/glossary`, `/defence/current-affairs`, `/defence/quiz` | Live (Local State) |
| 9 | Previous Year Questions | `/pyq` | Year-wise, Subject-wise, Chapter-wise, Academy filter, Official vs Adapted filter, Reattempt | Authenticated |
| 10 | Practice Questions | `/practice` | Topic drills, Adaptive difficulty mode, Daily quiz, Weekly challenge, Mistake analysis | Authenticated |
| 11 | Mock Tests | `/mock-tests` | Catalog (Chapter/Subject/Sectional/Full/PYQ/Custom), `/mock-tests/:id/attempt`, `/mock-tests/:attemptId/result` | Authenticated |
| 12 | SSB Preparation | `/ssb` | Overview, 5-day process, Stage I/II, Roadmap, `/ssb/journal` | Authenticated |
| 13 | OIR Practice | `/ssb/oir` | Verbal, Non-verbal, Timed drills, Explanations | Authenticated |
| 14 | PPDT Practice | `/ssb/ppdt` | Observation, Character/Age/Mood, Timed story writing, Narration, GD guides | Authenticated |
| 15 | Psychology Tests | `/ssb/psychology` | `/ssb/psychology/tat`, `/ssb/psychology/wat`, `/ssb/psychology/srt`, `/ssb/psychology/self-description` | Authenticated |
| 16 | GTO Tasks | `/ssb/gto` | GD, GPE, PGT, HGT, IO, Command Task, Lecturette, Snake Race/GOR, FGT | Authenticated |
| 17 | Personal Interview | `/ssb/interview` | PIQ Builder, Question Bank (Family/Edu/Defence/CA/Situational/Motivation), Practice Mode | Authenticated |
| 18 | Conference Preparation | `/ssb/conference` | Purpose, Procedure, Conduct, Common Questions | Authenticated |
| 19 | Officer Like Qualities | `/ssb/olq` | All 15 OLQs, Exercises, Self-Assessment Tracker | Authenticated |
| 20 | Physical Fitness | `/fitness` | Beginner/Intermediate/Advanced plans, Weekly Schedule, Workout Log, Run Tracker, Recovery & Nutrition, Progress Charts | Authenticated |
| 21 | Medical Awareness | `/medical` | General, Vision, Hearing, Dental, Height/Weight, Posture, Common Concerns, Appeal Process, Official Standards | Authenticated |
| 22 | IMA Academy | `/ima` | History, Motto, Structure, Cadet Life, Training, POP, Antim Pag, Commissioning, Joining Checklist | Authenticated |
| 23 | Indian Army Knowledge | `/army` | Ranks, Insignia, Regiments, Arms & Services, Commands, History, Operations, Gallantry Awards, Career Progression | Authenticated |
| 24 | Study Planner | `/planner` | Daily/Weekly Timetable, Monthly Goals, Subject/Chapter Allocation, Session Tracker, Breaks, Calendar | Authenticated |
| 25 | Revision Centre | `/revision` | Digital Notes, Formula/Vocab/GK Notebooks, Flashcards, Spaced Repetition, Error Notebook, Bookmarks, Weak Topics | Authenticated |
| 26 | Performance Analytics | `/analytics` | Overall/Subject/Chapter completion, Hours, Scores, Accuracy, Speed, PYQ/Mock trends, SSB, Fitness, Export Reports | Authenticated |
| 27 | Resource Library | `/resources` | Filterable YouTube search links & verified official links by subject, chapter, type, difficulty, language | Authenticated |
| 28 | Notifications | `/notifications` | Exam alerts, Revision reminders, System updates, Read/unread state | Authenticated |
| 29 | Profile and Settings | `/profile` | Profile, Target academy/exam date, Preferences, Password change, Export data, Document checklist | Authenticated |

## 3. Additional Ecosystem Routes

| Route | Purpose | Access |
|---|---|---|
| `/search` | Global educational search across chapters, lessons, questions, CA, resources, defence dictionary | Authenticated |
| `/mentor` | AI Personal Mentor & Doubt-Solving Assistant (shows real status when unconfigured) | Authenticated |
| `/quality` | Testing & Quality Assurance Dashboard (tests, coverage, build, bugs, security status) | Admin / Editor |
| `/admin` | CMS Admin Overview | Admin / Editor |
| `/admin/curriculum` | Manage Subjects, Modules, Chapters, Topics, Lessons, Publish/Version | Admin / Editor |
| `/admin/questions` | Manage Questions, Options, PYQs, Explanations | Admin / Editor |
| `/admin/current-affairs` | Manage Current Affairs & Official Links | Admin / Editor |
| `/admin/resources` | Manage Resource Library entries | Admin / Editor |
| `/admin/users` | Manage Users & Roles | Admin only |
| `/admin/audit-logs` | Inspect Content Versions & Audit Logs | Admin only |
| `*` | Graceful 404 Not Found page with search & return links | Public |

## 4. Navigation Utilities

- **Persistent Breadcrumbs:** Derived dynamically from route hierarchy and loaded entity titles.
- **Navigation History:** Back/recent visited lessons stored per user session.
- **Global Search Shortcut:** `Ctrl+K` / `Cmd+K` opening search modal routing to `/search?q=...`.
- **Responsive Mobile Drawer:** Collapsible grouped navigation for tablet/Android/small screens.
