import type { PracticeSet } from "@/domain/types";

/**
 * Product Analyst practice: 12 exercises in three sets, foundation → stretch.
 * All data is fictional and internally consistent (rates are computed from the counts shown).
 */

export const PRODUCT_METRICS_SET: PracticeSet = {
  id: "product-metrics",
  pathId: "product-analyst",
  title: "Product metrics in practice",
  skills: ["Product metrics"],
  context: "Consumer apps, food delivery, e-commerce and SaaS",
  description: "Decide which numbers matter, define activation, calculate conversion and propose a North Star.",
  minutes: 30,
  objectives: [
    "Tell decision-guiding metrics from vanity metrics",
    "Choose an activation moment based on customer value",
    "Calculate conversion across more than one funnel step",
    "Propose and defend a North Star metric",
  ],
  milestoneIds: ["pa-metrics-for", "pa-activation", "pa-fundamentals", "pa-north-star"],
  phaseIds: ["pa-1"],
  exercises: [
    {
      id: "pm-1",
      type: "multi",
      title: "Which numbers can guide a decision?",
      level: "Foundation",
      skill: "Product metrics",
      context: "Consumer app",
      scenario:
        "You've joined a meditation app. The weekly report your manager forwards has six numbers in it. The product team wants to decide what to improve this month.",
      data: [
        {
          kind: "metrics",
          title: "Weekly report",
          items: [
            { label: "Total downloads to date", value: "2.4M" },
            { label: "New users who finish 3 sessions in week 1", value: "31%" },
            { label: "App store rating", value: "4.6" },
            { label: "Weekly listening minutes per active user", value: "42" },
            { label: "Registered accounts", value: "1.1M" },
            { label: "Day-30 retention (March signups)", value: "18%" },
          ],
        },
      ],
      question: "Select every number that could realistically guide a product decision this month.",
      options: [
        { id: "downloads", text: "Total downloads to date", feedback: "Cumulative totals only go up. They can't tell you whether this month's changes helped." },
        { id: "three-sessions", text: "New users who finish 3 sessions in week 1", feedback: "A clear early-value signal the onboarding team can move and track week by week." },
        { id: "rating", text: "App store rating", feedback: "Useful colour, but slow, noisy and influenced by things outside the product team's control." },
        { id: "minutes", text: "Weekly listening minutes per active user", feedback: "An engagement metric tied to the value people come for. It moves with product changes." },
        { id: "accounts", text: "Registered accounts", feedback: "Another cumulative total. It grows even if nobody gets value." },
        { id: "retention", text: "Day-30 retention (March signups)", feedback: "A cohort metric. It shows whether people stay, and can be compared month to month." },
      ],
      correct: ["three-sessions", "minutes", "retention"],
      hints: [
        "Ask of each number: if it went up or down next week, would the team know what to do differently?",
        "Numbers that only ever increase over time are usually reporting, not decision metrics.",
      ],
      explanation:
        "Decision metrics are rates or per-user measures for a defined group and period, so they can rise or fall with what the team ships. Cumulative totals only grow, and ratings are slow and indirect.",
      betterThinking: "For any metric, finish the sentence: 'If this drops, we would look at…'. If you can't, it's probably a vanity metric.",
      realWorld: "Product reviews at consumer apps usually open with a handful of rates (activation, retention, engagement), not with total downloads.",
      nextStep: "Next, define what 'value' means precisely enough to measure it: activation.",
    },
    {
      id: "pm-2",
      type: "single",
      title: "Pick the activation moment",
      level: "Foundation",
      skill: "Product metrics",
      context: "Food delivery",
      scenario:
        "A food delivery app tracks what new users do in their first 7 days. The growth team wants one activation metric to report weekly.",
      data: [
        {
          kind: "table",
          title: "New users, first 7 days (last month)",
          columns: ["Step", "Users", "Share of signups"],
          rows: [
            ["Signed up", "20,000", "100%"],
            ["Opened the app again", "15,400", "77%"],
            ["Viewed a restaurant", "12,800", "64%"],
            ["Added an item to cart", "8,200", "41%"],
            ["Started checkout", "4,600", "23%"],
            ["First order delivered", "3,700", "18.5%"],
          ],
        },
      ],
      question: "Which step should the team use as its activation moment?",
      options: [
        { id: "opened", text: "Opened the app again", feedback: "Easy to measure, but opening the app doesn't mean they got anything from it." },
        { id: "viewed", text: "Viewed a restaurant", feedback: "Browsing shows interest. You could grow it without a single extra meal delivered." },
        { id: "cart", text: "Added an item to cart", feedback: "Shows intent, but nearly half of carts never become orders." },
        { id: "checkout", text: "Started checkout", feedback: "Strong intent, and you're thinking about commitment. But payment and delivery can still fail, so the user hasn't received value yet." },
        { id: "delivered", text: "First order delivered", feedback: "This is the first moment the customer gets what they came for: food at the door." },
      ],
      correct: "delivered",
      partial: ["checkout"],
      hints: ["Activation is about the first real value, not the first sign of interest.", "What does a customer actually come to a food delivery app to get?"],
      explanation:
        "Activation should mark the first moment a user experiences the product's core value. For food delivery that's receiving an order, so 'first order delivered within 7 days' is the strongest definition.",
      betterThinking: "Start from the customer's goal, then find the first event that proves they reached it. Add a time window so the metric is comparable week to week.",
      realWorld: "Teams often track the steps before activation as diagnostic metrics, but they hold themselves to the activation rate itself.",
      nextStep: "Activation is one step. Next, calculate conversion across several steps at once.",
    },
    {
      id: "pm-3",
      type: "numeric",
      title: "Cart-to-payment conversion",
      level: "Core",
      skill: "Product metrics",
      context: "E-commerce",
      scenario:
        "An online fashion store wants to know how well it turns shoppers with something in their cart into paying customers. You have last week's numbers.",
      data: [
        {
          kind: "table",
          title: "Last week",
          columns: ["Step", "Shoppers"],
          rows: [
            ["Added to cart", "18,400"],
            ["Started checkout", "6,256"],
            ["Paid", "5,152"],
          ],
        },
      ],
      question: "What is the cart-to-payment conversion rate? Answer as a percentage to one decimal place.",
      unit: "%",
      answer: 28,
      tolerance: 0.3,
      mistakes: [
        { value: 34, tolerance: 0.3, message: "34.0% is cart → checkout (6,256 ÷ 18,400). The question asks how many cart shoppers went all the way to paying." },
        { value: 82.4, tolerance: 0.4, message: "82.4% is checkout → payment (5,152 ÷ 6,256). That's one step; the question spans two." },
        { value: 72, tolerance: 0.4, message: "72% is the share of carts that did not pay. Conversion is the share that did." },
      ],
      working: "5,152 paid ÷ 18,400 added to cart = 0.280, so 28.0%. It also equals 34.0% (cart→checkout) × 82.4% (checkout→payment).",
      hints: [
        "Multi-step conversion compares the last step to the first step you care about.",
        "Divide the number who paid by the number who added to cart.",
      ],
      explanation:
        "Conversion between two points in a funnel is the later count divided by the earlier count. Across several steps it's the product of each step's conversion, which is why one weak step drags down the whole funnel.",
      betterThinking: "Always say which two steps a conversion rate is between. '28% conversion' alone is ambiguous; '28% cart-to-payment' isn't.",
      realWorld: "Checkout teams usually own checkout→payment, while merchandising owns cart→checkout. Splitting the rate shows who can fix what.",
      nextStep: "Next, step back from single rates and propose the one metric a whole team should rally around.",
    },
    {
      id: "pm-4",
      type: "text",
      title: "Propose a North Star",
      level: "Core",
      skill: "Product metrics",
      context: "SaaS",
      scenario:
        "A B2B tool helps small teams write and share documents. Leadership currently tracks monthly revenue and total sign-ups. They ask you for a North Star metric the product team can move.",
      question: "In two to four sentences, propose a North Star metric and explain why it's a good choice.",
      placeholder: "My North Star would be… because…",
      minWords: 25,
      rubric: [
        { id: "value", label: "Reflects the value customers get (teams creating or sharing documents)", signals: ["share", "collaborat", "team", "create", "document", "edit together"] },
        { id: "frequency", label: "Measured over a regular period, so it can move week to week", signals: ["weekly", "per week", "each week", "monthly active", "daily", "active team"] },
        { id: "leading", label: "Explains why it's better than revenue or sign-ups (it leads them / isn't vanity)", signals: ["revenue lag", "leads to revenue", "predict", "leading", "vanity", "sign-ups don't", "signups don't", "renew", "retention"] },
        { id: "definition", label: "Defines it precisely enough to count", signals: ["at least", "number of", "count", "defined as", "share of", "percentage of"] },
      ],
      modelAnswer:
        "Weekly active teams: the number of teams where at least two members created or edited a shared document that week. It reflects the value customers pay for (working together), moves quickly enough to guide weekly decisions, and leads revenue and renewals, unlike sign-ups, which can grow without anyone getting value.",
      hints: [
        "What does a paying team actually get from this tool? Measure that, not money or sign-ups.",
        "Good North Stars count a valuable action over a time period, for example 'number of X that did Y in a week'.",
      ],
      explanation:
        "A North Star should capture the value customers receive, be measurable over a short period so the team can see change, and lead revenue rather than trail it.",
      betterThinking: "Draft it as 'number of [unit] that [valuable action] per [period]', then test it: could it rise while customers get less value? If yes, tighten the definition.",
      realWorld: "Collaboration tools commonly use 'weekly active teams' or 'teams with 3+ collaborators' because team-level adoption predicts renewal better than individual logins.",
      nextStep: "You've practised the core metrics. Funnels, cohorts and segmentation come next.",
    },
  ],
};

export const FUNNELS_RETENTION_SET: PracticeSet = {
  id: "funnels-retention",
  pathId: "product-analyst",
  title: "Funnels, cohorts & segmentation",
  skills: ["Funnel analysis", "Cohort analysis", "Advanced SQL"],
  context: "Food delivery, consumer apps, fintech and e-commerce",
  description: "Find the step that really changed, read a cohort table, locate a problem by segment and choose the right query.",
  minutes: 40,
  objectives: [
    "Separate the biggest absolute loss from the step that actually changed",
    "Read a cohort table without over-claiming",
    "Use segments to locate a problem, without assuming cause",
    "Count users, not events, in SQL",
  ],
  milestoneIds: ["pa-sql-refresher", "pa-window", "pa-cohort", "pa-funnel"],
  phaseIds: ["pa-2"],
  exercises: [
    {
      id: "fr-1",
      type: "single",
      title: "Where did orders go?",
      level: "Core",
      skill: "Funnel analysis",
      context: "Food delivery",
      scenario: "Monthly orders on a food delivery app fell from 6,832 to 6,240 even though app sessions stayed flat. Here's the funnel for both months.",
      data: [
        {
          kind: "table",
          title: "Monthly funnel",
          columns: ["Step", "Last month", "This month"],
          rows: [
            ["App sessions", "50,000", "50,000"],
            ["Menu viewed", "30,500", "30,000"],
            ["Added to cart", "12,200", "12,000"],
            ["Checkout started", "8,540", "7,800"],
            ["Order placed", "6,832", "6,240"],
          ],
        },
      ],
      question: "Which step most likely explains the decline in orders?",
      options: [
        { id: "menu", text: "Sessions → menu viewed", feedback: "This rate barely moved (61% → 60%)." },
        { id: "cart", text: "Menu viewed → added to cart", feedback: "This step loses the most people in absolute terms (18,000 this month), but its rate is unchanged at 40%. It's a big leak, not the new one." },
        { id: "checkout", text: "Added to cart → checkout started", feedback: "This rate fell from 70% to 65%, the only step that meaningfully changed." },
        { id: "order", text: "Checkout started → order placed", feedback: "This rate stayed at 80% in both months." },
      ],
      correct: "checkout",
      hints: [
        "Calculate each step's conversion rate for both months before deciding.",
        "The step that loses the most people isn't necessarily the step that changed.",
      ],
      explanation:
        "Cart → checkout fell from 70% (8,540 ÷ 12,200) to 65% (7,800 ÷ 12,000). Every other step's rate held steady, so this is where the decline came from, even though menu → cart loses far more people in absolute terms every month.",
      betterThinking: "Compare rates, not counts, across periods. A step with a large but stable loss is a long-term opportunity; a step whose rate dropped is your incident.",
      realWorld: "This exact confusion (chasing the biggest leak instead of the change) is one of the most common mistakes in funnel reviews.",
      nextStep: "Funnels show one moment. Cohorts show what happens over time. Try reading one next.",
    },
    {
      id: "fr-2",
      type: "single",
      title: "Did the new onboarding work?",
      level: "Core",
      skill: "Cohort analysis",
      context: "Consumer app",
      scenario:
        "A habit-tracking app launched a new onboarding checklist for everyone who signed up in March. It's now July, so every cohort below has at least eight weeks of data.",
      data: [
        {
          kind: "table",
          title: "Share of each signup cohort still active",
          columns: ["Signed up", "Week 1", "Week 2", "Week 4", "Week 8"],
          rows: [
            ["January", "100%", "38%", "30%", "26%"],
            ["February", "100%", "41%", "33%", "29%"],
            ["March (new onboarding)", "100%", "46%", "31%", "22%"],
          ],
        },
      ],
      question: "What's the most accurate read of this table?",
      options: [
        { id: "worked", text: "The new onboarding worked: March has the best retention.", feedback: "March is best only at week 2. By week 8 it's the worst of the three cohorts." },
        { id: "mixed", text: "Early retention improved, but week-8 retention got worse; check whether the checklist brings people back without building a lasting habit.", feedback: "Yes. You read the whole curve and turned the pattern into a question to investigate." },
        { id: "flat", text: "Retention hasn't really changed.", feedback: "Week 2 rose 5 points and week 8 fell 7 points from February. Those are real movements in opposite directions." },
        { id: "recent", text: "It's too early to say anything about March.", feedback: "The scenario says every cohort has at least eight weeks of data, so we can compare all columns." },
      ],
      correct: "mixed",
      hints: ["Compare March with February in every column, not just the first one after week 1.", "What would it mean if a change helps in week 2 but hurts by week 8?"],
      explanation:
        "March retains more users early (46% vs 41% at week 2) but fewer later (22% vs 29% at week 8). A checklist can pull people back for a few sessions without creating a habit, so the honest conclusion is mixed, with a clear question to investigate.",
      betterThinking: "Read cohort tables along the whole curve. Ask whether a change shifts the curve up everywhere, only early, or only late, because each tells a different story.",
      realWorld: "Product teams often celebrate week-1 or week-2 gains. Analysts add value by checking whether those gains last.",
      nextStep: "Next, use segments to find where a problem lives.",
    },
    {
      id: "fr-3",
      type: "multi",
      title: "Payment success fell. Where?",
      level: "Stretch",
      skill: "Funnel analysis",
      context: "Fintech",
      scenario:
        "A payments app's success rate fell from 96.0% to 92.3% month on month. You split the data by platform, then split Android by app version.",
      data: [
        {
          kind: "table",
          title: "Payment success by platform",
          columns: ["Platform", "Share of payments", "Last month", "This month"],
          rows: [
            ["Android", "60%", "95.8%", "89.6%"],
            ["iOS", "30%", "96.4%", "96.3%"],
            ["Web", "10%", "96.1%", "96.0%"],
          ],
        },
        {
          kind: "table",
          title: "Android only, by app version",
          columns: ["Version", "Share of Android payments", "Last month", "This month"],
          rows: [
            ["v7.1", "40%", "95.8%", "95.6%"],
            ["v7.2 (released this month)", "60%", "—", "85.6%"],
          ],
          note: "Last month everyone on Android used v7.1.",
        },
      ],
      question: "Select every statement the data supports.",
      options: [
        { id: "android", text: "The drop is concentrated on Android.", feedback: "Android fell 6.2 points while iOS and Web barely moved." },
        { id: "version", text: "Within Android, users on v7.2 account for the drop.", feedback: "v7.1 users are still at 95.6%; v7.2 users are at 85.6%." },
        { id: "ios", text: "iOS users are also significantly affected.", feedback: "iOS moved 0.1 points, which is noise at this level." },
        { id: "caused", text: "v7.2 caused the drop.", feedback: "It's the strongest hypothesis, but the data shows an association. Users who update quickly may differ, and other changes may have shipped at the same time. Confirm with error logs or a staged rollback." },
        { id: "overall", text: "Overall success fell by about 3.7 points.", feedback: "96.0% → 92.3% is a 3.7-point drop, which matches the weighted platform numbers." },
      ],
      correct: ["android", "version", "overall"],
      hints: [
        "Compare the size of the change in each segment, not just the levels.",
        "Be careful with words like 'caused'. What would you need to see to be sure?",
      ],
      explanation:
        "Segmenting locates the problem on Android, and specifically on v7.2. That makes v7.2 the leading hypothesis, but segmentation shows where something happens, not why. Confirm with payment error codes or by comparing users before and after they updated.",
      betterThinking: "Use segments to narrow down, then switch to a causal question: what changed for exactly these users, and how can we test that it's the cause?",
      realWorld: "Release-related payment failures are common. Good analysts find them fast and frame them carefully so engineering checks the right thing.",
      nextStep: "To build segment tables like these, your SQL has to count the right thing. Try that next.",
    },
    {
      id: "fr-4",
      type: "single",
      title: "Count the right thing",
      level: "Core",
      skill: "Advanced SQL",
      context: "E-commerce",
      scenario:
        "You need the number of users who added something to their cart at least once last week. The events table has one row per event: user_id, session_id, event_name, quantity, event_week.",
      question: "Which query answers the question?",
      options: [
        { id: "count", text: "SELECT COUNT(*) FROM events WHERE event_name = 'add_to_cart' AND event_week = 46", feedback: "This counts add-to-cart events. A user who adds five items counts five times." },
        { id: "distinct-user", text: "SELECT COUNT(DISTINCT user_id) FROM events WHERE event_name = 'add_to_cart' AND event_week = 46", feedback: "Each user counts once, however many times they added to cart." },
        { id: "distinct-session", text: "SELECT COUNT(DISTINCT session_id) FROM events WHERE event_name = 'add_to_cart' AND event_week = 46", feedback: "Closer, but this counts sessions. A user with two sessions counts twice." },
        { id: "sum", text: "SELECT SUM(quantity) FROM events WHERE event_name = 'add_to_cart' AND event_week = 46", feedback: "This adds up items, not people." },
      ],
      correct: "distinct-user",
      partial: ["distinct-session"],
      hints: ["What is the unit you're counting: events, sessions or people?", "Which function counts each value only once?"],
      explanation: "The question is about users, so count distinct user_id. COUNT(*) counts rows (events), and distinct sessions overcount users who visit more than once.",
      betterThinking: "Before writing a query, write down the unit of analysis ('one row per user'). Most wrong numbers come from counting the wrong unit.",
      realWorld: "Funnel tools quietly use 'unique users per step'. When you rebuild a funnel in SQL, matching that definition is what makes your numbers agree with the dashboard.",
      nextStep: "You can now find what changed and where. Next: design and read experiments.",
    },
  ],
};

export const EXPERIMENTS_SET: PracticeSet = {
  id: "experiments-storytelling",
  pathId: "product-analyst",
  title: "Experiments & recommendations",
  skills: ["Experimentation", "Product storytelling"],
  context: "E-commerce, SaaS and food delivery",
  description: "Write a testable hypothesis, read A/B results honestly, spot unreliable tests and summarise findings for a decision-maker.",
  minutes: 45,
  objectives: [
    "Turn an observation into a testable hypothesis",
    "Decide ship, stop or keep running from a test result",
    "Spot common reasons a test can't be trusted",
    "Write a short, decision-ready summary",
  ],
  milestoneIds: ["pa-ab", "pa-finish-project", "pa-case-study"],
  phaseIds: ["pa-3", "pa-4"],
  exercises: [
    {
      id: "ex-1",
      type: "structured",
      title: "Write a testable hypothesis",
      level: "Core",
      skill: "Experimentation",
      context: "E-commerce",
      scenario:
        "Six weeks ago an online electronics store made account creation mandatory before checkout. Since then, checkout completion on mobile web has fallen from 52% to 44%. Desktop is unchanged.",
      question: "Fill in a hypothesis the team could test.",
      fields: [
        {
          id: "hypothesis",
          label: "Hypothesis",
          placeholder: "We believe that… because…",
          rubric: [
            { id: "cause", label: "Names the likely cause (mandatory account step)", signals: ["account", "sign up", "signup", "sign-up", "register", "login", "log in", "guest"] },
            { id: "effect", label: "States the expected effect", signals: ["increase", "improve", "raise", "recover", "more people", "fewer", "reduce abandon", "complete"] },
            { id: "because", label: "Gives a reason", signals: ["because", "since", "friction", "extra step", "effort", "slow"] },
          ],
        },
        {
          id: "metric",
          label: "Primary metric",
          placeholder: "We'll measure…",
          rubric: [{ id: "metric", label: "Uses checkout completion (or abandonment) on mobile web", signals: ["checkout completion", "completion rate", "abandon", "checkout conversion", "conversion", "complete checkout"] }],
        },
        {
          id: "test",
          label: "How you'd test it",
          placeholder: "We'll run…",
          rubric: [
            { id: "design", label: "Uses a controlled test (A/B, random split)", signals: ["a/b", "ab test", "experiment", "random", "split", "control", "variant"] },
            { id: "change", label: "Describes the change being tested (e.g. guest checkout)", signals: ["guest", "optional account", "skip account", "after purchase", "remove"] },
          ],
        },
      ],
      minWords: 6,
      modelAnswer: {
        hypothesis: "We believe making account creation optional (guest checkout) on mobile web will raise checkout completion, because typing account details on a phone adds friction at the moment people are ready to pay.",
        metric: "Mobile web checkout completion rate (orders ÷ checkouts started), with average order value as a guardrail.",
        test: "A/B test on mobile web: control keeps the mandatory account step; variant offers guest checkout with an option to create an account after purchase. Randomise by user and run for at least two full weeks.",
      },
      hints: ["A good hypothesis names a change, the effect you expect, and why.", "The decline is mobile-only and started with the account step. What would you change, and how would you know it helped?"],
      explanation:
        "A testable hypothesis links a specific change to a measurable effect with a reason. Here the timing and the mobile-only drop point to the mandatory account step, and guest checkout is the natural change to test.",
      betterThinking: "Use the template 'We believe [change] will [effect on metric] because [reason]. We'll know by [test design].' It forces you to be specific.",
      realWorld: "Guest checkout tests are classic in e-commerce, and they often include a guardrail such as repeat purchase rate, because accounts help retention.",
      nextStep: "Next, read a test result and decide what to do with it.",
    },
    {
      id: "ex-2",
      type: "single",
      title: "Ship, stop or keep running?",
      level: "Stretch",
      skill: "Experimentation",
      context: "SaaS",
      scenario:
        "A SaaS company tested a redesigned pricing page. The test was planned for four weeks to reach its sample size. After two weeks the variant looked better, so the team asks you to call it.",
      data: [
        {
          kind: "table",
          title: "Trial-to-paid conversion after 2 of 4 planned weeks",
          columns: ["Group", "Trials", "Converted", "Rate"],
          rows: [
            ["Control", "12,000", "492", "4.1%"],
            ["Variant", "12,100", "557", "4.6%"],
          ],
        },
        { kind: "notes", items: ["Difference: +0.5 points", "95% confidence interval for the difference: −0.1 to +1.1 points"] },
      ],
      question: "What should the team do?",
      options: [
        { id: "ship", text: "Ship the variant: it's ahead by half a point.", feedback: "The interval includes zero, and the test is only halfway to its planned sample. Ending a test when it looks good inflates false wins." },
        { id: "stop", text: "Stop the test: the variant didn't win.", feedback: "The result isn't conclusive either way. The variant may well be better; we just can't tell yet." },
        { id: "continue", text: "Keep it running to the planned four weeks, then decide.", feedback: "The interval still includes zero and the planned sample hasn't been reached. Finishing as planned protects against false positives." },
        { id: "half", text: "Ship it to half of visitors as a compromise.", feedback: "That's just continuing the test without calling it one, and it avoids making a decision." },
      ],
      correct: "continue",
      hints: ["Look at the confidence interval. Does it include zero?", "Why do teams decide the test length before starting?"],
      explanation:
        "The confidence interval (−0.1 to +1.1 points) includes zero, so the data is consistent with no effect. The test was also stopped halfway, at a moment it happened to look good. Finishing the planned duration is the honest call.",
      betterThinking: "Decide the sample size and duration before a test starts, and judge results against that plan, not by checking until something looks good.",
      realWorld: "'Peeking' is one of the most common ways teams ship changes that later turn out to do nothing.",
      nextStep: "Next, spot the other reasons a test result might not be trustworthy.",
    },
    {
      id: "ex-3",
      type: "multi",
      title: "Can we trust this test?",
      level: "Stretch",
      skill: "Experimentation",
      context: "Food delivery",
      scenario:
        "A food delivery app tested lowering the free-delivery threshold. Users were meant to be split 50/50. The team looked at results every day and shared a dashboard with 15 metrics.",
      data: [
        {
          kind: "metrics",
          title: "Test summary",
          items: [
            { label: "Users in control", value: "50,200" },
            { label: "Users in variant", value: "46,100" },
            { label: "Orders per user (primary)", value: "+3.0%" },
            { label: "Secondary metrics significant", value: "1 of 14" },
          ],
        },
      ],
      question: "Select every reason to be cautious before acting on this result.",
      options: [
        { id: "srm", text: "The groups are unevenly sized for a 50/50 split.", feedback: "50,200 vs 46,100 is far from 50/50 at this scale. A sample ratio mismatch often means the split or the tracking is broken." },
        { id: "peeking", text: "Results were checked every day.", feedback: "Checking daily and acting when it looks good raises the chance of a false win." },
        { id: "multiple", text: "One significant result out of 14 secondary metrics may be chance.", feedback: "With 14 metrics at a 5% threshold, roughly one 'significant' result is expected by luck alone." },
        { id: "metric", text: "Orders per user is the wrong primary metric.", feedback: "Orders per user is a sensible primary metric for a delivery-fee change." },
        { id: "size", text: "The test has too many users to be reliable.", feedback: "More users makes a test more reliable, not less." },
      ],
      correct: ["srm", "peeking", "multiple"],
      hints: ["Start with the group sizes. What did the team intend?", "If you look at enough metrics, how many will look 'significant' by chance?"],
      explanation:
        "Three warning signs: a sample ratio mismatch (the split isn't 50/50, so something is broken), peeking (daily checks inflate false positives) and multiple comparisons (1 of 14 is about what chance predicts). Fix the split before trusting any result.",
      betterThinking: "Check validity before results: is the split right, was the duration fixed, and is there one primary metric? Only then read the numbers.",
      realWorld: "Many experimentation platforms now automatically flag sample ratio mismatches because they're so common and so damaging.",
      nextStep: "Last one: turn findings into a short summary a decision-maker can act on.",
    },
    {
      id: "ex-4",
      type: "text",
      title: "Summarise for the head of product",
      level: "Stretch",
      skill: "Product storytelling",
      context: "Food delivery",
      scenario:
        "You've finished an analysis. Completed orders are down 13% over four weeks while app sessions rose 5%. Checkout → payment conversion fell from 80% to 66%. The drop is only on Android (80% → 55%); iOS and web are unchanged. It started the week Android v5.2 shipped a new payment page.",
      question: "Write a 3–4 sentence summary for the head of product, who has two minutes.",
      placeholder: "Start with what matters most…",
      minWords: 35,
      rubric: [
        { id: "impact", label: "Leads with the business impact (orders down ~13%)", signals: ["13", "orders", "fewer orders", "order decline", "orders fell", "orders down"] },
        { id: "where", label: "Says where it happens (checkout → payment)", signals: ["payment", "checkout"] },
        { id: "segment", label: "Names the segment (Android only)", signals: ["android"] },
        { id: "cause", label: "Frames the cause as a likely explanation, not a proven fact", signals: ["likely", "suggest", "appears", "coincid", "hypothes", "probably", "may", "points to", "v5.2", "5.2", "release"] },
        { id: "action", label: "Recommends an action and what to measure", signals: ["fix", "roll back", "rollback", "revert", "investigate", "hotfix", "recommend", "monitor", "measure", "track"] },
      ],
      modelAnswer:
        "Completed orders are down 13% over the last four weeks even though sessions rose 5%. The loss is at payment: checkout-to-payment conversion fell from 80% to 66%, entirely on Android (80% → 55%), while iOS and web are unchanged. The timing points to the new payment page in Android v5.2, though we should confirm with payment error logs. I recommend fixing or rolling back the v5.2 payment page and tracking Android checkout-to-payment conversion daily until it's back near 80%.",
      hints: ["Decision-makers want the 'so what' first. What happened to the business?", "Then: where, for whom, the likely reason (carefully worded), and what you'd do."],
      explanation:
        "A strong summary leads with impact, locates the problem precisely, separates evidence from hypothesis, and ends with a clear recommendation and how success will be measured.",
      betterThinking: "Use 'what happened → where → likely why → what we should do → how we'll know' as your five sentences. Cut everything else.",
      realWorld: "This is the shape of the first paragraph of most analytics write-ups that actually change decisions.",
      nextStep: "You've practised the full loop. Put it to work in your funnel project.",
    },
  ],
};

export const PRODUCT_ANALYST_PRACTICE: PracticeSet[] = [PRODUCT_METRICS_SET, FUNNELS_RETENTION_SET, EXPERIMENTS_SET];
