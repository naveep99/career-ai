import type { CareerPath, RoadmapPhaseTemplate, SkillRequirement } from "@/domain/types";

/**
 * Mock career-path content. Everything personal (fit, gaps, time) is computed from the
 * user's profile in `features/exploration/personalize.ts`; nothing here assumes a persona.
 * Hours are rough learning estimates, shown to users as estimates.
 */

const req = (name: string, aliases: string[], hours: number): SkillRequirement => ({ name, aliases, hours });

/* ---------------- Product Analyst ---------------- */

const PA_FOUNDATIONS: RoadmapPhaseTemplate = {
  id: "pa-f",
  phaseLabel: "Getting ready",
  skippable: true,
  title: "SQL foundations",
  shortTitle: "SQL foundations",
  skills: [req("SQL fundamentals", ["sql"], 8)],
  why: "Almost every product analyst question starts with a SQL query. Getting comfortable here makes everything after it faster.",
  objective: "Write queries that filter, group and join tables without help.",
  resource: "SQLBolt · interactive lessons 1–12 (free, ~4 hrs)",
  alt: "Mode · SQL Tutorial, basic section",
  practice: "Answer five business questions from a sample orders table.",
  projectUse: "Load and explore the funnel dataset.",
  doneWhen: "You can write a GROUP BY with a join and explain what it returns.",
  milestones: [
    { id: "pa-sql-select", title: "SELECT, filters and sorting", hours: 3 },
    { id: "pa-sql-group", title: "GROUP BY and aggregates", hours: 3 },
    { id: "pa-sql-joins", title: "Joins without duplicate rows", hours: 2 },
  ],
};

const PA_PHASES: RoadmapPhaseTemplate[] = [
  {
    id: "pa-1",
    phaseLabel: "Foundations",
    title: "Product metrics & analytical thinking",
    shortTitle: "Product metrics",
    skills: [req("Product metrics", ["product metric"], 10)],
    why: "Product teams judge everything by a few metrics. If you speak that language, your analysis gets used.",
    objective: "Define activation, retention and conversion for any product, and pick a sensible North Star.",
    resource: "Amplitude · The North Star Playbook (free guide, ~2 hrs)",
    alt: "Reforge-style metric trees, explained by your coach",
    practice: "Pick the activation metric for a food delivery app and defend it.",
    projectUse: "Write the business question for your funnel project.",
    doneWhen: "You can explain what a metric measures, why it matters and what decision it informs.",
    milestones: [
      { id: "pa-metrics-for", title: "What product metrics are for", hours: 2 },
      { id: "pa-activation", title: "Activation & conversion", hours: 2 },
      { id: "pa-fundamentals", title: "Product metrics fundamentals", hours: 3 },
      { id: "pa-north-star", title: "Choosing a North Star metric", hours: 3 },
    ],
  },
  {
    id: "pa-2",
    phaseLabel: "Analytical skills",
    title: "Advanced SQL & cohort analysis",
    shortTitle: "SQL & cohort analysis",
    skills: [req("Advanced SQL", ["advanced sql", "window function"], 5), req("Cohort analysis", ["cohort"], 5)],
    why: "Cohorts are how product teams see whether users stick around. It is the most common interview task.",
    objective: "Write window functions and build a weekly retention cohort table.",
    resource: "Mode · SQL Tutorial, advanced section",
    alt: "SQLBolt for a quick refresher",
    practice: "Build a retention cohort from a sample events table.",
    projectUse: "Clean and explore the funnel dataset with SQL.",
    doneWhen: "You can build a cohort table from raw events without help.",
    milestones: [
      { id: "pa-sql-refresher", title: "SQL refresher: joins & aggregates", hours: 2, skippable: true },
      { id: "pa-window", title: "Window functions", hours: 3 },
      { id: "pa-cohort", title: "Build a retention cohort", hours: 5 },
    ],
  },
  {
    id: "pa-3",
    phaseLabel: "Application",
    title: "Funnels & experimentation",
    shortTitle: "Funnels & experimentation",
    skills: [req("Funnel analysis", ["funnel"], 5), req("Experimentation", ["experiment", "a/b"], 5)],
    why: "Finding where users drop off and testing fixes is the core of the job.",
    objective: "Build a funnel, spot the biggest drop and read an A/B test result.",
    resource: "Trustworthy Online Controlled Experiments, chapters 1–3",
    alt: "Mixpanel docs on funnel analysis",
    practice: "Read three A/B test results and decide ship, stop or rerun.",
    projectUse: "Build the funnel and identify drop-offs.",
    doneWhen: "You can explain a funnel drop and whether a test result is trustworthy.",
    milestones: [
      { id: "pa-funnel", title: "Funnel analysis", hours: 4 },
      { id: "pa-ab", title: "Reading an A/B test", hours: 6 },
    ],
  },
  {
    id: "pa-4",
    phaseLabel: "Demonstration",
    title: "Portfolio project & case study",
    shortTitle: "Portfolio project",
    skills: [req("Product storytelling", ["storytelling"], 10)],
    why: "Employers hire on evidence. One strong case study beats ten certificates.",
    objective: "Turn your funnel project into a clear, two-page case study.",
    resource: "Your coach walks you through a case study template",
    alt: "Study two public product analytics case studies",
    practice: "Present your findings to your coach in five minutes.",
    projectUse: "Finish recommendations and write the case study.",
    doneWhen: "A case study, resume bullet and interview story you are proud of.",
    milestones: [
      { id: "pa-finish-project", title: "Finish onboarding funnel project", hours: 6, href: "/projects/onboarding-funnel" },
      { id: "pa-case-study", title: "Write your case study", hours: 4, href: "/career/assets/onboarding-funnel" },
    ],
  },
];

/* ---------------- Business Analyst ---------------- */

const BA_FOUNDATIONS: RoadmapPhaseTemplate = {
  id: "ba-f",
  phaseLabel: "Getting ready",
  skippable: true,
  title: "Spreadsheet modelling",
  shortTitle: "Spreadsheet modelling",
  skills: [req("Excel", ["excel", "spreadsheet", "google sheets"], 6)],
  why: "Most business analysis still lives in spreadsheets. A clean model makes your numbers easy to trust.",
  objective: "Build a simple, well-labelled model with lookups, pivots and scenarios.",
  resource: "Excel Skills for Business (Coursera, audit for free), weeks 1–2",
  alt: "Your coach walks you through a one-page model",
  practice: "Rebuild a messy sales sheet into a clean model.",
  projectUse: "Set up the model for your pricing project.",
  doneWhen: "Someone else can follow your model without asking you how it works.",
  milestones: [
    { id: "ba-xl-formulas", title: "Lookups, pivots and clean formulas", hours: 3 },
    { id: "ba-xl-model", title: "Building a scenario model", hours: 3 },
  ],
};

const BA_PHASES: RoadmapPhaseTemplate[] = [
  {
    id: "ba-1",
    phaseLabel: "Foundations",
    title: "Business questions & requirements",
    shortTitle: "Requirements",
    skills: [req("Requirements", ["requirement"], 6), req("Stakeholder interviews", ["stakeholder", "interview"], 4)],
    why: "A business analyst's first job is turning a vague request into a question that can be answered.",
    objective: "Turn a stakeholder request into a clear question, scope and set of requirements.",
    resource: "BABOK Guide summary · elicitation chapter (free overview)",
    alt: "Your coach role-plays a stakeholder with you",
    practice: "Rewrite three vague requests as answerable business questions.",
    projectUse: "Write the question and scope for your pricing project.",
    doneWhen: "You can explain what a request really needs before you start any analysis.",
    milestones: [
      { id: "ba-question", title: "Turning a request into a business question", hours: 3 },
      { id: "ba-requirements", title: "Writing clear requirements", hours: 4 },
      { id: "ba-interviews", title: "Running a stakeholder interview", hours: 3 },
    ],
  },
  {
    id: "ba-2",
    phaseLabel: "Analytical skills",
    title: "Process mapping & analysis",
    shortTitle: "Process mapping",
    skills: [req("Process mapping", ["process map", "process improvement"], 6), req("Root-cause analysis", ["root cause", "root-cause"], 4)],
    why: "Many business problems are process problems. Mapping them shows where time and money leak.",
    objective: "Map a process end to end and find the step that causes most delays.",
    resource: "Lucidchart · process mapping guide (free)",
    alt: "Lean Six Sigma yellow belt overview videos",
    practice: "Map a refund process and find two bottlenecks.",
    projectUse: "Map how a price change flows through orders and support.",
    doneWhen: "You can map a process and point to the step worth fixing first.",
    milestones: [
      { id: "ba-process-map", title: "Mapping a process", hours: 5 },
      { id: "ba-root-cause", title: "Finding the root cause", hours: 5 },
    ],
  },
  {
    id: "ba-3",
    phaseLabel: "Application",
    title: "Business cases & sizing",
    shortTitle: "Business cases",
    skills: [req("Business cases", ["business case"], 6), req("Opportunity sizing", ["sizing", "forecast"], 4)],
    why: "Decisions get made on business cases. Being able to size an idea makes you the person teams ask.",
    objective: "Size an opportunity and write a one-page business case with clear assumptions.",
    resource: "HBR · A Refresher on Net Present Value, plus a business case template",
    alt: "Case interview market-sizing drills",
    practice: "Size the revenue impact of a new delivery fee.",
    projectUse: "Estimate the revenue change for your pricing project.",
    doneWhen: "Your business case states its assumptions and survives a sceptical question.",
    milestones: [
      { id: "ba-sizing", title: "Sizing an opportunity", hours: 5 },
      { id: "ba-business-case", title: "Writing a business case", hours: 5 },
    ],
  },
  {
    id: "ba-4",
    phaseLabel: "Demonstration",
    title: "Pricing case study & recommendation",
    shortTitle: "Portfolio project",
    skills: [req("Recommendation writing", ["recommendation"], 10)],
    why: "A clear written recommendation is the business analyst's main output, and the best proof of skill.",
    objective: "Turn your pricing project into a recommendation memo and a short case study.",
    resource: "Your coach walks you through a recommendation template",
    alt: "Study two public consulting case write-ups",
    practice: "Present your recommendation to your coach in five minutes.",
    projectUse: "Finish the pricing project and write it up.",
    doneWhen: "A memo, resume bullet and interview story you are proud of.",
    milestones: [
      { id: "ba-finish-project", title: "Finish pricing change project", hours: 6, href: "/projects/pricing-change" },
      { id: "ba-case-study", title: "Write your recommendation memo", hours: 4, href: "/career/assets/pricing-change" },
    ],
  },
];

/* ---------------- Data Scientist ---------------- */

const DS_FOUNDATIONS: RoadmapPhaseTemplate = {
  id: "ds-f",
  phaseLabel: "Getting ready",
  skippable: true,
  title: "Python fundamentals",
  shortTitle: "Python fundamentals",
  skills: [req("Python", ["python", "pandas"], 20)],
  why: "Data scientists work in Python every day. Fluency here is the gate to everything else.",
  objective: "Write Python to load, clean and summarise a dataset with pandas.",
  resource: "Kaggle Learn · Python and Pandas courses (free, ~10 hrs)",
  alt: "Automate the Boring Stuff with Python, chapters 1–6",
  practice: "Clean and summarise a small customer table in a notebook.",
  projectUse: "Load the churn dataset and describe it.",
  doneWhen: "You can go from a raw CSV to a clean summary table in pandas.",
  milestones: [
    { id: "ds-py-basics", title: "Python basics", hours: 8 },
    { id: "ds-py-pandas", title: "Working with data in pandas", hours: 12 },
  ],
};

const DS_PHASES: RoadmapPhaseTemplate[] = [
  {
    id: "ds-1",
    phaseLabel: "Foundations",
    title: "Statistics for data science",
    shortTitle: "Statistics",
    skills: [req("Statistics", ["statistic"], 25)],
    why: "Models are statistics with extra steps. Without it, you can't tell a real signal from noise.",
    objective: "Use distributions, confidence intervals and regression to answer a question.",
    resource: "Khan Academy · Statistics and probability (free)",
    alt: "Practical Statistics for Data Scientists, chapters 1–4",
    practice: "Decide whether two customer groups really behave differently.",
    projectUse: "Describe how churners differ from customers who stay.",
    doneWhen: "You can explain a confidence interval and a regression coefficient in plain words.",
    milestones: [
      { id: "ds-distributions", title: "Distributions and summaries", hours: 8 },
      { id: "ds-inference", title: "Confidence intervals and tests", hours: 9 },
      { id: "ds-regression", title: "Linear and logistic regression", hours: 8 },
    ],
  },
  {
    id: "ds-2",
    phaseLabel: "Analytical skills",
    title: "Exploratory analysis & feature engineering",
    shortTitle: "Feature engineering",
    skills: [req("Feature engineering", ["feature engineering"], 25)],
    why: "Good features matter more than fancy models. This is where most of a data scientist's time goes.",
    objective: "Explore a dataset and build features that capture customer behaviour.",
    resource: "Kaggle Learn · Feature Engineering (free)",
    alt: "Feature Engineering for Machine Learning, chapters 1–3",
    practice: "Turn raw event logs into five useful customer features.",
    projectUse: "Build the feature table for your churn model.",
    doneWhen: "You can justify each feature with a reason it might predict the outcome.",
    milestones: [
      { id: "ds-eda", title: "Exploratory data analysis", hours: 10 },
      { id: "ds-features", title: "Building features", hours: 15 },
    ],
  },
  {
    id: "ds-3",
    phaseLabel: "Application",
    title: "Machine learning foundations",
    shortTitle: "Machine learning",
    skills: [req("Machine learning", ["machine learning", "scikit", "sklearn"], 35)],
    why: "This is where you learn to build models and, just as important, to check they are actually useful.",
    objective: "Train, evaluate and compare classification models with scikit-learn.",
    resource: "Kaggle Learn · Intro to Machine Learning (free)",
    alt: "Hands-On Machine Learning, chapters 2–3",
    practice: "Train two models and explain which you would ship and why.",
    projectUse: "Train and evaluate your churn model.",
    doneWhen: "You can explain precision, recall and overfitting using your own model.",
    milestones: [
      { id: "ds-supervised", title: "Supervised learning basics", hours: 12 },
      { id: "ds-evaluation", title: "Evaluating a model", hours: 12 },
      { id: "ds-overfitting", title: "Overfitting and validation", hours: 11 },
    ],
  },
  {
    id: "ds-4",
    phaseLabel: "Demonstration",
    title: "Churn prediction project & write-up",
    shortTitle: "Portfolio project",
    skills: [req("Explaining models", ["explaining model", "model explanation"], 35)],
    why: "Employers want to see a full project: question, data, model and a decision someone could act on.",
    objective: "Finish your churn project and write it up for a non-technical reader.",
    resource: "Your coach walks you through a project write-up template",
    alt: "Study two public data science portfolio projects",
    practice: "Explain your model's results to your coach in five minutes.",
    projectUse: "Finish the churn project and write the case study.",
    doneWhen: "A notebook, write-up and interview story you are proud of.",
    milestones: [
      { id: "ds-finish-project", title: "Finish churn prediction project", hours: 25, href: "/projects/churn-prediction" },
      { id: "ds-case-study", title: "Write your project case study", hours: 10, href: "/career/assets/churn-prediction" },
    ],
  },
];

export const CAREER_PATHS: CareerPath[] = [
  {
    id: "product-analyst",
    name: "Product Analyst",
    summary: "Understand how people use products and help teams make better product decisions.",
    responsibilities: [
      "Analyse product usage",
      "Build funnels",
      "Study retention",
      "Investigate user behaviour",
      "Evaluate experiments",
      "Communicate insights",
    ],
    reality:
      "A typical week mixes SQL in a product analytics tool, a couple of questions from product managers and one deeper investigation. Less time goes on recurring reports, more on working out why a number moved.",
    coreQuestion: "How do users behave?",
    mainTools: "SQL, product analytics",
    growthPath: "Senior PA, data science",
    baseDifficulty: 2,
    foundations: { phase: PA_FOUNDATIONS, skill: PA_FOUNDATIONS.skills[0] },
    phases: PA_PHASES,
    transferable: [
      { name: "SQL fundamentals", aliases: ["sql"] },
      { name: "Reporting", aliases: ["report", "dashboard"] },
      { name: "Data cleaning", aliases: ["cleaning", "data prep", "data quality"] },
      { name: "Excel", aliases: ["excel", "spreadsheet"] },
      { name: "Stakeholder communication", aliases: ["stakeholder", "present", "communicat"] },
    ],
    affinity: {
      roleKeywords: ["analyst", "data", "bi ", "reporting", "product", "marketing", "growth"],
      interestKeywords: ["product analytics", "product analyst", "product", "user behav", "consumer", "analytics"],
      enjoyKeywords: ["why", "user", "behav", "problem", "investigat", "data"],
      wantKeywords: ["analytic", "analysis", "meaningful", "deeper", "growth", "earn", "pay"],
    },
    exampleWork: "Find out why new users drop off before their first order.",
    testDrive: {
      title: "Analyse an onboarding funnel",
      description: "Analyse an onboarding funnel using a sample dataset and see whether you enjoy investigating user behaviour.",
      duration: "About 45 minutes · no setup needed",
      practiceSetId: "funnels-retention",
    },
    projectId: "onboarding-funnel",
  },
  {
    id: "business-analyst",
    name: "Business Analyst",
    summary: "Turn business questions into analysis and clear recommendations for teams.",
    responsibilities: [
      "Gather requirements from stakeholders",
      "Map and improve processes",
      "Analyse business performance",
      "Build business cases",
      "Size opportunities",
      "Present recommendations",
    ],
    reality:
      "Most weeks mix stakeholder conversations with hands-on analysis in Excel or SQL. Much of the value is in asking the right question and writing a clear recommendation, not in complex methods.",
    coreQuestion: "How does the business run?",
    mainTools: "Excel, SQL, process docs",
    growthPath: "Product owner, strategy",
    baseDifficulty: 1,
    foundations: { phase: BA_FOUNDATIONS, skill: BA_FOUNDATIONS.skills[0] },
    phases: BA_PHASES,
    transferable: [
      { name: "Excel", aliases: ["excel", "spreadsheet"] },
      { name: "Reporting", aliases: ["report", "dashboard"] },
      { name: "SQL fundamentals", aliases: ["sql"] },
      { name: "Stakeholder communication", aliases: ["stakeholder", "present", "communicat"] },
      { name: "Operations knowledge", aliases: ["operation", "ops", "process"] },
    ],
    affinity: {
      roleKeywords: ["analyst", "operations", "ops", "consult", "finance", "business", "coordinator", "associate", "account"],
      interestKeywords: ["business analy", "strategy", "operations", "consulting"],
      enjoyKeywords: ["people", "explain", "organis", "organiz", "process", "improv", "stakeholder"],
      wantKeywords: ["better role", "clear path", "growth", "stable"],
    },
    exampleWork: "Estimate how a new pricing plan would change monthly revenue.",
    testDrive: {
      title: "Size a pricing change",
      description:
        "Estimate how a delivery-fee change would affect orders and revenue using a small sample sheet, and see whether you enjoy turning numbers into a recommendation.",
      duration: "About 40 minutes · no setup needed",
      practiceSetId: "pricing-taster",
    },
    projectId: "pricing-change",
  },
  {
    id: "data-scientist",
    name: "Data Scientist",
    summary: "Build models that predict outcomes and help automate decisions.",
    responsibilities: [
      "Explore and clean large datasets",
      "Build and evaluate predictive models",
      "Design and analyse experiments",
      "Write analysis code in Python",
      "Explain model results to non-experts",
    ],
    reality:
      "Much of the job is preparing data and checking whether a model is actually useful. Modelling itself is a smaller slice than most people expect, and Python is used every day.",
    coreQuestion: "What will happen next?",
    mainTools: "Python, SQL, notebooks",
    growthPath: "Senior DS, ML engineering",
    baseDifficulty: 3,
    foundations: { phase: DS_FOUNDATIONS, skill: DS_FOUNDATIONS.skills[0] },
    phases: DS_PHASES,
    transferable: [
      { name: "SQL fundamentals", aliases: ["sql"] },
      { name: "Data cleaning", aliases: ["cleaning", "data prep", "data quality"] },
      { name: "Statistics", aliases: ["statistic"] },
      { name: "Excel", aliases: ["excel", "spreadsheet"] },
    ],
    affinity: {
      roleKeywords: ["analyst", "data", "engineer", "developer", "research", "scien", "student"],
      interestKeywords: ["data scien", "machine learning", "ml ", "ai", "predict"],
      enjoyKeywords: ["model", "predict", "math", "code", "coding", "build", "statistic"],
      wantKeywords: ["deeper", "technical", "skill", "earn", "pay"],
    },
    exampleWork: "Predict which customers are likely to cancel next month.",
    testDrive: {
      title: "Predict who might cancel",
      description:
        "Look at a small customer table and spot which signals might predict cancellation, to see whether you enjoy the modelling mindset.",
      duration: "About 45 minutes · no setup needed",
      practiceSetId: "churn-taster",
    },
    projectId: "churn-prediction",
  },
];

/** Further directions shown under "Explore more paths". Users can ask the coach about each. */
export const MORE_PATHS: { id: string; name: string; line: string; detail: string }[] = [
  { id: "bi-analyst", name: "BI Analyst", line: "Dashboards and self-serve reporting. Very close to reporting work.", detail: "BI analysts design dashboards and data models so teams can answer their own questions. It suits people who like making reporting cleaner and more useful." },
  { id: "analytics-engineer", name: "Analytics Engineer", line: "Builds clean, tested data models. Good if you enjoy the data-ops side.", detail: "Analytics engineers write tested SQL models (often in dbt) that everyone else relies on. It suits people who like tidy, reliable data more than presenting findings." },
  { id: "data-engineer", name: "Data Engineer", line: "Pipelines and infrastructure. A bigger shift towards engineering.", detail: "Data engineers build the pipelines that move and store data. It's closer to software engineering, so expect to learn Python, cloud tools and orchestration." },
  { id: "operations-analyst", name: "Operations Analyst", line: "Improves how the business runs day to day.", detail: "Operations analysts find and fix inefficiencies in how work gets done. Operational experience is a real advantage here." },
  { id: "marketing-analyst", name: "Marketing Analyst", line: "Campaigns, channels and attribution.", detail: "Marketing analysts measure which campaigns and channels work. Expect attribution, A/B tests and a lot of collaboration with marketers." },
  { id: "finance-analyst", name: "Finance Analyst", line: "Forecasting, budgets and unit economics.", detail: "Finance analysts build forecasts and budgets and explain the numbers to leadership. Strong Excel modelling matters a lot." },
  { id: "strategy-analyst", name: "Strategy Analyst", line: "Market sizing and big-picture questions for leadership.", detail: "Strategy analysts size markets and evaluate big bets. It's close to consulting: structured thinking and clear writing matter most." },
];

export function getPath(id: string): CareerPath | undefined {
  return CAREER_PATHS.find((p) => p.id === id);
}

export function getMorePath(id: string) {
  return MORE_PATHS.find((p) => p.id === id);
}

/** All roadmap phase templates across paths (including foundations). */
export function allPhaseTemplates(): RoadmapPhaseTemplate[] {
  return CAREER_PATHS.flatMap((p) => [...(p.foundations ? [p.foundations.phase] : []), ...p.phases]);
}

export function findMilestone(id: string) {
  for (const phase of allPhaseTemplates()) {
    const m = phase.milestones.find((x) => x.id === id);
    if (m) return { milestone: m, phase };
  }
  return undefined;
}
