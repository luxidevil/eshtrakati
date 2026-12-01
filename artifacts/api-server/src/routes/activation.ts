import { Router, type IRouter } from "express";
import {
  RedeemCodeBody,
  RedeemCodeResponse,
  CheckCodeBody,
  CheckCodeResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

type ActivationResult =
  | { kind: "active"; link: string; message: string }
  | { kind: "expired"; message: string }
  | { kind: "error"; message: string };

/**
 * Calls the YouTube Premium partners API for a single code and classifies the
 * outcome. Shared by /redeem (which surfaces the link) and /check (which only
 * reports active/expired).
 */
async function checkActivation(rawCode: string): Promise<ActivationResult> {
  const trimmedCode = rawCode.trim().toLowerCase();

  try {
    const apiUrl = `https://youtubepremium.partners/api/activate?code=${encodeURIComponent(trimmedCode)}`;
    console.log(`[ACTIVATION] Calling external API: ${apiUrl}`);

    const response = await fetch(apiUrl, {
      method: "GET",
      signal: AbortSignal.timeout(50000),
    });

    console.log(`[ACTIVATION] External API response status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error");
      console.log(`[ACTIVATION] External API error body: ${errorText}`);

      if (response.status === 404) {
        return { kind: "expired", message: "Invalid or expired code." };
      }
      if (response.status === 504) {
        return { kind: "error", message: "Activation server timed out. Please try again." };
      }
      if (response.status === 502) {
        return { kind: "error", message: "Could not reach activation server. Please try again later." };
      }
      if (response.status === 400) {
        return { kind: "error", message: "Code is required." };
      }
      return { kind: "error", message: "Activation failed." };
    }

    const rawBody = await response.text();
    console.log(`[ACTIVATION] External API success body: ${rawBody}`);
    let data: { Link?: string };
    try {
      data = JSON.parse(rawBody);
    } catch {
      return { kind: "error", message: "Activation failed — invalid response from server." };
    }

    // A 200 with no Link is ambiguous (not a definitive "expired" signal), so
    // treat it as inconclusive. This also preserves the original /redeem message.
    if (!data.Link) {
      return { kind: "error", message: "Activation failed — no link returned." };
    }

    return {
      kind: "active",
      link: data.Link,
      message: "Your YouTube Premium activation link is ready!",
    };
  } catch (err: any) {
    const isTimeout = err?.name === "TimeoutError" || err?.name === "AbortError";
    return {
      kind: "error",
      message: isTimeout
        ? "Request timed out. The activation server is slow — please try again."
        : "Something went wrong. Please try again later.",
    };
  }
}

router.post("/redeem", async (req, res) => {
  const parsed = RedeemCodeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "BAD_REQUEST", message: "Code is required" });
    return;
  }

  const { code } = parsed.data;
  if (!code.trim()) {
    res.status(400).json({ error: "BAD_REQUEST", message: "Code is required" });
    return;
  }

  const result = await checkActivation(code);
  const response = RedeemCodeResponse.parse({
    success: result.kind === "active",
    link: result.kind === "active" ? result.link : null,
    message: result.message,
  });
  res.json(response);
});

router.post("/check", async (req, res) => {
  const parsed = CheckCodeBody.safeParse(req.body);
  if (!parsed.success || !parsed.data.code.trim()) {
    res.status(400).json({ error: "BAD_REQUEST", message: "Code is required" });
    return;
  }

  const { code } = parsed.data;
  const result = await checkActivation(code);

  // Inconclusive results (timeouts, server errors) are surfaced as an error so
  // the client can mark the row distinctly rather than as a false "expired".
  if (result.kind === "error") {
    res.status(502).json({ error: "CHECK_FAILED", message: result.message });
    return;
  }

  const response = CheckCodeResponse.parse({
    code: code.trim(),
    status: result.kind,
    message: result.message,
  });
  res.json(response);
});

export default router;
