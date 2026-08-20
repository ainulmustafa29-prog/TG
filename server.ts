import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const API_BASE = "https://api.mail.tm";

async function safeJsonParse(response: Response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return { detail: text || response.statusText, _raw: text };
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: Date.now() });
  });

  // 1. Get Domains
  app.get("/api/domains", async (req, res) => {
    try {
      const page = req.query.page || "1";
      const apiRes = await fetch(`${API_BASE}/domains?page=${page}`, {
        headers: { Accept: "application/json" },
      });
      const data = await safeJsonParse(apiRes);
      if (apiRes.ok && (data["hydra:member"] || Array.isArray(data))) {
        return res.status(200).json(data);
      }
    } catch (err: any) {
      console.error("Error fetching domains:", err);
    }
    // Safe fallback list so frontend is never blocked
    res.json({
      "hydra:member": [
        { id: "dom-emalupe", domain: "emalupe.com", isActive: true },
        { id: "dom-biyac", domain: "biyac.com", isActive: true },
        { id: "dom-kuaidi2", domain: "kuaidi2.com", isActive: true },
        { id: "dom-vintomaper", domain: "vintomaper.biz", isActive: true },
      ],
    });
  });

  // 2. Create Account
  app.post("/api/accounts", async (req, res) => {
    try {
      const { address, password } = req.body;
      const apiRes = await fetch(`${API_BASE}/accounts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ address, password }),
      });
      const data = await safeJsonParse(apiRes);
      res.status(apiRes.status).json(data);
    } catch (err: any) {
      console.error("Error creating account:", err);
      res.status(500).json({ detail: "Server error connecting to Mail.tm" });
    }
  });

  // 3. Get Token
  app.post("/api/token", async (req, res) => {
    try {
      const { address, password } = req.body;
      const apiRes = await fetch(`${API_BASE}/token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ address, password }),
      });
      const data = await safeJsonParse(apiRes);
      res.status(apiRes.status).json(data);
    } catch (err: any) {
      console.error("Error getting token:", err);
      res.status(500).json({ detail: "Server error obtaining auth token" });
    }
  });

  // 4. Create Fresh Mailbox in One Server Call (Atomic & Resilient with backoff)
  app.post("/api/mailbox/create", async (req, res) => {
    try {
      const { customUsername, chosenDomain } = req.body;

      // 1. Determine domain
      let domain = chosenDomain;
      let domains: string[] = ["emalupe.com", "biyac.com", "kuaidi2.com", "vintomaper.biz"];
      try {
        const domRes = await fetch(`${API_BASE}/domains?page=1`, {
          headers: { Accept: "application/json" },
        });
        if (domRes.ok) {
          const domData: any = await safeJsonParse(domRes);
          const active = (domData["hydra:member"] || [])
            .filter((d: any) => d.isActive)
            .map((d: any) => d.domain);
          if (active.length > 0) domains = active;
        }
      } catch {
        // use fallback domain list
      }

      if (chosenDomain && domains.includes(chosenDomain)) {
        domain = chosenDomain;
      } else {
        domain = domains[0];
      }

      const domainList = domain
        ? [domain, ...domains.filter((d) => d !== domain)]
        : domains;

      let lastError: any = null;

      for (let attempt = 0; attempt < Math.max(4, domainList.length); attempt++) {
        const tryDomain = domainList[attempt % domainList.length];
        const timePart = Date.now().toString(36).slice(-5);
        const randPart = Math.random().toString(36).slice(2, 8);
        const username =
          customUsername && customUsername.trim().length >= 3
            ? attempt === 0
              ? customUsername.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "")
              : `${customUsername.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "")}_${randPart.slice(0, 4)}`
            : `tmp_${timePart}_${randPart}`;

        const address = `${username}@${tryDomain}`;
        const password = `P@ss_${Math.random().toString(36).slice(2, 10)}!`;

        // Create account
        const accRes = await fetch(`${API_BASE}/accounts`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ address, password }),
        });

        if (!accRes.ok) {
          lastError = await safeJsonParse(accRes);
          // If rate limited or conflict, wait briefly before next attempt
          if (accRes.status === 429) {
            await new Promise((r) => setTimeout(r, 600 + attempt * 400));
          } else {
            await new Promise((r) => setTimeout(r, 200));
          }
          continue;
        }

        const accountData: any = await safeJsonParse(accRes);

        // Brief delay before obtaining token
        await new Promise((r) => setTimeout(r, 250));

        // Get token
        let tokenData: any = null;
        for (let tokAttempt = 0; tokAttempt < 3; tokAttempt++) {
          const tokRes = await fetch(`${API_BASE}/token`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({ address, password }),
          });

          if (tokRes.ok) {
            tokenData = await safeJsonParse(tokRes);
            break;
          }

          if (tokRes.status === 429) {
            await new Promise((r) => setTimeout(r, 700));
          } else {
            await new Promise((r) => setTimeout(r, 300));
          }
        }

        if (!tokenData || !tokenData.token) {
          continue;
        }

        return res.json({
          account: accountData,
          token: tokenData.token,
          password,
        });
      }

      return res.status(500).json({
        detail: "Unable to provision email account after multiple attempts.",
        error: lastError,
      });
    } catch (err: any) {
      console.error("Mailbox create error:", err);
      res.status(500).json({ detail: err.message || "Failed to create mailbox" });
    }
  });

  // 5. Get Account Me
  app.get("/api/me", async (req, res) => {
    try {
      const auth = req.headers.authorization;
      const apiRes = await fetch(`${API_BASE}/me`, {
        headers: {
          Accept: "application/json",
          Authorization: auth || "",
        },
      });
      const data = await safeJsonParse(apiRes);
      res.status(apiRes.status).json(data);
    } catch (err: any) {
      res.status(500).json({ detail: "Error verifying account" });
    }
  });

  // 6. Get Messages
  app.get("/api/messages", async (req, res) => {
    try {
      const auth = req.headers.authorization;
      const page = req.query.page || "1";
      const apiRes = await fetch(`${API_BASE}/messages?page=${page}`, {
        headers: {
          Accept: "application/json",
          Authorization: auth || "",
        },
      });
      const data = await safeJsonParse(apiRes);
      
      // If Mail.tm returned 429, don't break frontend polling - return empty list with ok
      if (apiRes.status === 429) {
        return res.status(200).json({
          "hydra:member": [],
          "hydra:totalItems": 0,
          _rateLimited: true,
        });
      }

      res.status(apiRes.status).json(data);
    } catch (err: any) {
      // Return empty messages instead of 500 to keep UI stable
      res.status(200).json({
        "hydra:member": [],
        "hydra:totalItems": 0,
      });
    }
  });

  // 7. Get Single Message
  app.get("/api/messages/:id", async (req, res) => {
    try {
      const auth = req.headers.authorization;
      const { id } = req.params;
      const apiRes = await fetch(`${API_BASE}/messages/${id}`, {
        headers: {
          Accept: "application/json",
          Authorization: auth || "",
        },
      });
      const data = await safeJsonParse(apiRes);
      res.status(apiRes.status).json(data);
    } catch (err: any) {
      res.status(500).json({ detail: "Error loading message" });
    }
  });

  // 8. Mark Message as Read
  app.patch("/api/messages/:id", async (req, res) => {
    try {
      const auth = req.headers.authorization;
      const { id } = req.params;
      const apiRes = await fetch(`${API_BASE}/messages/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/merge-patch+json",
          Accept: "application/json",
          Authorization: auth || "",
        },
        body: JSON.stringify(req.body),
      });
      res.status(apiRes.status).json({ success: apiRes.ok });
    } catch (err: any) {
      res.status(500).json({ detail: "Error updating message" });
    }
  });

  // 9. Delete Message
  app.delete("/api/messages/:id", async (req, res) => {
    try {
      const auth = req.headers.authorization;
      const { id } = req.params;
      const apiRes = await fetch(`${API_BASE}/messages/${id}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          Authorization: auth || "",
        },
      });
      res.status(apiRes.status).json({ success: apiRes.ok || apiRes.status === 204 });
    } catch (err: any) {
      res.status(500).json({ detail: "Error deleting message" });
    }
  });

  // 10. Delete Account
  app.delete("/api/accounts/:id", async (req, res) => {
    try {
      const auth = req.headers.authorization;
      const { id } = req.params;
      const apiRes = await fetch(`${API_BASE}/accounts/${id}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          Authorization: auth || "",
        },
      });
      res.status(apiRes.status).json({ success: apiRes.ok || apiRes.status === 204 });
    } catch (err: any) {
      res.status(500).json({ detail: "Error deleting account" });
    }
  });

  // 11. Download Attachment Proxy
  app.get("/api/attachment", async (req, res) => {
    try {
      const auth = req.headers.authorization;
      const downloadPath = req.query.url as string;
      if (!downloadPath) return res.status(400).send("Missing attachment url");

      const targetUrl = downloadPath.startsWith("http")
        ? downloadPath
        : `${API_BASE}${downloadPath.startsWith("/") ? downloadPath : "/" + downloadPath}`;

      const apiRes = await fetch(targetUrl, {
        headers: {
          Authorization: auth || "",
        },
      });

      if (!apiRes.ok) {
        return res.status(apiRes.status).send("Failed to download attachment");
      }

      const contentType = apiRes.headers.get("content-type") || "application/octet-stream";
      res.setHeader("Content-Type", contentType);
      const buffer = await apiRes.arrayBuffer();
      res.send(Buffer.from(buffer));
    } catch (err: any) {
      res.status(500).send("Server error downloading attachment");
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
