/**
 * A fake OpenAI Responses API for tests. CareerAI's real OpenAI provider (official SDK,
 * responses.parse + Structured Outputs) talks to this instead of api.openai.com, so CI exercises
 * the production code path with no key and no cost.
 *
 * Replies are deterministic and read the context CareerAI sends, so tests can check that the right
 * context arrived. Markers in the user's text simulate failures:
 *   [fail-500]  server error      [rate-limit]  429      [slow]  slower than the client timeout
 *   [garbage]   non-JSON output   [refuse]      a refusal
 * Inspection: GET /__requests (bodies received, newest last), POST /__reset, GET /health.
 */
import http from "node:http";

const PORT = Number(process.env.FAKE_OPENAI_PORT ?? 3999);
const KEY = process.env.FAKE_OPENAI_KEY ?? "sk-test-careerai-NOT-A-REAL-KEY-7f3a";
const requests = [];

const between = (s, start, end) => {
  const i = s.indexOf(start);
  if (i < 0) return "";
  const j = s.indexOf(end, i + start.length);
  return s.slice(i + start.length, j < 0 ? undefined : j);
};
const untrusted = (input, source) => between(input, `<untrusted source="${source}">\n`, "\n</untrusted>");
const section = (input, title) => between(input, `## ${title}`, "\n## ");
const match = (s, re) => (s.match(re) ?? [])[1];

function coachTurn(input) {
  const msg = untrusted(input, "user_message");
  const lower = msg.toLowerCase();
  const goal = match(input, /Goal: become an? ([^.]+)\./) ?? "your goal";
  const milestone = match(input, /Current milestone: (.+?) \[id ([\w-]+)/);
  const milestoneId = match(input, /Current milestone: .+? \[id ([\w-]+)/);
  const practiceId = match(input, /Recommended practice: ".+?" \[id ([\w-]+)\]/);
  const projectId = match(input, /Active project: ".+?" \[id ([\w-]+)\]/);
  const turn = { messages: [], followUps: [], suggestion: { kind: "none", id: null }, planChange: { type: "none", hours: null, targetId: null } };

  const viewedMilestone = match(input, /Milestone: (.+?) \[id /);
  const step = match(input, /Step (\d+ of \d+: [^(\n]+)/);
  if (input.includes("## The project step the user is working on")) {
    turn.messages.push(`FAKE-AI project coach on step ${step?.trim()}. What changed between the two periods, in rates rather than counts?`);
    turn.followUps = ["Give me a hint"];
  } else if (input.includes("## The milestone the user is looking at")) {
    turn.messages.push(`FAKE-AI milestone coach: let's make "${viewedMilestone}" concrete with a food delivery example.`);
  } else if (/less time|busy|fewer hours/.test(lower)) {
    const options = (match(input, /setHours: hours must be one of ([\d, ]+) \(currently/) ?? "").split(",").map((n) => Number(n.trim())).filter(Boolean);
    turn.messages.push("FAKE-AI: Work sounds full on. Dropping to fewer hours keeps every milestone; it just moves your finish date. Want me to set that up?");
    turn.planChange = { type: "setHours", hours: Math.min(...options), targetId: null };
  } else if (/invented milestone/.test(lower)) {
    turn.messages.push("FAKE-AI: I'll skip that one.");
    turn.planChange = { type: "skipMilestone", hours: null, targetId: "pa-made-up-milestone" };
  } else if (/practi[cs]e/.test(lower)) {
    turn.messages.push("FAKE-AI: Practice is the fastest way to make this stick. Start with your recommended set.");
    turn.suggestion = { kind: "practice_set", id: practiceId ?? null };
  } else if (/project/.test(lower)) {
    turn.messages.push("FAKE-AI: Your project is the best place to apply this.");
    turn.suggestion = { kind: "project", id: projectId ?? "nope" };
  } else if (/unrelated/.test(lower)) {
    turn.messages.push("FAKE-AI: Happy to talk about that. Not everything needs to be about your roadmap.");
  } else {
    turn.messages.push(`FAKE-AI: You're working towards ${goal}. Right now you're on ${milestone ?? "your first milestone"}.`);
    turn.followUps = ["What should I do today?"];
    if (milestoneId && /milestone/.test(lower)) turn.suggestion = { kind: "milestone", id: milestoneId };
  }
  return turn;
}

function practiceEval(input) {
  const answer = untrusted(input, "user_answer").toLowerCase();
  const ids = section(input, "Rubric for this exercise (use these ids)").split("\n").map((l) => match(l, /^([\w.-]+): /)).filter(Boolean);
  const strong = answer.includes("weekly active teams");
  return {
    assessable: true,
    uncertaintyReason: null,
    outcome: strong ? "strong" : "partial",
    headline: strong ? "FAKE-AI: A well-reasoned North Star" : "FAKE-AI: On the right track",
    didWell: ["FAKE-AI: You tied the metric to the value customers get."],
    missed: strong ? [] : ["FAKE-AI: Say why it beats revenue or sign-ups."],
    criteria: ids.map((id, i) => ({ id, assessment: strong || i === 0 ? "met" : i === 1 ? "partly" : "missing", note: `FAKE-AI note on ${id}.` })),
    whyItMatters: "FAKE-AI: Teams pick North Stars to align roadmaps; a vague one misleads.",
    improvement: "FAKE-AI: Define exactly what counts.",
    nextStep: "FAKE-AI: Try defining activation for the same product.",
    alternativeView: null,
  };
}

function projectReview(input) {
  const rubric = section(input, "Review rubric (use these dimension ids)");
  const dims = rubric.split("\n").map((l) => match(l, /^([\w-]+): /)).filter(Boolean);
  const skills = (match(rubric, /Skills to assess: (.+)/) ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  // Real quotes: the first 40 characters of the user's longest answers.
  const work = [...input.matchAll(/<untrusted source="user_project_work">\n([\s\S]*?)\n<\/untrusted>/g)].flatMap((m) => m[1].split("\n"));
  const answers = work.map((l) => l.replace(/^[^:]+: /, "").trim()).filter((a) => a.length > 45).sort((a, b) => b.length - a.length);
  const quote = (i) => (answers[i % Math.max(1, answers.length)] ?? "").slice(0, 40);
  return {
    headline: "FAKE-AI: You found the real problem",
    summary: "FAKE-AI: A clear analysis that isolates the payment step on Android.",
    dimensions: dims.map((id, i) => ({ id, rating: "strong", evidence: quote(i), stepId: null, comment: `FAKE-AI comment on ${id}.` })),
    didWell: [{ point: "FAKE-AI: You compared rates, not raw counts.", stepId: "dropoff" }],
    improve: [{ point: "FAKE-AI: Quantify the expected recovery.", stepId: "recommend" }],
    reasoning: { strengths: "FAKE-AI: Segmenting by platform.", weaknesses: "FAKE-AI: The causal claim needs verification." },
    recommendations: ["FAKE-AI: Add a guardrail metric."],
    whyItMatters: "FAKE-AI: Precise numbers make a recommendation hard to argue with.",
    skills: skills.map((skill, i) => ({
      skill,
      supported: true,
      // The last skill gets a quote that isn't in the user's work: CareerAI must not accept it.
      evidence: i === skills.length - 1 ? "I ran a regression on two million rows of order data" : quote(i),
      explanation: `FAKE-AI: Your work shows ${skill.toLowerCase()}.`,
    })),
    nextSteps: ["FAKE-AI: Add the Android vs iOS numbers to your summary."],
    confidence: "high",
  };
}

function onboardingTurn(input) {
  const open = (match(input, /## Questions still open \(choose nextSlot from these\)\n(.+)/) ?? "").trim();
  const slots = open.startsWith("none") ? [] : open.split(",").map((x) => x.trim()).filter(Boolean);
  const current = match(input, /\nSlot: (\w+) —/);
  const msg = untrusted(input, "user_message").trim();
  const starting = input.includes("The conversation is starting.");
  const skipped = input.includes('The user tapped "Skip this one"');
  const patch = { role: null, yearsExperience: null, industry: null, dayToDay: null, skills: [], enjoys: [], blockers: [], wants: [], interests: [], targetPathIds: [], learningStyle: null, hours: null };
  const next = slots[0] ?? null;
  const ask = next ? `FAKE-AI question about ${next}?` : "FAKE-AI: I've pulled together what I understand so far.";
  const options = next ? [`FAKE ${next} one`, `FAKE ${next} two`, `FAKE ${next} three`] : [];
  if (/\[too-long\]/.test(msg)) return { kind: "answer", messages: ["x".repeat(400)], patch, nextSlot: next, options };
  if (/\[bad-slot\]/.test(msg)) return { kind: "answer", messages: [ask], patch, nextSlot: "not-a-slot-in-plan", options };
  if (starting) return { kind: "answer", messages: ["FAKE-AI welcome.", ask], patch, nextSlot: next, options };
  if (skipped) return { kind: "answer", messages: ["FAKE-AI: No problem.", ask], patch, nextSlot: next, options };
  if (/\?\s*$/.test(msg)) return { kind: "question", messages: ["FAKE-AI answers your question.", `FAKE-AI question about ${current}?`], patch, nextSlot: current, options: [`FAKE ${current} one`, `FAKE ${current} two`] };
  if (/^idk$/i.test(msg)) return { kind: "unclear", messages: [`FAKE-AI clarify ${current}?`], patch, nextSlot: current, options: [`FAKE ${current} one`, `FAKE ${current} two`] };
  const field = { role: "role", experience: "yearsExperience", industry: "industry", dayToDay: "dayToDay", learningStyle: "learningStyle" }[current];
  if (field) patch[field] = msg;
  if (current === "skills") patch.skills = [msg];
  if (current === "enjoys") patch.enjoys = [msg];
  if (current === "frustrations") patch.blockers = [msg];
  if (current === "aspirations") patch.wants = [msg];
  if (current === "directions") {
    patch.interests = [msg];
    if (/product/i.test(msg)) patch.targetPathIds = ["product-analyst"];
  }
  if (current === "hours") {
    const n = Number(match(msg, /(\d+)/) ?? NaN);
    patch.hours = Number.isFinite(n) ? (n <= 3 ? 3 : n <= 6 ? 5 : 8) : null;
  }
  return { kind: "answer", messages: [`FAKE-AI noted your ${current}.`, ask], patch, nextSlot: next, options };
}

function pathInsights(input) {
  // Reverse the listed order, so tests can tell the ranking came from the AI.
  const ids = [...input.matchAll(/\[id ([\w-]+)\]/g)].map((m) => m[1]).reverse();
  return { paths: ids.map((id, i) => ({ id, fitTag: i === 0 ? "Strongest fit" : "Worth a look", whyFit: `FAKE-AI why ${id} fits you.` })) };
}

function respond(body) {
  const input = typeof body.input === "string" ? body.input : JSON.stringify(body.input);
  const name = body.text?.format?.name;
  const handlers = { coach_turn: coachTurn, practice_evaluation: practiceEval, project_review: projectReview, onboarding_turn: onboardingTurn, path_insights: pathInsights };
  const data = handlers[name] ? handlers[name](input) : { error: "unknown format" };
  return data;
}

function responseEnvelope(body, content, inputChars) {
  return {
    id: `resp_fake_${requests.length}`,
    object: "response",
    created_at: Math.floor(Date.now() / 1000),
    status: "completed",
    incomplete_details: null,
    error: null,
    model: body.model,
    output: [{ id: `msg_fake_${requests.length}`, type: "message", role: "assistant", status: "completed", content }],
    usage: {
      input_tokens: Math.ceil(inputChars / 4),
      input_tokens_details: { cached_tokens: 0, cache_write_tokens: 0 },
      output_tokens: 180,
      output_tokens_details: { reasoning_tokens: 60 },
      total_tokens: Math.ceil(inputChars / 4) + 180,
    },
  };
}

const server = http.createServer(async (req, res) => {
  const send = (status, obj) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(obj));
  };
  if (req.method === "GET" && req.url === "/health") return send(200, { ok: true });
  if (req.method === "GET" && req.url === "/__requests") return send(200, requests);
  if (req.method === "POST" && req.url === "/__reset") {
    requests.length = 0;
    return send(200, { ok: true });
  }
  if (req.method !== "POST" || !req.url?.startsWith("/v1/responses")) return send(404, { error: { message: "not found" } });

  let raw = "";
  for await (const chunk of req) raw += chunk;
  const body = JSON.parse(raw || "{}");
  requests.push({ at: Date.now(), auth: req.headers.authorization === `Bearer ${KEY}`, body });
  if (requests.length > 300) requests.shift();
  if (req.headers.authorization !== `Bearer ${KEY}`) return send(401, { error: { message: "Incorrect API key provided", type: "invalid_request_error", code: "invalid_api_key" } });

  const input = typeof body.input === "string" ? body.input : JSON.stringify(body.input);
  // Markers count only in what the user is sending now (not in earlier conversation).
  const work = [...input.matchAll(/<untrusted source="user_project_work">\n([\s\S]*?)\n<\/untrusted>/g)].map((m) => m[1]).join(" ");
  const userText = `${untrusted(input, "user_message")} ${untrusted(input, "user_answer")} ${work}`;
  if (userText.includes("[fail-500]")) return send(500, { error: { message: "fake upstream failure", type: "server_error" } });
  if (userText.includes("[rate-limit]")) return send(429, { error: { message: "Rate limit reached", type: "requests", code: "rate_limit_exceeded" } });
  if (userText.includes("[slow]")) await new Promise((r) => setTimeout(r, 8000));
  if (userText.includes("[refuse]")) return send(200, responseEnvelope(body, [{ type: "refusal", refusal: "I can't help with that." }], input.length));
  const text = userText.includes("[garbage]") ? "this is not json" : JSON.stringify(respond(body));
  return send(200, responseEnvelope(body, [{ type: "output_text", text, annotations: [], logprobs: [] }], input.length));
});

server.listen(PORT, () => console.log(`fake-openai listening on ${PORT}`));
