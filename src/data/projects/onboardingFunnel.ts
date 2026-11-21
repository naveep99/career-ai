import type { ProjectContent, RubricCriterion } from "@/domain/types";

/**
 * Simulated project: food delivery funnel analysis.
 * All data is fictional and internally consistent:
 *  - Period A = weeks 1–4, Period B = weeks 5–8 (the "last four weeks").
 *  - Each stage's rate is stage ÷ previous stage; breakdown tables sum to the funnel totals.
 *  - The real change is checkout → payment on Android after v5.2 (week 5). Menu → item added
 *    loses the most people but is stable (a deliberate trap). Paid traffic grew (a red herring).
 */

const r = (id: string, label: string, signals: string[]): RubricCriterion => ({ id, label, signals });

export const ONBOARDING_FUNNEL: ProjectContent = {
  id: "onboarding-funnel",
  title: "Analyse a food delivery ordering funnel",
  pathIds: ["product-analyst"],
  shortBrief: "Completed orders fell 13% in four weeks. Find where users drop off, why, and what to do about it.",
  scenario:
    "FoodDash, a fictional food delivery app, has seen completed orders decline over the last four weeks even though more people are opening the app. The product team is worried users are dropping off somewhere in the ordering process.",
  businessContext:
    "Orders drive revenue and restaurant partner payouts, so a sustained 13% decline is a top priority. Engineering shipped several updates recently, and marketing scaled up a paid campaign. Leadership wants to know what's happening before deciding where to invest.",
  objective: "Find where in the ordering funnel the decline happens, who it affects, the most likely cause, and what the team should do.",
  expectedOutcome: "A short analytical summary with the problem, key findings, evidence, hypotheses, recommendations and success metrics.",
  skills: ["Funnel analysis", "Product metrics", "Product storytelling", "Experimentation"],
  duration: "about 4–6 hours",
  level: "Core",
  completionCriteria: [
    "All six steps completed, with your reasoning written down",
    "The biggest change in the funnel identified and quantified",
    "At least one segment-level finding, framed as a hypothesis",
    "A recommendation with a success metric",
  ],
  review: {
    dimensions: [
      { id: "framing", label: "Problem framing", lookFor: "States the business problem (completed orders down ~13% while sessions grew) and what decision the analysis should inform." },
      { id: "data", label: "Data interpretation", lookFor: "Reads conversion rates rather than raw counts; sees checkout → payment fell from 80% to 66% while other steps held steady." },
      { id: "reasoning", label: "Analytical reasoning", lookFor: "Separates the step that changed from the step that always loses most people; isolates the Android segment (≈54.5%) and rules out paid traffic or new users as the cause." },
      { id: "evidence", label: "Use of evidence", lookFor: "Backs claims with specific numbers from the data (rates, segment splits, lost payments ≈11,500)." },
      { id: "hypotheses", label: "Hypotheses", lookFor: "Frames the Android v5.2 payment release as a likely cause to verify, not a proven fact, and says how to check it." },
      { id: "recommendations", label: "Recommendations", lookFor: "A specific, prioritised action tied to the finding, with expected impact." },
      { id: "measurement", label: "Measurement strategy", lookFor: "A success metric and guardrail (e.g. Android checkout → payment conversion, completed orders, payment errors) and how it will be tracked." },
      { id: "communication", label: "Communication", lookFor: "A summary a product lead could act on: problem, finding, evidence, recommendation, in plain language." },
    ],
    skills: [
      { skill: "Funnel analysis", requires: ["data", "reasoning"] },
      { skill: "Product metrics", requires: ["data", "measurement"] },
      { skill: "Product storytelling", requires: ["framing", "communication"] },
      { skill: "Experimentation", requires: ["hypotheses", "measurement"] },
    ],
  },
  data: [
    {
      id: "trend",
      kind: "table",
      title: "Completed orders per week",
      columns: ["Week", "Orders"],
      rows: [
        ["1", "15,320"],
        ["2", "15,410"],
        ["3", "15,280"],
        ["4", "15,456"],
        ["5", "13,402"],
        ["6", "13,280"],
        ["7", "13,315"],
        ["8", "13,247"],
      ],
      note: "Weeks 1–4 total 61,466 orders; weeks 5–8 total 53,244.",
    },
    {
      id: "funnel",
      kind: "table",
      title: "Ordering funnel (users reaching each stage)",
      columns: ["Stage", "Weeks 1–4", "Weeks 5–8"],
      rows: [
        ["App sessions", "400,000", "420,000"],
        ["Restaurant viewed", "280,000", "294,000"],
        ["Menu viewed", "224,000", "235,200"],
        ["Item added", "112,000", "117,600"],
        ["Checkout initiated", "78,400", "82,320"],
        ["Payment completed", "62,720", "54,331"],
        ["Order completed", "61,466", "53,244"],
      ],
    },
    {
      id: "device",
      kind: "table",
      title: "Checkout → payment by device",
      columns: ["Device", "Checkouts 1–4", "Payments 1–4", "Checkouts 5–8", "Payments 5–8"],
      rows: [
        ["Android", "43,120", "34,496", "45,276", "24,695"],
        ["iOS", "27,440", "21,952", "28,812", "23,050"],
        ["Web", "7,840", "6,272", "8,232", "6,586"],
      ],
    },
    {
      id: "users",
      kind: "table",
      title: "Checkout → payment by user type",
      columns: ["Users", "Checkouts 1–4", "Payments 1–4", "Checkouts 5–8", "Payments 5–8"],
      rows: [
        ["New", "23,520", "18,816", "24,696", "16,300"],
        ["Returning", "54,880", "43,904", "57,624", "38,031"],
      ],
    },
    {
      id: "source",
      kind: "table",
      title: "Sessions and orders by traffic source",
      columns: ["Source", "Sessions 1–4", "Orders 1–4", "Sessions 5–8", "Orders 5–8"],
      rows: [
        ["Organic", "260,000", "41,600", "255,000", "35,700"],
        ["Paid", "100,000", "13,866", "125,000", "12,544"],
        ["Referral", "40,000", "6,000", "40,000", "5,000"],
      ],
    },
    {
      id: "releases",
      kind: "notes",
      title: "Release and campaign log",
      items: [
        "Week 5: Android app v5.2 — new payment page (cards and UPI) and a redesigned address form.",
        "Week 6: Paid social campaign scaled up by 25%.",
        "Week 7: iOS app v4.9 — bug fixes only.",
      ],
    },
  ],
  steps: [
    {
      id: "problem",
      title: "Understand the problem",
      objective: "Pin down exactly what's declining, by how much, and what you'd need to know.",
      instructions: [
        "Look at completed orders per week.",
        "Write the business problem in one or two sentences, with numbers.",
        "Say what success would look like and what information is missing.",
      ],
      dataIds: ["trend"],
      prompts: [
        { id: "metric", label: "Which metric is the team worried about?", kind: "choice", options: ["App sessions", "Completed orders", "Checkouts initiated", "App store rating"], best: "Completed orders" },
        {
          id: "statement",
          label: "The business problem, in one or two sentences",
          kind: "text",
          placeholder: "Completed orders have…",
          minWords: 12,
          rubric: [
            r("metric", "Names completed orders as the declining metric", ["order"]),
            r("size", "Quantifies the change", ["13", "61", "53", "8,2", "8,000", "2,000", "per week", "15,", "13,"]),
            r("time", "Gives the timeframe", ["four week", "4 week", "weeks 5", "last month", "since week", "week 5"]),
          ],
        },
        {
          id: "success",
          label: "What would success look like?",
          kind: "text",
          placeholder: "Success would be…",
          minWords: 8,
          rubric: [
            r("target", "Sets a concrete target (e.g. back to ~15,000+ orders a week)", ["15,", "15000", "baseline", "previous level", "back to", "recover", "return to", "61"]),
            r("metric", "Ties success to the right metric", ["order", "conversion"]),
          ],
        },
        {
          id: "missing",
          label: "What information is missing?",
          kind: "text",
          placeholder: "I'd want to know…",
          minWords: 8,
          rubric: [
            r("funnel", "Asks where in the funnel users drop off", ["funnel", "stage", "step", "drop"]),
            r("segments", "Asks for breakdowns (device, user type, source)", ["device", "platform", "android", "ios", "new", "returning", "source", "segment", "channel"]),
            r("changes", "Asks what changed (releases, campaigns, outside events)", ["release", "change", "update", "campaign", "competitor", "season", "holiday"]),
          ],
        },
      ],
      deliverable: "A clear problem statement, a success definition and a list of questions.",
      guidance: [
        "Quantify. 'Orders are down' is weaker than 'orders fell from about 15,400 to 13,300 a week from week 5'.",
        "Success should be measurable and tied to the decline you're investigating.",
      ],
      criteria: ["The declining metric is named and quantified", "Success is defined in measurable terms", "Missing information is listed"],
      hints: ["Compare weeks 1–4 with weeks 5–8. When does the change start, and how big is it?", "Think about what you'd need to see to explain a decline: where it happens, for whom, and what changed."],
      minutes: 30,
      coach: {
        simpler: "Before analysing anything, write down what went wrong, by how much, since when, and what 'fixed' would look like.",
        example: "'Since week 5, completed orders have fallen about 13%, from roughly 15,400 to 13,300 a week, while sessions grew. Success means getting back above 15,000 a week.'",
        question: "Looking at the weekly orders, is this a gradual slide or a step change? What does that suggest?",
      },
    },
    {
      id: "explore",
      title: "Explore the data",
      objective: "Calculate conversion rates through the funnel and compare the two periods.",
      instructions: [
        "Calculate session → order conversion for each period.",
        "Calculate each stage's conversion from the stage before it, for both periods.",
        "Note what changed and what stayed the same.",
      ],
      dataIds: ["funnel"],
      prompts: [
        { id: "overallA", label: "Session → order conversion, weeks 1–4 (%)", kind: "number", expected: { value: 15.4, tolerance: 0.15, unit: "%" } },
        { id: "overallB", label: "Session → order conversion, weeks 5–8 (%)", kind: "number", expected: { value: 12.7, tolerance: 0.15, unit: "%" } },
        { id: "payA", label: "Checkout → payment conversion, weeks 1–4 (%)", kind: "number", expected: { value: 80, tolerance: 0.2, unit: "%" } },
        { id: "payB", label: "Checkout → payment conversion, weeks 5–8 (%)", kind: "number", expected: { value: 66, tolerance: 0.2, unit: "%" } },
        {
          id: "pattern",
          label: "What pattern do you notice?",
          kind: "text",
          placeholder: "Sessions… while…",
          minWords: 12,
          rubric: [
            r("sessions", "Notices sessions went up while orders went down", ["sessions rose", "sessions up", "more sessions", "sessions increase", "sessions grew", "traffic", "420"]),
            r("stable", "Notices most stage rates are unchanged", ["same", "stable", "unchanged", "steady", "didn't change", "did not change", "flat"]),
            r("payment", "Spots the payment stage", ["payment"]),
          ],
        },
      ],
      deliverable: "Conversion rates for both periods and a short description of the pattern.",
      guidance: ["Conversion = stage ÷ the stage before it. Overall conversion = orders ÷ sessions.", "Write rates to one decimal place so small changes are visible."],
      criteria: ["Overall conversion calculated for both periods", "Stage conversion compared across periods", "The pattern is described in words"],
      hints: ["Divide orders by sessions for each period first.", "Now do each stage. Most rates are round numbers in both periods; one isn't."],
      minutes: 45,
      ticks: [{ milestoneId: "pa-funnel", criterionIndex: 1 }],
      coach: {
        simpler: "Work out what share of people make it from each stage to the next, for both periods, and see which share moved.",
        example: "Restaurant viewed ÷ app sessions = 280,000 ÷ 400,000 = 70% in weeks 1–4, and 294,000 ÷ 420,000 = 70% in weeks 5–8. That stage didn't change.",
        question: "Sessions went up 5%, yet orders fell. What does that tell you about where to look?",
      },
    },
    {
      id: "dropoff",
      title: "Identify the drop-off",
      objective: "Find the step that actually changed, and avoid the misleading 'biggest leak'.",
      instructions: [
        "Decide which step's conversion changed most between periods.",
        "Estimate how many payments were lost compared with the old rate.",
        "Explain why this matters more than the step that loses the most people.",
      ],
      dataIds: ["funnel"],
      requires: ["explore"],
      prompts: [
        {
          id: "step",
          label: "Which step changed the most?",
          kind: "choice",
          options: ["Menu viewed → Item added", "Checkout initiated → Payment completed", "App session → Restaurant viewed", "Payment completed → Order completed"],
          best: "Checkout initiated → Payment completed",
        },
        { id: "lost", label: "Payments lost in weeks 5–8 versus keeping the 80% rate", kind: "number", expected: { value: 11525, tolerance: 60 } },
        {
          id: "why",
          label: "Why is this more meaningful than the step with the biggest absolute loss?",
          kind: "text",
          placeholder: "Menu → item added loses more people, but…",
          minWords: 15,
          rubric: [
            r("rate", "Compares rates, not counts", ["rate", "percent", "%", "conversion", "proportion", "share"]),
            r("stable", "Notes the biggest leak (menu → item) is unchanged", ["menu", "item added", "50%", "always", "stable", "unchanged", "same", "both periods"]),
            r("change", "Focuses on what changed between periods", ["changed", "fell", "dropped", "declin", "new", "80", "66"]),
          ],
        },
      ],
      deliverable: "The step that changed, the size of the loss, and why it's the right focus.",
      guidance: [
        "The largest absolute loss is a long-standing opportunity. The step whose rate changed is your incident.",
        "Lost payments = checkouts in weeks 5–8 × old rate − actual payments.",
      ],
      criteria: ["The changed step is identified", "The loss is quantified", "Absolute loss and rate change are distinguished"],
      hints: ["Menu → item added loses about 115,000 people per period. Did that rate change?", "82,320 checkouts × 80% would have been how many payments?"],
      minutes: 30,
      ticks: [{ milestoneId: "pa-finish-project", criterionIndex: 0 }],
      coach: {
        simpler: "Some steps always lose lots of people. You're looking for the step that started losing more than before.",
        example: "At 80%, 82,320 checkouts would give 65,856 payments. Actual payments were 54,331, so about 11,500 were lost.",
        question: "If menu → item added has always been 50%, is it the reason orders fell this month?",
      },
    },
    {
      id: "cause",
      title: "Investigate the cause",
      objective: "Use breakdowns to find who's affected, and form hypotheses without assuming cause.",
      instructions: [
        "Calculate checkout → payment by device, user type and traffic source.",
        "Find which segment explains the drop.",
        "Write your main hypothesis and what you'd check to confirm it.",
      ],
      dataIds: ["device", "users", "source", "releases"],
      requires: ["dropoff"],
      prompts: [
        { id: "segment", label: "Which segment shows the problem?", kind: "choice", options: ["All devices equally", "Android only", "New users only", "Paid traffic only"], best: "Android only" },
        { id: "androidB", label: "Android checkout → payment, weeks 5–8 (%)", kind: "number", expected: { value: 54.5, tolerance: 0.2, unit: "%" } },
        {
          id: "hypothesis",
          label: "Your main hypothesis",
          kind: "text",
          placeholder: "I think… because…",
          minWords: 15,
          rubric: [
            r("android", "Locates it on Android", ["android"]),
            r("release", "Links it to the v5.2 payment page (as a hypothesis)", ["5.2", "release", "update", "new payment page", "payment page", "version"]),
            r("hedge", "Frames it as likely, not proven", ["likely", "may", "might", "suggest", "hypothes", "probably", "could", "appears", "coincid"]),
          ],
        },
        {
          id: "check",
          label: "What would you check before concluding?",
          kind: "text",
          placeholder: "Before concluding, I'd…",
          minWords: 12,
          rubric: [
            r("errors", "Payment errors or failure logs", ["error", "fail", "log", "decline", "crash"]),
            r("method", "Payment method or version breakdown", ["upi", "card", "method", "version", "v5.1", "5.1", "updated"]),
            r("causation", "Avoids assuming correlation is causation", ["caus", "correlat", "coincid", "confirm", "test", "rollback", "roll back", "a/b", "compare"]),
          ],
        },
      ],
      deliverable: "The affected segment, a hypothesis and the checks needed to confirm it.",
      guidance: [
        "Calculate the rate per segment for both periods; look for the segment whose rate moved.",
        "Paid traffic grew, but check its conversion before blaming it: did other sources fall too?",
        "Timing alone isn't proof. Say what would confirm or rule out your hypothesis.",
      ],
      criteria: ["The affected segment is identified with numbers", "A hypothesis is stated as a hypothesis", "Confirming checks are listed"],
      hints: ["Android: 24,695 ÷ 45,276. iOS: 23,050 ÷ 28,812. What do you see?", "New and returning users fell by the same amount. What does that rule out? Then read the release log."],
      minutes: 60,
      ticks: [{ milestoneId: "pa-funnel", criterionIndex: 2 }],
      coach: {
        simpler: "Split the payment step by device, user type and traffic source, and see which group's rate fell.",
        example: "iOS was 80.0% (21,952 ÷ 27,440) and is still 80.0% (23,050 ÷ 28,812). So iOS isn't the problem.",
        question: "Paid traffic grew 25%. Did paid users' conversion fall more than organic users'? What does that tell you?",
      },
    },
    {
      id: "recommend",
      title: "Develop recommendations",
      objective: "Prioritise what to do, estimate the impact and decide how to measure it.",
      instructions: ["Choose your top recommendation.", "Estimate the impact if it works.", "Define how you'd measure success, including a guardrail."],
      requires: ["cause"],
      prompts: [
        {
          id: "top",
          label: "Your top recommendation",
          kind: "text",
          placeholder: "First, the team should…",
          minWords: 12,
          rubric: [
            r("fix", "Fixes or rolls back the Android payment change", ["fix", "roll back", "rollback", "revert", "hotfix", "previous version", "patch"]),
            r("android", "Targets Android payment specifically", ["android"]),
            r("verify", "Confirms the cause first or tests the fix", ["confirm", "verify", "test", "a/b", "staged", "check", "logs"]),
          ],
        },
        {
          id: "impact",
          label: "Expected impact",
          kind: "text",
          placeholder: "If Android recovers to 80%…",
          minWords: 10,
          rubric: [
            r("number", "Quantifies the recovery (~11,500 payments / ~11,300 orders over four weeks, ~2,800 a week)", ["11,", "11000", "11500", "11300", "2,8", "2800", "2,9"]),
            r("basis", "Says what the estimate assumes", ["80", "if android", "back to", "recover", "previous rate", "assum"]),
          ],
        },
        {
          id: "measure",
          label: "How you'd measure success",
          kind: "text",
          placeholder: "We'd track…",
          minWords: 10,
          rubric: [
            r("metric", "Tracks Android checkout → payment conversion", ["payment conversion", "checkout to payment", "checkout → payment", "payment rate", "payment success", "android"]),
            r("outcome", "Tracks completed orders", ["order"]),
            r("guardrail", "Adds a guardrail or monitoring cadence", ["guardrail", "daily", "weekly", "monitor", "alert", "refund", "error rate"]),
          ],
        },
      ],
      deliverable: "A prioritised recommendation, an impact estimate and a measurement plan.",
      guidance: ["Lead with the action most likely to recover the lost orders.", "Impact: Android checkouts × (80% − current rate), then × 98% for orders."],
      criteria: ["One clear top recommendation", "Impact is quantified with its assumption", "Success metric and guardrail defined"],
      hints: ["What's the fastest way to test whether v5.2 is the cause and recover orders at the same time?", "45,276 × 80% = 36,221 Android payments. How many is that above 24,695?"],
      minutes: 45,
      ticks: [
        { milestoneId: "pa-finish-project", criterionIndex: 1 },
        { milestoneId: "pa-finish-project", criterionIndex: 2 },
      ],
      coach: {
        simpler: "Say what you'd do first, how many orders it could win back, and which number you'd watch to know it worked.",
        example: "'Roll back the v5.2 payment page for half of Android users and compare payment conversion. If it returns to 80%, that's about 2,800 extra orders a week.'",
        question: "If you could only do one thing this week, what would recover the most orders and also confirm your hypothesis?",
      },
    },
    {
      id: "present",
      title: "Present findings",
      objective: "Write the analytical summary you'd share with the product team.",
      instructions: ["Fill in each section briefly; this becomes your project summary.", "Lead with what matters most and keep it to the evidence."],
      requires: ["dropoff", "cause", "recommend"],
      prompts: [
        { id: "s_problem", label: "Problem", kind: "text", minWords: 10, rubric: [r("orders", "States the order decline with numbers", ["order"]), r("size", "Quantified", ["13", "%", "53", "61"])] },
        { id: "s_findings", label: "Key findings", kind: "text", minWords: 12, rubric: [r("payment", "Payment step", ["payment"]), r("android", "Android", ["android"])] },
        { id: "s_evidence", label: "Supporting evidence", kind: "text", minWords: 10, rubric: [r("rates", "Cites the rates", ["80", "66", "54", "55"]), r("other", "Shows other segments unchanged", ["ios", "web", "unchanged", "stable", "same"])] },
        { id: "s_hypotheses", label: "Hypotheses", kind: "text", minWords: 10, rubric: [r("release", "v5.2 payment page", ["5.2", "release", "payment page", "update"]), r("hedge", "Framed as a hypothesis", ["likely", "may", "hypothes", "suggest", "probably", "could"])] },
        { id: "s_recommendations", label: "Recommendations", kind: "text", minWords: 10, rubric: [r("fix", "Fix or roll back", ["fix", "roll back", "rollback", "revert", "hotfix"]), r("verify", "Confirm or test", ["confirm", "test", "verify", "logs"])] },
        { id: "s_metrics", label: "Success metrics", kind: "text", minWords: 8, rubric: [r("metric", "Payment conversion", ["payment", "conversion"]), r("orders", "Orders", ["order"])] },
      ],
      deliverable: "A structured summary you could share with a product team (labelled as a simulated project).",
      guidance: [
        "Problem → findings → evidence → hypotheses → recommendations → metrics.",
        "This is a simulated project with fictional data. Say so if you share it.",
      ],
      criteria: ["Every section filled in", "Findings are backed by numbers", "Hypotheses are separated from evidence"],
      hints: ["Reuse your work from steps 1–5; you've already written most of this.", "Can someone who reads only the first two sections act on them?"],
      minutes: 45,
      coach: {
        simpler: "Pull together what you found into six short sections. Most of it is already in your earlier steps.",
        example: "Key findings: 'Checkout → payment fell from 80% to 66%, entirely on Android (80% → 54.5%). iOS and web are unchanged.'",
        question: "If the head of product reads only your first two sections, will they know what to do?",
      },
    },
  ],
};

/** Which project steps each roadmap phase's weekly project task covers. */
export const FUNNEL_PHASE_STEPS: Record<string, string[]> = {
  "pa-f": ["explore"],
  "pa-1": ["problem"],
  "pa-2": ["explore"],
  "pa-3": ["dropoff", "cause"],
  "pa-4": ["recommend", "present"],
};
