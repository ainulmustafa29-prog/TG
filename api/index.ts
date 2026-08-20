const API = "https://api.mail.tm";

async function json(res: Response) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { detail: text || res.statusText };
  }
}

export default async function handler(req: any, res: any) {
  const path = req.url.split("?")[0];
  const query = req.url.includes("?")
    ? "?" + req.url.split("?")[1]
    : "";

  try {
    if (path === "/api/health") {
      return res.status(200).json({ status: "ok" });
    }

    if (path === "/api/domains") {
      const r = await fetch(`${API}/domains${query}`);
      return res.status(r.status).json(await json(r));
    }

    if (path === "/api/accounts" && req.method === "POST") {
      const r = await fetch(`${API}/accounts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req.body),
      });
      return res.status(r.status).json(await json(r));
    }

    if (path === "/api/token" && req.method === "POST") {
      const r = await fetch(`${API}/token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req.body),
      });
      return res.status(r.status).json(await json(r));
    }

    // Generate temporary mailbox
    if (path === "/api/mailbox/create" && req.method === "POST") {
      const domainsRes = await fetch(`${API}/domains?page=1`);
      const domainsData: any = await json(domainsRes);

      const domains =
        (domainsData["hydra:member"] || [])
          .filter((d: any) => d.isActive)
          .map((d: any) => d.domain);

      if (!domains.length) {
        return res.status(500).json({
          detail: "No active Mail.tm domains available",
        });
      }

      const chosen =
        req.body?.chosenDomain &&
        domains.includes(req.body.chosenDomain)
          ? req.body.chosenDomain
          : domains[0];

      const clean =
        req.body?.customUsername?.trim()
          .toLowerCase()
          .replace(/[^a-z0-9._-]/g, "")
          .slice(0, 30);

      const username =
        clean && clean.length >= 3
          ? `${clean}_${Math.random().toString(36).slice(2, 7)}`
          : `tmp_${Date.now().toString(36)}_${Math.random()
              .toString(36)
              .slice(2, 7)}`;

      const address = `${username}@${chosen}`;
      const password =
        `P@ss_${Math.random().toString(36).slice(2, 12)}!`;

      const accountRes = await fetch(`${API}/accounts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, password }),
      });

      const account = await json(accountRes);

      if (!accountRes.ok) {
        return res.status(accountRes.status).json(account);
      }

      const tokenRes = await fetch(`${API}/token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, password }),
      });

      const token = await json(tokenRes);

      if (!tokenRes.ok) {
        return res.status(tokenRes.status).json(token);
      }

      return res.status(200).json({
        account,
        token: token.token,
        password,
      });
    }

    // Forward authenticated Mail.tm requests
    const auth = req.headers.authorization || "";

    if (path === "/api/me") {
      const r = await fetch(`${API}/me`, {
        headers: { Authorization: auth },
      });
      return res.status(r.status).json(await json(r));
    }

    if (path === "/api/messages" && req.method === "GET") {
      const r = await fetch(`${API}/messages${query}`, {
        headers: { Authorization: auth },
      });
      return res.status(r.status).json(await json(r));
    }

    const messageMatch = path.match(/^\/api\/messages\/([^/]+)$/);

    if (messageMatch) {
      const id = messageMatch[1];

      const r = await fetch(`${API}/messages/${id}`, {
        method: req.method,
        headers: {
          Authorization: auth,
          "Content-Type":
            req.method === "PATCH"
              ? "application/merge-patch+json"
              : "application/json",
        },
        ...(req.method === "PATCH"
          ? { body: JSON.stringify(req.body) }
          : {}),
      });

      if (r.status === 204) {
        return res.status(204).end();
      }

      return res.status(r.status).json(await json(r));
    }

    const accountMatch = path.match(/^\/api\/accounts\/([^/]+)$/);

    if (accountMatch && req.method === "DELETE") {
      const r = await fetch(`${API}/accounts/${accountMatch[1]}`, {
        method: "DELETE",
        headers: { Authorization: auth },
      });

      return res.status(r.status).json({
        success: r.ok || r.status === 204,
      });
    }

    return res.status(404).json({
      detail: "API route not found",
    });
  } catch (error: any) {
    console.error(error);

    return res.status(500).json({
      detail: error?.message || "Server error",
    });
  }
}
