import type { ProjectContent, ProjectStepDef, RubricCriterion } from "@/domain/types";

/** Further Product Analyst simulated projects (fictional, internally consistent data). */

const r = (id: string, label: string, signals: string[]): RubricCriterion => ({ id, label, signals });

const step = (s: Omit<ProjectStepDef, "minutes" | "guidance"> & Partial<Pick<ProjectStepDef, "minutes" | "guidance">>): ProjectStepDef => ({
  minutes: 45,
  guidance: [],
  ...s,
});

export const RETENTION_PROJECT: ProjectContent = {
  id: "retention-cohort",
  title: "Investigate a retention problem in a fitness app",
  pathIds: ["product-analyst"],
  shortBrief: "Newer users are leaving sooner. Use cohorts to find out which users, when, and what to try.",
  scenario: "FitLoop, a fictional subscription fitness app, has noticed that recent signups stop working out sooner than earlier ones.",
  businessContext: "Subscriptions renew monthly, so users who stop by week 4 rarely renew. The team changed its welcome programme in May.",
  objective: "Find which cohorts retain worse, what early behaviour separates users who stay, and what to test.",
  expectedOutcome: "A cohort read-out with one behavioural insight and an experiment proposal.",
  skills: ["Cohort analysis", "Product metrics", "Experimentation"],
  duration: "about 3 hours",
  level: "Core",
  completionCriteria: ["Cohort change described with numbers", "An early-behaviour signal identified", "An experiment proposed with a metric"],
  data: [
    {
      id: "cohorts",
      kind: "table",
      title: "Share of signups still working out",
      columns: ["Signed up", "Week 1", "Week 2", "Week 4", "Week 8"],
      rows: [
        ["March", "100%", "52%", "40%", "33%"],
        ["April", "100%", "51%", "39%", "32%"],
        ["May (new welcome)", "100%", "44%", "30%", "24%"],
      ],
    },
    {
      id: "behaviour",
      kind: "table",
      title: "May signups: week-8 retention by first-week workouts",
      columns: ["Workouts in week 1", "Share of users", "Still active week 8"],
      rows: [
        ["0–1", "46%", "6%"],
        ["2", "28%", "27%"],
        ["3 or more", "26%", "52%"],
      ],
      note: "Weighted total: 0.46×6% + 0.28×27% + 0.26×52% ≈ 24%, matching the cohort table.",
    },
  ],
  steps: [
    step({
      id: "read",
      title: "Read the cohorts",
      objective: "Describe how May differs from earlier cohorts.",
      instructions: ["Compare May with March and April at each week."],
      dataIds: ["cohorts"],
      prompts: [
        {
          id: "read",
          label: "What changed for the May cohort?",
          kind: "text",
          minWords: 15,
          rubric: [r("lower", "May retains worse at every point", ["lower", "worse", "fewer", "drop", "fell"]), r("early", "The gap opens early (week 2)", ["week 2", "early", "first week", "52", "44"]), r("numbers", "Uses numbers", ["%", "24", "33", "30", "40"])],
        },
      ],
      deliverable: "A short description of the cohort change.",
      criteria: ["Compares all weeks", "Quantifies the gap"],
      hints: ["Look at week 2 first. Then check whether the gap closes or persists by week 8."],
      coach: { simpler: "Compare May's row with April's, column by column.", example: "At week 4, April kept 39% and May kept 30%.", question: "Does the gap appear early or late? What does that suggest about the welcome change?" },
    }),
    step({
      id: "behaviour",
      title: "Find the early signal",
      objective: "Find a first-week behaviour linked to staying.",
      instructions: ["Compare week-8 retention across first-week workout groups."],
      dataIds: ["behaviour"],
      requires: ["read"],
      prompts: [
        {
          id: "signal",
          label: "What first-week behaviour is linked to staying, and how strongly?",
          kind: "text",
          minWords: 15,
          rubric: [r("workouts", "Links more first-week workouts to retention", ["workout", "3 or more", "three", "session"]), r("numbers", "Quantifies it (6% vs 52%)", ["52", "6%", "27"]), r("correl", "Notes it's a correlation", ["correlat", "linked", "associat", "not caus", "may not", "doesn't prove"])],
        },
      ],
      deliverable: "One behavioural insight, framed carefully.",
      criteria: ["Signal identified", "Framed as correlation"],
      hints: ["Compare the 0–1 group with the 3-or-more group. Then ask: does doing workouts cause staying, or do motivated people do both?"],
      coach: { simpler: "See which first-week habit the users who stay have in common.", example: "Users with 3+ workouts in week 1: 52% still active at week 8.", question: "Could motivated users simply do more workouts and stay longer for the same reason?" },
    }),
    step({
      id: "experiment",
      title: "Propose an experiment",
      objective: "Turn the insight into a test.",
      instructions: ["Propose a change to the welcome programme and how you'd measure it."],
      requires: ["behaviour"],
      prompts: [
        {
          id: "proposal",
          label: "Your experiment",
          kind: "text",
          minWords: 20,
          rubric: [r("change", "A concrete change to the first week", ["welcome", "first week", "plan", "goal", "reminder", "schedule", "onboarding"]), r("test", "A controlled test", ["a/b", "experiment", "control", "variant", "random"]), r("metric", "Measures week-4 or week-8 retention", ["retention", "week 4", "week 8", "still active"])],
        },
      ],
      deliverable: "An experiment proposal with a success metric.",
      criteria: ["Concrete change", "Controlled test", "Retention metric"],
      hints: ["What would help more new users reach 3 workouts in week 1? How would you know it worked, not just that users did more workouts?"],
      coach: { simpler: "Suggest one change that helps new users build the early habit, and test it fairly.", example: "Test a 'three workouts this week' plan for half of new users and compare week-4 retention.", question: "Why measure retention, not just first-week workouts?" },
    }),
  ],
};

export const CHECKOUT_PROJECT: ProjectContent = {
  id: "checkout-abandonment",
  title: "Analyse checkout abandonment in e-commerce",
  pathIds: ["product-analyst"],
  shortBrief: "Find why shoppers abandon checkout and which fix would recover the most orders.",
  scenario: "Trendly, a fictional fashion store, sees 3 in 4 checkouts abandoned on mobile.",
  businessContext: "Mobile is 70% of traffic. The team can ship one checkout improvement this quarter.",
  objective: "Find where in checkout mobile shoppers leave and size the best opportunity.",
  expectedOutcome: "A prioritised opportunity with an impact estimate.",
  skills: ["Funnel analysis", "Product metrics", "Product storytelling"],
  duration: "about 3 hours",
  level: "Core",
  completionCriteria: ["Biggest checkout step drop found", "Opportunity sized", "One recommendation chosen with reasoning"],
  data: [
    {
      id: "checkout",
      kind: "table",
      title: "Mobile checkout steps (last month)",
      columns: ["Step", "Shoppers", "From previous"],
      rows: [
        ["Checkout started", "40,000", "—"],
        ["Shipping details", "30,000", "75%"],
        ["Shipping cost shown", "16,500", "55%"],
        ["Payment entered", "12,375", "75%"],
        ["Order placed", "10,890", "88%"],
      ],
    },
    { id: "survey", kind: "notes", title: "Exit survey (1,200 responses)", items: ["Unexpected shipping cost: 46%", "Just browsing: 22%", "Payment problem: 12%", "Too many steps: 11%", "Other: 9%"] },
  ],
  steps: [
    step({
      id: "where",
      title: "Find the drop",
      objective: "Identify the checkout step that loses the most shoppers.",
      instructions: ["Use the step rates to find the weakest step."],
      dataIds: ["checkout"],
      prompts: [
        { id: "step", label: "Which step loses the most?", kind: "choice", options: ["Shipping details", "Shipping cost shown", "Payment entered", "Order placed"], best: "Shipping cost shown" },
        { id: "lost", label: "Shoppers lost at that step", kind: "number", expected: { value: 13500, tolerance: 10 } },
      ],
      deliverable: "The weakest step, quantified.",
      criteria: ["Step identified", "Loss quantified"],
      hints: ["Which step has the lowest 'from previous' rate?"],
      coach: { simpler: "Find the step with the lowest pass-through rate.", example: "Shipping details → cost shown: 30,000 → 16,500.", question: "What might shoppers see at that step that surprises them?" },
    }),
    step({
      id: "why",
      title: "Explain and size it",
      objective: "Use the survey to explain the drop and estimate the opportunity.",
      instructions: ["Connect the survey to the funnel and estimate the orders a fix could recover."],
      dataIds: ["survey"],
      requires: ["where"],
      prompts: [
        {
          id: "explain",
          label: "Your explanation and estimate",
          kind: "text",
          minWords: 20,
          rubric: [r("shipping", "Links it to unexpected shipping costs", ["shipping cost", "unexpected", "shipping"]), r("size", "Estimates recovered orders with an assumption", ["if", "assum", "recover", "orders", "%"]), r("caveat", "Notes survey limits", ["survey", "self-report", "respond", "bias", "small"])],
        },
      ],
      deliverable: "An explanation and an impact estimate.",
      criteria: ["Explanation tied to data", "Estimate with stated assumption"],
      hints: ["If showing shipping costs earlier lifted that step from 55% to 65%, how many more orders would that be at the later rates (75% × 88%)?"],
      coach: { simpler: "Say why people leave at that step, then estimate what a fix is worth.", example: "55% → 65% at that step means 3,000 more shoppers, × 75% × 88% ≈ 1,980 more orders a month.", question: "Who answers exit surveys? Could that skew what you see?" },
    }),
    step({
      id: "recommend",
      title: "Recommend one change",
      objective: "Choose the change you'd ship and how you'd measure it.",
      instructions: ["Pick one change, justify it, and define the success metric."],
      requires: ["why"],
      prompts: [
        {
          id: "reco",
          label: "Your recommendation",
          kind: "text",
          minWords: 20,
          rubric: [r("change", "Shows shipping costs earlier or changes the threshold", ["earlier", "upfront", "product page", "cart", "free shipping", "threshold"]), r("metric", "Defines a success metric", ["checkout completion", "conversion", "order"]), r("test", "Tests it", ["a/b", "test", "experiment"])],
        },
      ],
      deliverable: "One recommendation with a metric.",
      criteria: ["One change", "Metric", "Test plan"],
      hints: ["The best fix addresses the biggest reason with the least effort."],
      coach: { simpler: "Choose the single change most likely to win back shoppers.", example: "Show estimated shipping on the product page and in the cart; A/B test checkout completion.", question: "What would you watch to make sure the change doesn't hurt average order value?" },
    }),
  ],
};

export const AB_PROJECT: ProjectContent = {
  id: "ab-test-reading",
  title: "Evaluate a pricing-page A/B test",
  pathIds: ["product-analyst"],
  shortBrief: "Decide whether a pricing-page test can be trusted, and what the team should do next.",
  scenario: "Notably, a fictional SaaS note-taking tool, tested a new pricing page with an annual-plan highlight.",
  businessContext: "Leadership wants to ship before the quarter ends. Your job is to make the call defensible.",
  objective: "Check the test's validity, read the result, and make a ship / stop / rerun call.",
  expectedOutcome: "A one-paragraph decision memo.",
  skills: ["Experimentation", "Product storytelling"],
  duration: "about 2 hours",
  level: "Stretch",
  completionCriteria: ["Validity checked", "Result read with uncertainty", "Clear decision with reasoning"],
  data: [
    {
      id: "result",
      kind: "table",
      title: "Pricing page test (4 weeks, planned 50/50)",
      columns: ["Group", "Visitors", "Paid sign-ups", "Rate", "Annual share"],
      rows: [
        ["Control", "20,100", "603", "3.0%", "28%"],
        ["Variant", "19,900", "657", "3.3%", "41%"],
      ],
      note: "Difference in paid rate: +0.3 points (95% CI: −0.03 to +0.63). Refund rate is not yet available.",
    },
  ],
  steps: [
    step({
      id: "valid",
      title: "Check validity",
      objective: "Decide whether the test ran properly.",
      instructions: ["Check the split, duration and metric."],
      dataIds: ["result"],
      prompts: [
        {
          id: "validity",
          label: "Is the test valid? Why?",
          kind: "text",
          minWords: 15,
          rubric: [r("split", "Checks the split is close to 50/50", ["50/50", "split", "even", "balanced", "20,100", "19,900"]), r("duration", "Notes it ran its planned length", ["4 week", "four week", "planned", "duration", "full"])],
        },
      ],
      deliverable: "A validity check.",
      criteria: ["Split checked", "Duration checked"],
      hints: ["Are the visitor counts close enough to 50/50? Did it run as long as planned?"],
      coach: { simpler: "Before reading results, check the test was run fairly.", example: "20,100 vs 19,900 is within normal variation for a 50/50 split.", question: "What would an uneven split tell you?" },
    }),
    step({
      id: "decide",
      title: "Make the call",
      objective: "Read the result and decide.",
      instructions: ["Interpret the interval and the annual-plan shift, then decide."],
      requires: ["valid"],
      prompts: [
        {
          id: "memo",
          label: "Your decision memo",
          kind: "text",
          minWords: 30,
          rubric: [r("interval", "Notes the interval includes zero", ["include zero", "includes 0", "not significant", "inconclusive", "-0.03", "−0.03", "uncertain"]), r("annual", "Considers the annual-plan shift", ["annual"]), r("guardrail", "Wants refunds or revenue before shipping", ["refund", "revenue", "guardrail"]), r("decision", "Makes a clear call", ["ship", "rerun", "extend", "wait", "recommend"])],
        },
      ],
      deliverable: "A decision memo.",
      criteria: ["Interval interpreted", "Secondary effect considered", "Clear call"],
      hints: ["The paid rate result is borderline. Is there anything else that matters for revenue?"],
      coach: { simpler: "Say what the result shows, how sure we are, and what you'd do.", example: "'The paid rate rose 0.3 points but the interval includes zero; the annual share rose sharply, which likely lifts revenue. I'd wait for refund data, then ship.'", question: "If more people pick annual plans, what could go wrong later?" },
    }),
  ],
};

export const METRICS_FRAMEWORK_PROJECT: ProjectContent = {
  id: "metrics-framework",
  title: "Design a product metrics framework",
  pathIds: ["product-analyst"],
  shortBrief: "Define a North Star, input metrics and guardrails for a fintech savings app, then spec a dashboard.",
  scenario: "Stash, a fictional savings app, has 40 dashboards and no shared view of what matters.",
  businessContext: "The new head of product wants one page the whole team checks every Monday.",
  objective: "Create a metric tree and a one-page dashboard spec.",
  expectedOutcome: "A metric framework you could present to a product team.",
  skills: ["Product metrics", "Product storytelling"],
  duration: "about 3 hours",
  level: "Core",
  completionCriteria: ["North Star defined", "Inputs and guardrails chosen", "Dashboard specified"],
  data: [
    { id: "context", kind: "metrics", title: "Current numbers", items: [{ label: "Monthly active savers", value: "182,000" }, { label: "Users with an automatic weekly deposit", value: "64,000" }, { label: "Average balance", value: "₹23,400" }, { label: "Withdrawals within 30 days of first deposit", value: "38%" }] },
  ],
  steps: [
    step({
      id: "northstar",
      title: "Choose the North Star",
      objective: "Pick the metric that best reflects value for savers.",
      instructions: ["Propose a North Star and explain why."],
      dataIds: ["context"],
      prompts: [
        {
          id: "ns",
          label: "Your North Star and why",
          kind: "text",
          minWords: 20,
          rubric: [r("habit", "Reflects a saving habit, not just balances or logins", ["automatic", "recurring", "weekly deposit", "habit", "regular", "saving"]), r("define", "Precisely defined", ["number of", "users who", "at least", "per week", "monthly"]), r("why", "Explains why it leads outcomes", ["lead", "predict", "retention", "value", "because"])],
        },
      ],
      deliverable: "A North Star with reasoning.",
      criteria: ["Value-based", "Precisely defined"],
      hints: ["What behaviour shows someone is actually getting value from a savings app?"],
      coach: { simpler: "Pick the number that best shows people are really saving.", example: "'Users with an automatic deposit in the last 30 days.'", question: "Could average balance rise while fewer people save? Why might that be misleading?" },
    }),
    step({
      id: "tree",
      title: "Inputs, guardrails and dashboard",
      objective: "Break the North Star into inputs, add guardrails and spec the dashboard.",
      instructions: ["List 3 input metrics, 1–2 guardrails, and the dashboard layout."],
      requires: ["northstar"],
      prompts: [
        {
          id: "inputs",
          label: "Input metrics and guardrails",
          kind: "text",
          minWords: 20,
          rubric: [r("inputs", "Lists input metrics (activation, deposit set-up, retention)", ["activation", "set up", "first deposit", "retention", "new savers"]), r("guardrail", "Adds a guardrail (withdrawals, complaints, fraud)", ["guardrail", "withdraw", "complaint", "fraud", "support"])],
        },
        {
          id: "dashboard",
          label: "Dashboard spec",
          kind: "text",
          minWords: 20,
          rubric: [r("layout", "Puts the North Star first", ["top", "first", "north star"]), r("trend", "Shows trends over time / weekly", ["trend", "weekly", "over time", "week"]), r("segments", "Includes a segment breakdown", ["segment", "cohort", "new vs", "by "])],
        },
      ],
      deliverable: "A metric tree and a dashboard spec.",
      criteria: ["Three inputs", "A guardrail", "A one-page layout"],
      hints: ["Inputs are things teams can move that push the North Star. Guardrails catch harm."],
      coach: { simpler: "Show which smaller numbers drive the main one, and what you'd watch so you don't cause harm.", example: "Inputs: new users who set up auto-deposit; 4-week deposit retention. Guardrail: 30-day withdrawal rate.", question: "What would you see first on Monday morning, and why?" },
    }),
  ],
};

export const MORE_PA_PROJECTS: ProjectContent[] = [RETENTION_PROJECT, CHECKOUT_PROJECT, AB_PROJECT, METRICS_FRAMEWORK_PROJECT];
