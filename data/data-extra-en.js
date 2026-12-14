/* Extra English content: the tech stack, real code the examiners may ask about, and how to deliver.
   Code lines are copied from the repo (some long lines shortened with "…"). Each step highlights line
   indexes (0-based) in the excerpt and says what they do. data-extra-ar.js mirrors this index for index. */
window.EXTRA_EN = {
  ui: {
    trim: "The table adds up to about 16 minutes. Each speaker trims a little to land at 15 (see SCRIPT.md, marked ✂).",
    map: "Map", mapHint: "Click any part to fly there. Esc comes back here.",
    stack: "Tech stack", code: "Code they may ask", howto: "How to present",
    clock: "Talk clock", startsAt: "starts at", afterVideo: "Clock starts after the opening video",
    what: "What it does", why: "Why this", rejected: "What we didn't pick", ask: "They may ask", answer: "Say", whoAnswers: "Who answers",
    file: "File", line: "line", excerpt: "Excerpt from the repo",
    keys: "Space next · ← back · Esc map · N notes · L language",
    notesOn: "Notes", part: "Part"
  },
  howto: [
    ["Before you speak", ["Know your first sentence by heart. Everything else you can say in your own words.", "Stand where you can see the examiners and the screen at the same time.", "Have the clicker or the laptop within reach if you change your own slides."]],
    ["While you speak", ["Point at the exact thing the orange box marks on each slide. Examiners follow your hand.", "One idea per sentence. Stop after it. Silence feels longer to you than to them.", "Say the state of every feature: built, simulated, locked as Soon, or planned. Never round up."]],
    ["Handing over", ["Use the handover line from the script, say the next person's name, and step aside.", "Don't apologise for time. If you're over, drop the last example, not the point."]],
    ["When a question comes", ["Repeat the question in one short line. It buys you three seconds.", "Answer in one or two sentences. Then stop.", "If it's someone else's area, say: \"Maryam built that part, she'll answer\". That's a strong answer, not a weak one.", "If you don't know, say so, and say where the answer lives: an ADR, the trace table, the closure report."]],
    ["During the live demo", ["Run node scripts/demo-up.mjs --no-build before the talk, never npm run dev.", "Counters on Today change with the date. Point and describe; don't recite numbers.", "If a page stalls, say \"while that loads\" and explain what it will show. Then refresh once."]]
  ],
  stack: [
    { name: "Next.js 16 · React 19 · TypeScript", layer: "The application", who: "Sara, Maryam",
      what: "One codebase for the screens and the server code behind them. Pages are React components; the server parts run as server actions.",
      why: "Staff, the company link and the worker's phone page are all web pages. One framework covers all three, and TypeScript catches mistakes before the demo does.",
      rejected: "A separate backend API plus a single-page app. Twice the code for a team of six.",
      q: "Why Next.js?", a: "One codebase for the server and the screens, and it runs inside City Exchange's network without any cloud service." },
    { name: "PostgreSQL 18", layer: "The hub's own database", who: "Maryam, Alya",
      what: "Holds everything the hub owns: cases, documents, handover tasks, cards, the audit log, accounts and the mirrored copy of SYMEX data.",
      why: "Free, reliable, and good at transactions and locks, which the shared desk depends on (ADR 0004).",
      rejected: "Writing our work into SYMEX's SQL Server. That would break the rule that we never write to SYMEX.",
      q: "Why two databases?", a: "PostgreSQL is ours. SQL Server stands in for SYMEX. Keeping them apart keeps the read-only boundary real." },
    { name: "SQL Server 2025 (Developer edition)", layer: "The SYMEX stand-in", who: "Maryam",
      what: "A copy of the shape of SYMEX's data, filled with synthetic companies. It exposes four read-only views: v_company, v_company_owner, v_employee, v_salary_funding.",
      why: "SYMEX runs on SQL Server, so the connector is tested against the same engine it will meet in production.",
      rejected: "Mocking SYMEX in code. It would hide the hard parts: row versions, locks, data types.",
      q: "Is this the real SYMEX?", a: "No. It's a stand-in with synthetic data. Connecting to the real SYMEX is planned and needs IT to create the views." },
    { name: "Prisma 7 + raw pg / mssql", layer: "Talking to the databases", who: "Maryam",
      what: "Prisma defines the PostgreSQL schema and migrations. The shared desk and the connector write plain SQL through pg and mssql, with typed parameters.",
      why: "Plain SQL lets us lock a row with SELECT … FOR UPDATE and page by row version exactly as designed.",
      rejected: "Kysely for SQL Server. It sends every string as NVARCHAR, which stopped SQL Server using an index in our test (ADR 0003).",
      q: "Why not use the ORM everywhere?", a: "For the two places that need exact locking and paging, plain SQL is clearer and safer." },
    { name: "Better Auth + TOTP", layer: "Sign-in and roles", who: "Hessa, Maitha, Meera",
      what: "Username and password accounts created by the admin, an authenticator-app code as the second factor, 8-hour sessions, five sign-in tries a minute. Real accounts must set up the code; the synthetic demo accounts skip it.",
      why: "Self-hosted, so passwords never leave City Exchange's network (ADR 0005). Public sign-up is turned off.",
      rejected: "A cloud identity service. Data residency rules (CBUAE Rulebook 14.5) push us to self-host.",
      q: "How many roles are there?", a: "Five staff roles: teller, client manager, compliance officer, branch manager, admin. Companies get a separate link, not an account." },
    { name: "Tailwind CSS 4 + BoardUI (React Aria)", layer: "The look", who: "Sara, Maryam",
      what: "Ready-made accessible components, styled with design tokens. Fonts are Switzer and Maple Mono.",
      why: "React Aria gives keyboard and screen-reader support for free. The axe checks in our tests confirm it.",
      rejected: "Hand-built components. Slower, and accessibility is easy to get wrong.",
      q: "Is it accessible?", a: "We run automated axe accessibility checks in Playwright. A study with real staff is still to do." },
    { name: "tesseract.js · jsQR · pdf.js · pdf-lib", layer: "Reading and making documents", who: "Sara",
      what: "OCR and QR reading in the browser to pre-fill licence and Emirates ID fields; pdf-lib builds the signed booklet and agreement PDFs.",
      why: "Everything runs on the staff computer. No document goes to a cloud service.",
      rejected: "Cloud OCR now. Azure OCR in UAE North is planned for Arabic text.",
      q: "Does the system verify the Emirates ID?", a: "No. It reads and pre-fills. Staff confirm. Verification through ICP or UAE PASS is planned." },
    { name: "croner", layer: "The connector's clock", who: "Maryam",
      what: "Runs the connector sync every 5 minutes, and never starts a second run while one is still going.",
      why: "A scheduled one-way pull is a real sync, not a one-off import that goes stale.",
      rejected: "Change Data Capture. It needs SQL Server Agent and sysadmin rights from Cinque.",
      q: "How fresh is the data?", a: "At most five minutes behind the stand-in, and the connector page shows when the last run finished." },
    { name: "Docker Compose · Electron", layer: "Running it", who: "Alya",
      what: "Docker Compose starts both databases. The Mac and Windows installers start the whole system with a role picker. Docker Desktop is required.",
      why: "Anyone on the team, or an examiner, can run the full system on one laptop.",
      rejected: "Paid cloud hosting. Not allowed for the data, and not needed for the capstone.",
      q: "Where would it run for real?", a: "Inside City Exchange: Windows Server behind IIS with their certificate. That deployment is planned." },
    { name: "Node test runner · Playwright · axe · TLA+", layer: "Proving it works", who: "Alya",
      what: "Unit and integration tests on the domain rules, Playwright browser tests of whole journeys, axe accessibility checks, and TLA+ models of the case, cards and approval rules.",
      why: "Each layer catches a different kind of mistake. TLA+ checks every possible order of steps, not just the ones we thought of.",
      rejected: "Only manual testing. It doesn't scale and leaves no evidence.",
      q: "What did TLA+ prove?", a: "In every reachable state of the model, a case is only approved after it's signed and its documents are uploaded and sighted." }
  ],
  code: [
    { id: "lock", title: "Two staff click at once", who: "Maryam", file: "src/modules/desk/store.ts", start: 53,
      lines: [
        "export async function applyDesk(pool, deskId, synced, actorId, action, now) {",
        "  const client = await pool.connect();",
        "  await client.query(\"BEGIN\");",
        "  const current = (await read(client, deskId, true))!;   // SELECT … FOR UPDATE",
        "  const before = hubState(current.desk, synced, now, actorId, directory);",
        "  const next = hubReducer(before, action, now);",
        "  if (!next.notice || next.notice.kind === \"error\") { await client.query(\"ROLLBACK\"); … }",
        "  const version = current.version + 1;",
        "  await client.query(`UPDATE \"DeskState\" SET \"version\" = $2, \"data\" = $3 …`);",
        "  await client.query(`INSERT INTO \"DeskEvent\" (…) VALUES (…)`);",
        "  await client.query(\"COMMIT\");"
      ],
      steps: [
        [[0], "Every change from every screen goes through this one function. There is no other way to change a desk."],
        [[1, 2], "It opens a database transaction: either all of the change is saved, or none of it."],
        [[3], "FOR UPDATE locks this branch's desk row. If a second person clicks at the same moment, their request waits here until the first one finishes."],
        [[4, 5], "The same pure rules the screen uses decide whether the action is allowed, against the latest desk, not a stale copy."],
        [[6], "If the rules say no, nothing is saved and the person sees the reason."],
        [[7, 8, 9, 10], "Otherwise the version goes up by one, the new desk is saved, and the action is appended to the audit log, all in one commit."]
      ],
      q: "What happens if two people change the same case at the same time?",
      a: "The row lock makes them go one after the other. The second one is checked against the first one's result, so nothing is lost or applied twice." },
    { id: "sync", title: "The read-only connector", who: "Maryam", file: "src/modules/source/sync.ts", start: 102,
      lines: [
        "for (;;) {",
        "  const from = cursor?.nextVersionHex ?? ZERO;",
        "  const page = await standin.request().input(\"after\", Buffer.from(from, \"hex\"))",
        "    .query(`SELECT TOP (@n) * FROM connector.${spec.view}",
        "            WHERE change_version > @after AND change_version < MIN_ACTIVE_ROWVERSION()",
        "            ORDER BY change_version`);",
        "  if (page.length === 0) return report;",
        "  await client.query(\"BEGIN\");",
        "  await applyPage(client, sourceId, spec, page, now);",
        "  UPDATE \"SyncCursor\" SET \"nextVersionHex\" = $3 … WHERE … \"lockVersion\" = $5",
        "  await client.query(\"COMMIT\");",
        "}"
      ],
      steps: [
        [[1], "The checkpoint: the highest row version we've already copied. This is the high-water mark."],
        [[2, 3, 4, 5], "Only SELECT, only from a view, only rows changed since the checkpoint. The connector's login can't write to SQL Server at all."],
        [[4], "MIN_ACTIVE_ROWVERSION stops us reading past a transaction that's still running in SYMEX, so we never skip a row."],
        [[6], "Nothing new means we're up to date."],
        [[7, 8, 9, 10], "The page and the new checkpoint are saved together. If the run crashes halfway, it simply starts again from the old checkpoint."],
        [[9], "The lockVersion check means two sync runs can't both move the checkpoint."]
      ],
      q: "How do you know the hub never writes to SYMEX?",
      a: "The connector only runs SELECT on four views, with a read-only login. The only way data goes into SYMEX is the bulk upload file staff upload themselves." },
    { id: "guard", title: "Nobody approves their own work", who: "Hessa", file: "src/modules/cases/case.ts", start: 335,
      lines: [
        "case \"approve\": {",
        "  if (phase !== \"review\") return \"The case is not in compliance review.\";",
        "  if (preparers(c).has(actor)) return \"You prepared this case, so you cannot approve it.\";",
        "  const missing = evidenceBlockers(c);",
        "  return missing.length ? `Missing evidence: ${…}.` : null;",
        "}"
      ],
      steps: [
        [[0], "Before any action, guard() returns either null (allowed) or the reason it isn't. Roles are checked first: only a compliance officer can approve."],
        [[1], "You can only approve a case that's in compliance review."],
        [[2], "preparers() collects everyone who opened the case, accepted a document or sighted an original. None of them may approve it. This is separation of duties."],
        [[3, 4], "And the case must have all its evidence. The message names exactly what's missing."]
      ],
      q: "Can a teller approve a case?",
      a: "No. Only a compliance officer can approve, and only if they didn't prepare the case. The server checks this on every action, not just the screen." },
    { id: "mrz", title: "Reading the Emirates ID safely", who: "Sara", file: "src/modules/cases/extract/mrz.ts", start: 8,
      lines: [
        "const WEIGHTS = [7, 3, 1];",
        "const value = (ch) => (ch === \"<\" ? 0 : /\\d/.test(ch) ? Number(ch) : ch.charCodeAt(0) - 55);",
        "",
        "export function checkDigit(field: string): number {",
        "  let sum = 0;",
        "  for (let i = 0; i < field.length; i++) sum += value(field[i]) * WEIGHTS[i % 3];",
        "  return sum % 10;",
        "}"
      ],
      steps: [
        [[0], "The back of an ID card has a machine-readable zone. Each field ends with a check digit, computed with the weights 7, 3, 1 (the ICAO 9303 standard)."],
        [[1], "Digits count as themselves, letters as 10 to 35, and the filler < as zero."],
        [[3, 4, 5, 6], "Multiply each character by 7, 3, 1, 7, 3, 1… add them up, keep the last digit."],
        [[3], "If OCR misreads one character, the check digit won't match, and the field is refused. A misread can never become a pre-filled value."]
      ],
      q: "What if OCR reads the ID wrong?",
      a: "The check digits won't add up, so nothing is pre-filled. And even when they do, staff confirm every field." },
    { id: "grant", title: "Company links store only a hash", who: "Maitha", file: "src/modules/desk/grants.ts", start: 6,
      lines: [
        "export const grantHash = (token) => createHash(\"sha256\").update(token).digest(\"hex\");",
        "",
        "for (const g of grants) await db.query(",
        "  `INSERT INTO \"PublicDeskGrant\" (\"tokenHash\", \"kind\", \"deskId\") VALUES ($1, $2, $3) …`,",
        "  [grantHash(g.token), g.kind, deskId]);",
        "",
        "if (!/^[a-zA-Z0-9_-]{10,80}$/.test(token)) return null;"
      ],
      steps: [
        [[0], "The link a company receives holds a random 32-byte secret. The database keeps only its SHA-256 hash."],
        [[2, 3, 4], "So even someone who reads the database can't rebuild a working link."],
        [[6], "Anything that isn't shaped like a token is refused before it reaches the database."]
      ],
      q: "What if someone guesses a company link?",
      a: "The secret is 32 random bytes, so it can't be guessed. The 6-character code on top locks after five wrong tries in 15 minutes." },
    { id: "auth", title: "Sign-in rules", who: "Hessa", file: "src/lib/auth/config.ts", start: 8,
      lines: [
        "plugins: [username(), twoFactor({ twoFactorTable: \"TwoFactor\", issuer: \"Smart Exchange Hub\" })],",
        "emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 12 },",
        "session: { …, expiresIn: 8 * 60 * 60, cookieCache: { enabled: false } },",
        "if (!user || user.banned || !isBranchCode(user.branchCode) || !isStaffRole(user.role)) return false;",
        "rateLimit: { …, \"/sign-in/username\": { window: 60, max: 5 } },"
      ],
      steps: [
        [[0], "Username and password, plus an authenticator-app code as the second factor."],
        [[1], "Nobody can sign themselves up. The admin creates every account. Passwords are at least 12 characters."],
        [[2], "A session lasts one shift, 8 hours. No cookie cache, so a disabled account stops working straight away."],
        [[3], "Every new session is checked against the database: a disabled account, an unknown branch or role means no session."],
        [[4], "Five sign-in attempts a minute, so passwords can't be guessed quickly."]
      ],
      q: "What stops a disabled employee from signing in?",
      a: "Each new session checks the database first, and we don't cache sessions in the cookie, so disabling the account takes effect immediately." },
    { id: "hydrate", title: "The hydration bug we fixed", who: "Sara", file: "src/components/foundations/hydration/use-hydrated.ts", start: 1,
      lines: [
        "import { useSyncExternalStore } from \"react\";",
        "",
        "export function useHydrated() {",
        "  return useSyncExternalStore(() => () => {}, () => true, () => false);",
        "}"
      ],
      steps: [
        [[2, 3], "The server draws the page first, then the browser takes over. If they draw different things, for example something that depends on today's time, React shows an error."],
        [[3], "This hook answers false on the server and true in the browser. Components wait for true before showing browser-only things, so both drawings match."]
      ],
      q: "Tell us about a bug you fixed.",
      a: "A hydration mismatch: the server and the browser drew different HTML. useHydrated() makes browser-only parts wait until the page has loaded." },
    { id: "tla", title: "The TLA+ model of a case", who: "Alya", file: "docs/statecharts/models/CaseLifecycle.tla", start: 31,
      lines: [
        "ApproveCase == /\\ phase = \"review\" /\\ uploaded /\\ sighted /\\ signed",
        "               /\\ phase' = \"approved\" /\\ approved' = TRUE",
        "",
        "MandatoryDocumentsReady == approved => (uploaded /\\ sighted)",
        "SignedBeforeApproval == approved => signed",
        "CountersignAfterCompliance == phase = \"countersigned\" => approved"
      ],
      steps: [
        [[0, 1], "Each step of a case is written as a rule: when it may happen, and what changes."],
        [[3, 4, 5], "These are invariants: things that must be true in every state the case can ever reach."],
        [[3, 4, 5], "The TLC model checker tries every possible order of steps and confirms none of them breaks an invariant. Tests only try the orders we write down."]
      ],
      q: "Why did you use formal methods?",
      a: "To check every order of steps, not only the ones in our tests. The model shows a case can't be approved before it's signed and its documents are sighted." }
  ]
};
