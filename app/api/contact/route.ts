import { email } from "../../../data/portfolio";
export async function POST(req: Request) {
  const fail = (status: number) => Response.json({ sent: false }, { status });
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    Number(req.headers.get("content-length")) > 20000
  )
    return fail(400);
  const body = await req.json().catch(() => null);
  if (
    !body ||
    ["name", "email", "subject", "message"].some(
      (k) =>
        typeof body[k] !== "string" ||
        !body[k].trim() ||
        body[k].length > (k === "message" ? 3000 : 160),
    ) ||
    !/^\S+@[^@\s]+\.\S+$/.test(body.email) ||
    /[\r\n]/.test(body.subject + body.email + body.name) ||
    body.website
  )
    return fail(400);
  const { RESEND_API_KEY, CONTACT_FROM } = process.env;
  if (!email || !RESEND_API_KEY || !CONTACT_FROM) return fail(503);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: [email],
        reply_to: body.email,
        subject: "Portfolio · " + body.subject,
        text: [body.name, body.email, body.message].join("\n\n"),
      }),
      signal: AbortSignal.timeout(9000),
    });
    if (response.ok && (await response.json()).id)
      return Response.json({ sent: true });
  } catch {}
  return fail(502);
}
