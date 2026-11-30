/**
 * Newsletter sign-up endpoint.
 *
 * NOT YET CONNECTED to an email provider. It validates the address and logs it on the server
 * so the front-end flow can be built and tested. Before launch, forward `email` to the chosen
 * provider (e.g. via its API, with the key in a server-only environment variable) and record consent.
 */
export async function POST(request: Request) {
  let email = "";
  try {
    const body = (await request.json()) as { email?: unknown };
    email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  } catch {
    return Response.json({ ok: false, message: "Please enter a valid email address." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) {
    return Response.json({ ok: false, message: "Please enter a valid email address." }, { status: 400 });
  }
  console.info("[newsletter] sign-up received (provider not configured)");
  return Response.json({ ok: true });
}
