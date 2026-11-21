import type { MilestoneContent } from "@/domain/types";

/**
 * Mock content for where Business Analyst and Data Scientist roadmaps begin
 * (foundations + first phase). Later milestones use the phase-based fallback in ./index.
 */
export const OTHER_PATH_MILESTONES: MilestoneContent[] = [
  /* ---------- Business Analyst ---------- */
  {
    id: "ba-xl-formulas",
    summary: "The spreadsheet tools business analysts use every day: lookups, pivots and clean formulas.",
    whyItMatters: "Most business analysis still lives in spreadsheets. Clean, traceable formulas make your numbers easy to trust.",
    objectives: ["Look up values across sheets", "Summarise data with a pivot table", "Write formulas someone else can follow"],
    concepts: [
      { name: "Lookups", explanation: "Pull a value from another table using a key.", example: "XLOOKUP the city name for each order using the store id." },
      { name: "Pivot tables", explanation: "Summarise rows by category in seconds.", example: "Revenue by city by month." },
      { name: "Readable formulas", explanation: "Named ranges and one step per column make models auditable.", example: "A column for 'fee per order' instead of a nested 200-character formula." },
    ],
    resources: [
      { id: "excel-course-1", title: "Excel Skills for Business, week 1", type: "Course", source: "Coursera (audit for free)", description: "Lookups, references and clean formula habits.", minutes: 90 },
      { id: "coach-xl", title: "Clean up a messy sheet", type: "Coach session", source: "Your coach", description: "Your coach walks you through tidying a real-style sales sheet.", minutes: 20 },
    ],
    practice: { title: "Rebuild a messy sales sheet", description: "Turn a cluttered sales export into a tidy table with a pivot of revenue by city.", minutes: 40 },
    criteria: ["Use a lookup across sheets", "Build a pivot table", "Explain your formulas to someone else"],
    coach: {
      simpler: "Lookups fetch information from another table, pivots summarise it, and clean formulas make sure anyone can check your work.",
      example: "Orders sheet + stores sheet → XLOOKUP adds the city → a pivot shows revenue per city.",
      career: "Business analysts are trusted when their numbers can be traced. Clean spreadsheets are where that trust starts.",
    },
    skills: ["Excel"],
  },
  {
    id: "ba-xl-model",
    summary: "Build a simple scenario model that shows how a decision changes the numbers.",
    whyItMatters: "Leaders ask 'what if?'. A scenario model lets you answer in minutes, with your assumptions in plain view.",
    objectives: ["Separate inputs, calculations and outputs", "Model best, base and worst cases", "State your assumptions clearly"],
    concepts: [
      { name: "Inputs vs calculations", explanation: "Keep assumptions in one place so they're easy to change.", example: "Fee, order volume and price elasticity in an 'Inputs' block." },
      { name: "Scenarios", explanation: "Run the same model with different assumptions.", example: "Orders drop 2%, 5% or 10% after a fee increase." },
    ],
    resources: [
      { id: "excel-course-2", title: "Excel Skills for Business, week 2", type: "Course", source: "Coursera (audit for free)", description: "Building simple models and scenarios.", minutes: 90 },
      { id: "coach-model", title: "One-page model walkthrough", type: "Coach session", source: "Your coach", description: "Your coach shows the structure of a clean one-page model.", minutes: 20 },
    ],
    practice: { title: "Model a delivery fee change", description: "Build a one-page model showing monthly revenue under three order-volume scenarios.", minutes: 45 },
    criteria: ["Separate inputs from calculations", "Show three scenarios", "List your assumptions"],
    coach: {
      simpler: "Put your guesses in one box, let the sheet do the maths, and try a few different guesses to see what changes.",
      example: "Inputs: fee ₹30 → ₹40, orders −5%. Output: revenue +8% in the base case, −2% in the worst case.",
      career: "Scenario models are how business analysts help leaders make decisions under uncertainty.",
    },
    skills: ["Excel"],
  },
  {
    id: "ba-question",
    summary: "Turn a vague request into a clear, answerable business question.",
    whyItMatters: "The most valuable thing a business analyst does is make sure the team is answering the right question.",
    objectives: ["Ask what decision a request supports", "Rewrite a request as a specific question", "Agree scope before starting analysis"],
    concepts: [
      { name: "The decision behind the request", explanation: "Every request exists to support a decision.", example: "'Pull last quarter's refunds' → 'Should we change the refund policy for late deliveries?'" },
      { name: "Specific questions", explanation: "A good question names the metric, group and time period.", example: "'How did refunds for late deliveries change in Q3 vs Q2, by city?'" },
    ],
    resources: [
      { id: "babok-elicitation", title: "Elicitation overview", type: "Guide", source: "BABOK Guide summary", description: "How analysts uncover what stakeholders really need.", minutes: 40 },
      { id: "coach-request", title: "Role-play a stakeholder", type: "Coach session", source: "Your coach", description: "Your coach plays a busy manager with a vague request.", minutes: 20 },
    ],
    practice: { title: "Rewrite three requests", description: "Turn three vague stakeholder requests into specific business questions.", minutes: 25 },
    criteria: ["What decision a request supports", "How to make a question specific", "Why agreeing scope first saves time"],
    coach: {
      simpler: "Before doing any analysis, ask 'what will you decide with this?'. The answer tells you the real question.",
      example: "A manager asks for 'all the refund data'. You ask why, learn they're reviewing the late-delivery policy, and answer that instead.",
      career: "Framing the question well is what makes a business analyst a trusted partner rather than a report-maker.",
    },
    skills: ["Requirements"],
  },
  {
    id: "ba-requirements",
    summary: "Write clear requirements that a team can build and test against.",
    whyItMatters: "Unclear requirements cause rework. Clear ones save teams weeks.",
    objectives: ["Write requirements as user needs", "Add acceptance criteria", "Separate must-haves from nice-to-haves"],
    concepts: [
      { name: "User needs", explanation: "Describe who needs what and why.", example: "'As a support agent, I need to see the delivery time so I can approve refunds faster.'" },
      { name: "Acceptance criteria", explanation: "Testable conditions that define done.", example: "'Delivery time shows on the refund screen within 2 seconds.'" },
    ],
    resources: [
      { id: "babok-req", title: "Requirements analysis overview", type: "Guide", source: "BABOK Guide summary", description: "How to write and prioritise requirements.", minutes: 40 },
      { id: "coach-req", title: "Review your requirements", type: "Coach session", source: "Your coach", description: "Your coach checks your requirements for clarity and testability.", minutes: 20 },
    ],
    practice: { title: "Requirements for a refund tool", description: "Write five requirements with acceptance criteria for a simple refund approval tool.", minutes: 40 },
    criteria: ["How to write a user need", "What acceptance criteria are", "How to separate must-haves from nice-to-haves"],
    coach: {
      simpler: "Write down who needs something, what they need and how everyone will know it's done.",
      example: "Need: agents see delivery time. Done when: it shows on the refund screen for every order.",
      career: "Good requirements are a core business analyst deliverable and a common interview exercise.",
    },
    skills: ["Requirements"],
  },
  {
    id: "ba-interviews",
    summary: "Run a short stakeholder interview that surfaces what people really need.",
    whyItMatters: "Stakeholders often know the problem but not the solution. Good questions get you to the real need.",
    objectives: ["Prepare open questions", "Listen for the underlying problem", "Summarise back what you heard"],
    concepts: [
      { name: "Open questions", explanation: "Questions that invite explanation, not yes/no.", example: "'Walk me through the last time this went wrong.'" },
      { name: "Playback", explanation: "Summarise what you heard to confirm understanding.", example: "'So the main issue is refund delays on weekends, not the refund amount?'" },
    ],
    resources: [
      { id: "coach-interview", title: "Practice interview", type: "Coach session", source: "Your coach", description: "Your coach plays a stakeholder; you run a 10-minute interview.", minutes: 25 },
    ],
    practice: { title: "Interview plan", description: "Write five open questions for a stakeholder who wants 'better refund reporting'.", minutes: 20 },
    criteria: ["How to ask open questions", "How to find the underlying problem", "How to play back what you heard"],
    coach: {
      simpler: "Ask open questions, listen for the real problem, then repeat it back to make sure you got it right.",
      example: "'Tell me about a refund that took too long' reveals more than 'Are refunds slow?'",
      career: "Interviewing stakeholders well is how business analysts avoid building the wrong thing.",
    },
    skills: ["Stakeholder interviews"],
  },

  /* ---------- Data Scientist ---------- */
  {
    id: "ds-py-basics",
    summary: "The Python you need for data work: variables, lists, loops and functions.",
    whyItMatters: "Data scientists use Python every day. These basics make everything in pandas and modelling easier.",
    objectives: ["Use variables, lists and dictionaries", "Write loops and conditions", "Write small reusable functions"],
    concepts: [
      { name: "Lists & dicts", explanation: "Lists hold ordered items; dictionaries map keys to values.", example: "orders = [120, 340, 90]; user = {'id': 7, 'city': 'Pune'}" },
      { name: "Loops", explanation: "Repeat an action for each item.", example: "for amount in orders: total += amount" },
      { name: "Functions", explanation: "Package logic so you can reuse it.", example: "def average(xs): return sum(xs) / len(xs)" },
    ],
    resources: [
      { id: "kaggle-python", title: "Python", type: "Course", source: "Kaggle Learn (free)", description: "Short interactive lessons on Python basics.", minutes: 300 },
      { id: "atbs", title: "Automate the Boring Stuff, chapters 1–6", type: "Book", source: "Al Sweigart (free online)", description: "A friendly introduction with practical examples.", minutes: 240 },
    ],
    practice: { title: "Summarise a list of orders", description: "Write a function that returns the total, average and largest order from a list.", minutes: 30 },
    criteria: ["Use lists and dictionaries", "Write a loop with a condition", "Write and call a function"],
    coach: {
      simpler: "Python stores data in lists and dictionaries, repeats work with loops and packages logic into functions.",
      example: "def big_orders(orders): return [o for o in orders if o > 500]",
      career: "Every data science task, from cleaning to modelling, is written in Python. This is your entry ticket.",
    },
    skills: ["Python"],
  },
  {
    id: "ds-py-pandas",
    summary: "Load, clean and summarise tables with pandas.",
    whyItMatters: "Most data science time is spent preparing data. pandas is the tool for it.",
    objectives: ["Load a CSV into a DataFrame", "Filter, group and aggregate", "Handle missing values"],
    concepts: [
      { name: "DataFrame", explanation: "A table in Python, like a spreadsheet you control with code.", example: "df = pd.read_csv('customers.csv')" },
      { name: "groupby", explanation: "Same idea as SQL GROUP BY.", example: "df.groupby('plan')['revenue'].mean()" },
      { name: "Missing values", explanation: "Find and decide how to handle gaps.", example: "df['age'].isna().sum() counts missing ages." },
    ],
    resources: [
      { id: "kaggle-pandas", title: "Pandas", type: "Course", source: "Kaggle Learn (free)", description: "Hands-on lessons on DataFrames, grouping and cleaning.", minutes: 300 },
      { id: "coach-pandas", title: "SQL to pandas", type: "Coach session", source: "Your coach", description: "Your coach maps the SQL you know to pandas equivalents.", minutes: 20 },
    ],
    practice: { title: "Clean a customer table", description: "Load a sample customer table, fix missing values and summarise churn by plan.", minutes: 45 },
    criteria: ["Load data into a DataFrame", "Group and aggregate with pandas", "Decide how to handle missing values"],
    coach: {
      simpler: "pandas gives you a spreadsheet you control with code: load it, filter it, group it, and fix what's missing.",
      example: "df[df.plan == 'monthly'].groupby('city').churned.mean() gives churn rate by city for monthly customers.",
      career: "pandas fluency is tested in almost every data science take-home assignment.",
    },
    skills: ["Python"],
  },
  {
    id: "ds-distributions",
    summary: "Describe data with averages, spread and distributions.",
    whyItMatters: "Before modelling anything, you need to know what normal looks like in your data.",
    objectives: ["Use mean, median and percentiles", "Describe spread with standard deviation", "Recognise skewed distributions"],
    concepts: [
      { name: "Mean vs median", explanation: "The median resists outliers; the mean doesn't.", example: "Order values ₹200, ₹220, ₹250, ₹5,000: median ₹235, mean ₹1,418." },
      { name: "Spread", explanation: "Standard deviation and percentiles show how varied data is.", example: "90th percentile delivery time tells you about slow orders." },
      { name: "Skew", explanation: "Many business metrics have long tails.", example: "A few customers place most orders." },
    ],
    resources: [
      { id: "khan-stats-1", title: "Summarising quantitative data", type: "Course", source: "Khan Academy", description: "Clear videos and exercises on centre and spread.", minutes: 180 },
      { id: "psds-1", title: "Practical Statistics for Data Scientists, chapter 1", type: "Book", source: "Bruce, Bruce & Gedeck", description: "Exploratory data analysis with business examples.", minutes: 120 },
    ],
    practice: { title: "Describe order values", description: "Summarise a sample of order values and explain why the mean and median differ.", minutes: 30 },
    criteria: ["When to use median instead of mean", "What standard deviation tells you", "What a skewed distribution looks like"],
    coach: {
      simpler: "Averages tell you the middle, spread tells you how different things are, and skew tells you if a few big values pull everything.",
      example: "Most orders are ₹200–₹300, a few are ₹5,000. Report the median, and look at the big ones separately.",
      career: "Data scientists are expected to sanity-check data before modelling. This is how you do it.",
    },
    skills: ["Statistics"],
  },
  {
    id: "ds-inference",
    summary: "Use confidence intervals and tests to tell real differences from noise.",
    whyItMatters: "Models and experiments both rely on knowing whether a difference is real.",
    objectives: ["Explain a confidence interval in plain words", "Run a simple comparison test", "Avoid common misreadings of p-values"],
    concepts: [
      { name: "Confidence interval", explanation: "A range of plausible values for the true number.", example: "Churn is 8% ± 1.5%: the true rate is likely between 6.5% and 9.5%." },
      { name: "Comparing groups", explanation: "Tests check if two groups differ more than chance would explain.", example: "Do annual-plan customers churn less than monthly ones?" },
    ],
    resources: [
      { id: "khan-stats-2", title: "Confidence intervals and significance tests", type: "Course", source: "Khan Academy", description: "Step-by-step lessons with practice problems.", minutes: 240 },
      { id: "coach-inference", title: "Explain it back", type: "Coach session", source: "Your coach", description: "Your coach asks you to explain a result in plain language.", minutes: 20 },
    ],
    practice: { title: "Do these groups really differ?", description: "Compare churn for two customer groups and decide whether the difference is likely real.", minutes: 40 },
    criteria: ["What a confidence interval means", "How to compare two groups", "One common misreading of a p-value"],
    coach: {
      simpler: "A confidence interval is an honest range around your estimate. If two groups' ranges barely overlap, the difference is probably real.",
      example: "Monthly-plan churn 10% (9–11%), annual 5% (4–6%). The ranges don't overlap, so annual customers likely churn less.",
      career: "Being able to say 'this difference is real' with confidence is what makes a data scientist's recommendations credible.",
    },
    skills: ["Statistics"],
  },
  {
    id: "ds-regression",
    summary: "Use linear and logistic regression to explain and predict outcomes.",
    whyItMatters: "Regression is the bridge from statistics to machine learning, and still the most-used model in business.",
    objectives: ["Read a regression coefficient", "Know when to use logistic regression", "Check whether a simple model is good enough"],
    concepts: [
      { name: "Coefficients", explanation: "How much the outcome changes when an input changes.", example: "Each extra support ticket raises churn odds by 15%." },
      { name: "Logistic regression", explanation: "Predicts a yes/no outcome like churn.", example: "Probability a customer cancels next month." },
    ],
    resources: [
      { id: "khan-reg", title: "Exploring bivariate data", type: "Course", source: "Khan Academy", description: "Regression basics with interactive exercises.", minutes: 180 },
      { id: "psds-4", title: "Practical Statistics for Data Scientists, chapter 4", type: "Book", source: "Bruce, Bruce & Gedeck", description: "Regression with business examples.", minutes: 150 },
    ],
    practice: { title: "Explain churn drivers", description: "Fit a simple logistic regression on a sample churn table and explain the top two drivers.", minutes: 60 },
    criteria: ["What a regression coefficient means", "When to use logistic regression", "How to tell if a simple model is useful"],
    coach: {
      simpler: "Regression draws the best line through your data so you can see how one thing moves with another, or predict a yes/no.",
      example: "A logistic model says customers with 3+ support tickets are twice as likely to cancel.",
      career: "Your churn project starts here. Many production models in business are still regressions.",
    },
    skills: ["Statistics"],
  },
];
