import type { MilestoneContent } from "@/domain/types";

/**
 * Mock learning content for the Product Analyst roadmap.
 * Resources are named, typed and timed but carry no URLs (external links come later).
 */
export const PRODUCT_ANALYST_MILESTONES: MilestoneContent[] = [
  /* ---------- Getting ready: SQL foundations ---------- */
  {
    id: "pa-sql-select",
    summary: "Read data out of a table and narrow it down to exactly the rows you need.",
    whyItMatters: "Every product question starts by pulling the right rows. If this is quick, you spend your time on the analysis, not the query.",
    objectives: ["Select the columns you need from a table", "Filter rows with WHERE, including dates and text", "Sort and limit results to sanity-check data"],
    concepts: [
      { name: "SELECT", explanation: "Chooses which columns come back.", example: "SELECT user_id, signup_date FROM users returns just two columns, not the whole table." },
      { name: "WHERE", explanation: "Keeps only the rows that match a condition.", example: "WHERE platform = 'android' AND signup_date >= '2026-01-01' finds this year's Android signups." },
      { name: "ORDER BY & LIMIT", explanation: "Sorts the result and shows only the first rows. Great for checking data quickly.", example: "ORDER BY created_at DESC LIMIT 10 shows the ten most recent orders." },
    ],
    resources: [
      { id: "sqlbolt-1", title: "SQLBolt lessons 1–4", type: "Interactive", source: "SQLBolt", description: "Short, hands-on lessons on SELECT, filtering and sorting.", minutes: 60 },
      { id: "coach-select", title: "Walk through a query with your coach", type: "Coach session", source: "Your coach", description: "Your coach explains each part of a query using a food delivery orders table.", minutes: 20 },
    ],
    practice: { title: "Find last week's Android orders", description: "Write a query that returns order id, user and amount for Android orders from the last 7 days, newest first.", minutes: 20 },
    criteria: ["Choose columns with SELECT", "Filter rows with WHERE", "Sort and limit results"],
    coach: {
      simpler: "Think of a table as a spreadsheet. SELECT picks the columns, WHERE hides the rows you don't want, and ORDER BY sorts what's left.",
      example: "To find big orders this week: SELECT order_id, amount FROM orders WHERE amount > 500 AND created_at >= '2026-11-14' ORDER BY amount DESC.",
      career: "Product analysts answer questions like 'how many Android users ordered last week?' dozens of times a week. Fast, correct filtering is the foundation.",
    },
    skills: ["SQL fundamentals"],
  },
  {
    id: "pa-sql-group",
    summary: "Summarise lots of rows into counts, totals and averages per group.",
    whyItMatters: "Metrics are aggregates. Daily active users, conversion rate and average order value are all GROUP BY queries underneath.",
    objectives: ["Count, sum and average with aggregate functions", "Group results by a column such as day or platform", "Filter groups with HAVING"],
    concepts: [
      { name: "Aggregates", explanation: "COUNT, SUM and AVG turn many rows into one number.", example: "COUNT(DISTINCT user_id) counts unique users, not rows." },
      { name: "GROUP BY", explanation: "Calculates the aggregate separately for each group.", example: "GROUP BY platform gives one row each for Android and iOS." },
      { name: "HAVING", explanation: "Filters groups after they're aggregated (WHERE filters rows before).", example: "HAVING COUNT(*) > 100 keeps only cities with more than 100 orders." },
    ],
    resources: [
      { id: "sqlbolt-2", title: "SQLBolt lessons 10–12", type: "Interactive", source: "SQLBolt", description: "Aggregates and GROUP BY with instant feedback.", minutes: 45 },
      { id: "mode-agg", title: "Aggregate functions", type: "Guide", source: "Mode SQL Tutorial", description: "A clear written walkthrough of COUNT, SUM, AVG and GROUP BY.", minutes: 40 },
    ],
    practice: { title: "Orders per platform per day", description: "Write a query that returns the number of orders and unique users per platform for each day of last week.", minutes: 25 },
    criteria: ["Use COUNT, SUM and AVG", "Group results with GROUP BY", "Filter groups with HAVING"],
    coach: {
      simpler: "GROUP BY sorts rows into piles, then COUNT or SUM tells you something about each pile.",
      example: "SELECT city, COUNT(*) AS orders FROM orders GROUP BY city HAVING COUNT(*) > 100 lists busy cities and their order counts.",
      career: "Almost every metric you'll report as a product analyst is a grouped aggregate. It's also a classic interview question.",
    },
    skills: ["SQL fundamentals"],
  },
  {
    id: "pa-sql-joins",
    summary: "Combine tables safely, without accidentally duplicating rows.",
    whyItMatters: "User data and event data live in different tables. Joining them correctly is how you connect who someone is with what they did.",
    objectives: ["Join two tables on a key", "Choose between INNER and LEFT joins", "Spot and fix duplicate rows after a join"],
    concepts: [
      { name: "Join keys", explanation: "A join matches rows that share a value, usually an id.", example: "orders.user_id = users.user_id connects each order to its customer.", illustration: "join" },
      { name: "INNER vs LEFT", explanation: "INNER keeps only matches; LEFT keeps every row from the first table.", example: "LEFT JOIN users to orders to include users who never ordered." },
      { name: "Fan-out", explanation: "If the key isn't unique on one side, rows multiply and counts get too big.", example: "Joining users to all their events makes one row per event, so COUNT(*) is no longer a user count." },
    ],
    resources: [
      { id: "sqlbolt-3", title: "SQLBolt lessons 6–8", type: "Interactive", source: "SQLBolt", description: "INNER and OUTER joins with small example tables.", minutes: 45 },
      { id: "coach-joins", title: "Spot the join bug", type: "Coach session", source: "Your coach", description: "Your coach shows a query with a hidden fan-out and helps you find it.", minutes: 15 },
    ],
    practice: { title: "Users who never ordered", description: "Use a LEFT JOIN to list users who signed up last month but haven't placed an order.", minutes: 20 },
    criteria: ["Join two tables on a key", "Choose INNER or LEFT deliberately", "Explain why a count can be too big after a join"],
    coach: {
      simpler: "A join lines up two lists using a shared id, like matching names on two guest lists.",
      example: "If one user has 5 orders, joining users to orders gives 5 rows for that user. Count DISTINCT user_id if you want users.",
      career: "Most wrong numbers in analytics come from joins. Getting this right makes your analysis trustworthy.",
    },
    skills: ["SQL fundamentals"],
  },

  /* ---------- Phase: Product metrics ---------- */
  {
    id: "pa-metrics-for",
    summary: "What product metrics are, and why teams obsess over a few of them.",
    whyItMatters: "Product teams make decisions through metrics. Knowing what each one is for is how your analysis starts influencing those decisions.",
    objectives: ["Explain the difference between a metric and a report", "Describe how teams use metrics to make decisions", "Recognise a vanity metric"],
    concepts: [
      { name: "Metric vs report", explanation: "A report lists numbers; a metric is a number a team commits to moving.", example: "'Orders per day' is a report line. 'Share of new users who order within 7 days' is a metric someone owns." },
      { name: "Vanity metrics", explanation: "Numbers that look good but don't guide a decision.", example: "Total app downloads only goes up. It says little about whether people get value." },
      { name: "Leading vs lagging", explanation: "Leading metrics move early; lagging metrics confirm results later.", example: "First-week orders lead; monthly revenue lags." },
    ],
    resources: [
      { id: "ns-ch1", title: "The North Star Playbook, chapter 1", type: "Guide", source: "Amplitude", description: "A short, practical introduction to why product teams pick a few key metrics.", minutes: 30 },
      { id: "coach-metrics", title: "Metrics at your company", type: "Coach session", source: "Your coach", description: "Your coach helps you map the reports you already build to the metrics behind them.", minutes: 20 },
    ],
    practice: { title: "Sort the metrics", description: "Look at ten numbers from a food delivery app and decide which are vanity metrics and which could guide a decision.", minutes: 15 },
    criteria: ["What a product metric is", "Why teams pick a few metrics", "How to spot a vanity metric"],
    coach: {
      simpler: "A metric is a number a team uses to decide what to do next. If it can't change a decision, it's just a report.",
      example: "A food app team watches 'first order within 7 days'. If it drops, they look at onboarding. Total downloads wouldn't tell them that.",
      career: "Moving from reporting numbers to choosing the right ones is exactly the shift from data analyst to product analyst.",
    },
    skills: ["Product metrics"],
  },
  {
    id: "pa-activation",
    summary: "How to define activation and conversion so they reflect real value.",
    whyItMatters: "Activation is usually the first metric a product analyst is asked about, and conversion is how every funnel is measured.",
    objectives: ["Define activation as first real value", "Calculate step-to-step conversion", "Add a time window to make a metric measurable"],
    concepts: [
      { name: "Activation", explanation: "The first moment a new user gets real value, not just signs up.", example: "For a food app, a delivered first order is activation. Opening the app isn't.", illustration: "funnel" },
      { name: "Conversion", explanation: "The share of users who move from one step to the next.", example: "If 1,000 users add to cart and 370 check out, cart-to-checkout conversion is 37%." },
      { name: "Time windows", explanation: "A metric needs a deadline to be comparable.", example: "'First order within 7 days of signup' can be tracked week by week." },
    ],
    resources: [
      { id: "ns-activation", title: "Defining activation", type: "Guide", source: "Amplitude North Star Playbook", description: "How teams pick an activation moment that reflects value.", minutes: 30 },
      { id: "lenny-activation", title: "Podcast episode on activation metrics", type: "Video", source: "Lenny's Podcast", description: "Product leaders talk through how they chose their activation metrics.", minutes: 50 },
    ],
    practice: { title: "Choose the activation moment", description: "Given a five-step food delivery funnel, pick the activation step and defend it in two sentences.", minutes: 25, practiceSetId: "product-metrics" },
    criteria: ["What activation means", "How to calculate conversion between steps", "Why a time window matters"],
    coach: {
      simpler: "Activation is the 'aha' moment: the first time someone gets what they came for. Conversion is how many people make it from one step to the next.",
      example: "100 users open the app, 46 add to cart, 14 order. Activation is the 14 who ordered. Cart-to-order conversion is 14 ÷ 46 ≈ 30%.",
      career: "Defining activation well is a judgement call teams trust analysts to make. It's a strong interview topic too.",
    },
    skills: ["Product metrics"],
  },
  {
    id: "pa-fundamentals",
    summary: "The core metrics product teams use, and how they fit together.",
    whyItMatters: "Understanding how product teams measure success means your analysis answers the questions they actually care about.",
    objectives: ["Explain activation, retention, conversion and engagement", "Show how they relate in a simple metric tree", "Pick the right metric for a product question"],
    concepts: [
      { name: "Activation", explanation: "The first moment a new user gets real value from the product.", example: "First order delivered within 7 days of signup." },
      { name: "Retention", explanation: "Whether people come back over time, usually measured by cohort.", example: "Share of users who order again in their second month.", illustration: "cohort" },
      { name: "Conversion", explanation: "The share of users who move from one step to the next.", example: "Checkout started → order completed." },
      { name: "Engagement", explanation: "How often and how deeply people use the product.", example: "Orders per active user per month." },
      { name: "North Star", explanation: "The one metric that best captures the value customers get.", example: "Weekly orders delivered on time.", illustration: "metricTree" },
    ],
    resources: [
      { id: "ns-ch1-3", title: "The North Star Playbook, chapters 1–3", type: "Guide", source: "Amplitude", description: "Written for product teams; chapter 2 maps neatly onto the food delivery exercise.", minutes: 45 },
      { id: "lenny-ns", title: "Podcast episode on activation metrics", type: "Video", source: "Lenny's Podcast", description: "An alternative if you prefer listening.", minutes: 50 },
      { id: "coach-fundamentals", title: "Talk it through", type: "Coach session", source: "Your coach", description: "Your coach explains each metric with examples from your own work.", minutes: 20 },
    ],
    practice: { title: "Identify the activation metric for a food delivery app", description: "Two short scenarios: pick the activation moment, then the best first question for a funnel drop.", minutes: 25, practiceSetId: "product-metrics" },
    criteria: ["What a metric measures", "Why it matters to the business", "How you would measure it", "What decision it could inform"],
    coach: {
      simpler: "Activation is getting value once, retention is coming back, conversion is moving between steps, and engagement is how much people use it. The North Star is the one number that sums it up.",
      example: "Your weekly orders report already tracks a conversion metric. Try adding one line: the share of new customers who order again within 14 days. That's retention.",
      career: "These four metrics come up in nearly every product analyst interview and every product review meeting.",
    },
    skills: ["Product metrics"],
  },
  {
    id: "pa-north-star",
    summary: "Choose one metric that captures the value customers get.",
    whyItMatters: "A North Star aligns a whole team. Proposing a good one shows you think like the product, not just the data.",
    objectives: ["Explain what makes a good North Star", "Break it into input metrics a team can move", "Avoid North Stars that can be gamed"],
    concepts: [
      { name: "Good North Stars", explanation: "Reflect customer value, lead revenue, and can be influenced by the team.", example: "'Weekly orders delivered on time' beats 'monthly revenue' for a delivery app.", illustration: "metricTree" },
      { name: "Input metrics", explanation: "The smaller numbers that drive the North Star.", example: "New user activation, repeat order rate and on-time delivery rate." },
      { name: "Gaming", explanation: "A metric that can rise without real value is risky.", example: "'Sessions' can rise from annoying notifications without more orders." },
    ],
    resources: [
      { id: "ns-ch4", title: "The North Star Playbook, chapters 4–5", type: "Guide", source: "Amplitude", description: "Worked examples of North Stars and their input metrics.", minutes: 45 },
      { id: "coach-ns", title: "Draft a North Star with your coach", type: "Coach session", source: "Your coach", description: "Your coach reviews your draft North Star and its inputs.", minutes: 20 },
    ],
    practice: { title: "A North Star for a fitness app", description: "Propose a North Star and three input metrics for a subscription fitness app, then name one way it could be gamed.", minutes: 25 },
    criteria: ["What makes a good North Star", "How input metrics drive it", "How a metric can be gamed"],
    coach: {
      simpler: "The North Star is the team's main scoreboard. Input metrics are the plays that move the score.",
      example: "Spotify-style apps often use 'time spent listening'. Inputs: new listeners, playlists saved, days listened per week.",
      career: "Being able to propose and challenge a North Star is a sign of senior product thinking, and it impresses in interviews.",
    },
    skills: ["Product metrics"],
  },

  /* ---------- Phase: SQL & cohort analysis ---------- */
  {
    id: "pa-sql-refresher",
    summary: "A quick refresher on joins and aggregates before the advanced work.",
    whyItMatters: "Window functions and cohorts build directly on joins and GROUP BY. A short refresher prevents confusing bugs later.",
    objectives: ["Write a grouped aggregate from memory", "Join two tables without duplicates"],
    concepts: [
      { name: "GROUP BY", explanation: "Summarises rows per group.", example: "Orders per city per week." },
      { name: "Joins", explanation: "Combine tables on a shared key.", example: "Orders joined to users on user_id.", illustration: "join" },
    ],
    resources: [
      { id: "sqlbolt-refresh", title: "SQLBolt review lessons", type: "Interactive", source: "SQLBolt", description: "A fast refresher on the essentials.", minutes: 45 },
      { id: "coach-refresh", title: "Five-minute warm-up", type: "Coach session", source: "Your coach", description: "Your coach gives you three quick queries to check you're ready.", minutes: 15 },
    ],
    practice: { title: "Warm-up queries", description: "Three short queries on the funnel dataset: counts per day, users per platform, and orders per user.", minutes: 30 },
    criteria: ["Write a GROUP BY query", "Write a join without duplicates"],
    coach: {
      simpler: "This is a warm-up: group rows to count them, and join tables to connect users to what they did.",
      example: "SELECT platform, COUNT(DISTINCT user_id) FROM events GROUP BY platform.",
      career: "Clean basics make the advanced SQL in this phase much easier, and interviewers often start with these.",
    },
    skills: ["SQL fundamentals"],
  },
  {
    id: "pa-window",
    summary: "Calculate across rows without collapsing them: rankings, running totals and 'previous' values.",
    whyItMatters: "Window functions unlock cohorts, retention and 'first time' questions, which are the heart of product analytics.",
    objectives: ["Use ROW_NUMBER to find a user's first event", "Compute running totals with SUM OVER", "Use LAG to compare with the previous row"],
    concepts: [
      { name: "OVER", explanation: "Calculates across related rows but keeps every row (unlike GROUP BY).", example: "COUNT(*) OVER (PARTITION BY user_id) shows each user's total next to every event." },
      { name: "ROW_NUMBER", explanation: "Numbers rows within a group in a chosen order.", example: "ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at) = 1 finds each user's first order." },
      { name: "LAG", explanation: "Looks at the previous row in the group.", example: "Days since a user's previous order: created_at − LAG(created_at)." },
    ],
    resources: [
      { id: "mode-window", title: "Window functions", type: "Guide", source: "Mode SQL Tutorial, advanced section", description: "Clear examples of OVER, ROW_NUMBER and LAG.", minutes: 60 },
      { id: "coach-window", title: "Three window-function drills", type: "Coach session", source: "Your coach", description: "Drills using the same events data as your project.", minutes: 20 },
    ],
    practice: { title: "First and repeat orders", description: "Use ROW_NUMBER to label each user's first order, then count how many users placed a second order within 14 days.", minutes: 40 },
    criteria: ["How OVER differs from GROUP BY", "Find a first event with ROW_NUMBER", "Compare rows with LAG"],
    coach: {
      simpler: "Window functions do maths across a group of rows but leave every row in place, so you can see 'this order' and 'this user's first order' side by side.",
      example: "To find each user's first order: ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at) and keep rows where it equals 1.",
      career: "Window functions are where SQL interviews for product analyst roles usually get hard. Comfort here sets you apart.",
    },
    skills: ["Advanced SQL"],
  },
  {
    id: "pa-cohort",
    summary: "Build a weekly retention cohort table from raw events.",
    whyItMatters: "Cohorts show whether users stick around, and whether product changes help. It's the most common product analyst interview task.",
    objectives: ["Group users into cohorts by signup week", "Measure the share active in each later week", "Read a cohort table and spot improvement"],
    concepts: [
      { name: "Cohort", explanation: "A group of users who started in the same period.", example: "Everyone who signed up in the first week of March.", illustration: "cohort" },
      { name: "Retention curve", explanation: "How the share of a cohort still active falls over time.", example: "Week 1: 100%, week 2: 42%, week 4: 28%, then flattening." },
      { name: "Reading the table", explanation: "Compare rows to see if newer cohorts retain better.", example: "If March cohorts hold 35% at week 4 vs 28% in January, something improved." },
    ],
    resources: [
      { id: "cohort-guide", title: "Cohort analysis in SQL", type: "Guide", source: "Mode SQL Tutorial", description: "Step-by-step build of a retention cohort table.", minutes: 60 },
      { id: "coach-cohort", title: "Read a cohort table together", type: "Coach session", source: "Your coach", description: "Your coach walks you through interpreting a real-style cohort table.", minutes: 20 },
    ],
    practice: { title: "Build a retention cohort", description: "From a sample events table, build a weekly cohort table for the last eight signup weeks.", minutes: 60 },
    criteria: ["What a cohort is", "How to build a cohort table in SQL", "How to tell if retention improved"],
    coach: {
      simpler: "Put users in groups by when they joined, then check what share of each group is still around each week after.",
      example: "Row: users who joined in week 10. Columns: % active in week 1, 2, 3, 4. Each new row is a newer group.",
      career: "Cohort tables are how product teams judge whether a launch worked. You'll build them often.",
    },
    skills: ["Cohort analysis", "Advanced SQL"],
  },

  /* ---------- Phase: Funnels & experimentation ---------- */
  {
    id: "pa-funnel",
    summary: "Build a funnel, measure each step and find where users drop off.",
    whyItMatters: "Finding the biggest drop and explaining it is the core of product analytics work.",
    objectives: ["Define funnel steps from events", "Calculate step and overall conversion", "Segment a funnel to locate a problem"],
    concepts: [
      { name: "Funnel steps", explanation: "Ordered events a user must pass through.", example: "App opened → restaurant viewed → added to cart → checkout → order.", illustration: "funnel" },
      { name: "Biggest drop", explanation: "The step with the largest share lost is usually the best place to look.", example: "If 63% of carts never reach checkout, that step matters most." },
      { name: "Segmentation", explanation: "Split the funnel by platform, city or channel to find where the drop happens.", example: "Android drops twice as much at checkout, which points to a bug or design issue." },
    ],
    resources: [
      { id: "mixpanel-funnels", title: "Funnel analysis", type: "Guide", source: "Mixpanel docs", description: "How funnels are defined and read in a product analytics tool.", minutes: 40 },
      { id: "coach-funnel", title: "Funnel drill with your coach", type: "Coach session", source: "Your coach", description: "Your coach gives you funnel numbers and asks what you'd investigate.", minutes: 20 },
    ],
    practice: { title: "Find the biggest drop", description: "Calculate conversion for a five-step funnel and say which step you'd investigate first, and why.", minutes: 30 },
    criteria: ["How to define funnel steps", "How to calculate step conversion", "How segmenting helps find the cause"],
    coach: {
      simpler: "A funnel counts how many people make it through each step. The step where the most people give up is where you look first.",
      example: "100 open → 71 view → 46 add to cart → 17 checkout → 14 order. The cart-to-checkout step loses 63% of carts.",
      career: "Funnels are the most common analysis product analysts do. Your funnel project uses exactly this.",
    },
    skills: ["Funnel analysis"],
  },
  {
    id: "pa-ab",
    summary: "Read an A/B test result and decide whether to ship, stop or rerun.",
    whyItMatters: "Teams test changes before shipping. Knowing when a result is trustworthy is a key product analyst responsibility.",
    objectives: ["Explain control, variant and the metric being tested", "Read a result with its confidence interval", "Spot common reasons a test can't be trusted"],
    concepts: [
      { name: "Control vs variant", explanation: "Users are randomly split; only the variant sees the change.", example: "Variant shows delivery fees in the cart; control shows them at checkout." },
      { name: "Significance", explanation: "Whether the difference is likely real rather than noise.", example: "+2.1% conversion with an interval of −0.5% to +4.7% isn't conclusive." },
      { name: "Pitfalls", explanation: "Stopping early, too many metrics, or uneven groups can mislead.", example: "Checking every day and stopping when it looks good inflates false wins." },
    ],
    resources: [
      { id: "toce-1-3", title: "Trustworthy Online Controlled Experiments, chapters 1–3", type: "Book", source: "Kohavi, Tang & Xu", description: "The standard reference on running and reading experiments.", minutes: 120 },
      { id: "coach-ab", title: "Three test readouts", type: "Coach session", source: "Your coach", description: "Your coach shows three results and you decide ship, stop or rerun.", minutes: 25 },
    ],
    practice: { title: "Ship, stop or rerun", description: "Read three A/B test summaries and make a call on each, with one sentence of reasoning.", minutes: 30 },
    criteria: ["What control and variant mean", "How to read a confidence interval", "Two reasons a test result might not be trustworthy"],
    coach: {
      simpler: "An A/B test shows two versions to similar groups. If the difference is bigger than random noise, the change probably caused it.",
      example: "Variant conversion 14.6% vs control 14.0%, interval −0.2% to +1.4%: promising but not proven. Rerun with more users.",
      career: "Product teams rely on analysts to say whether a test result is real. Getting this right saves teams from shipping noise.",
    },
    skills: ["Experimentation"],
  },

  /* ---------- Phase: Portfolio ---------- */
  {
    id: "pa-finish-project",
    summary: "Finish your onboarding funnel project with clear recommendations.",
    whyItMatters: "A finished project is evidence. It turns the skills on your roadmap into something employers can see.",
    objectives: ["Rank the drop-offs and their likely causes", "Recommend three changes a team could test", "Say how you'd measure each change"],
    concepts: [
      { name: "From finding to recommendation", explanation: "Each insight should lead to a change someone could make.", example: "Fees appear late → show fees in the cart → measure cart-to-checkout rate." },
      { name: "Measurable changes", explanation: "Every recommendation needs a metric and a direction.", example: "Expect cart-to-checkout to rise from 37% to 42%." },
    ],
    resources: [
      { id: "coach-reco", title: "Review your recommendations", type: "Coach session", source: "Your coach", description: "Your coach checks each recommendation has a clear metric.", minutes: 30 },
    ],
    practice: { title: "Write three recommendations", description: "For your top drop-off, write three testable changes and the metric for each.", minutes: 60 },
    criteria: ["The biggest drop-offs and why", "Three changes you'd test", "How you'd measure each one"],
    coach: {
      simpler: "Finish the story: here's the problem, here's why I think it happens, here's what I'd try, and here's how we'd know it worked.",
      example: "'63% of carts never reach checkout, worse on Android. Show fees in the cart and fix the Android address step. Track cart-to-checkout rate.'",
      career: "This is the project you'll talk about in interviews. A clear recommendation is what makes it memorable.",
    },
    skills: ["Product storytelling"],
  },
  {
    id: "pa-case-study",
    summary: "Turn your project into a two-page case study you can share.",
    whyItMatters: "Employers hire on evidence. One clear case study beats a list of courses.",
    objectives: ["Structure a case study: question, data, findings, recommendation", "Write for a non-technical reader", "Be upfront that the data is a sample dataset"],
    concepts: [
      { name: "Structure", explanation: "Question, data, what I found, what I'd do, how I'd measure it.", example: "Five short sections, two pages total." },
      { name: "Honesty", explanation: "Say clearly that it's a practice project on sample data.", example: "'Using a sample dataset of 12,400 users…'" },
    ],
    resources: [
      { id: "coach-case", title: "Case study template", type: "Coach session", source: "Your coach", description: "Your coach walks you through a proven case study template.", minutes: 30 },
      { id: "public-cases", title: "Two public product analytics case studies", type: "Guide", source: "Your coach's reading list", description: "Read two examples to see the level of detail that works.", minutes: 40 },
    ],
    practice: { title: "Present in five minutes", description: "Explain your findings to your coach as if presenting to a product team.", minutes: 20 },
    criteria: ["The question and why it matters", "What you found", "What you'd do and how you'd measure it"],
    coach: {
      simpler: "A case study tells the story of your project: the question, what you did, what you found and what you'd do next.",
      example: "Title: 'Why 63% of carts never reach checkout'. Then five short sections, ending with the metrics you'd track.",
      career: "This becomes your portfolio piece, a resume bullet and an interview story, all from one project.",
    },
    skills: ["Product storytelling"],
  },
];
