// Vercel Serverless Function: keeps the SheetDB URL on the server.
export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const sheet = typeof req.query.sheet === "string" ? req.query.sheet : "";
  const allowedSheets = new Set(["Prestasi", "Leaderboard"]);

  if (!allowedSheets.has(sheet)) {
    return res.status(400).json({ error: "Sheet tidak valid." });
  }

  const apiUrl = process.env.SHEETDB_API_URL;
  if (!apiUrl) {
    return res.status(500).json({ error: "Konfigurasi server belum tersedia." });
  }

  try {
    const target = new URL(apiUrl);
    target.searchParams.set("sheet", sheet);

    const upstream = await fetch(target.toString(), {
      method: "GET",
      headers: { "Accept": "application/json" },
      cache: "no-store"
    });

    const body = await upstream.text();
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json; charset=utf-8");

    if (!upstream.ok) {
      return res.status(upstream.status).send(body || JSON.stringify({ error: "SheetDB request failed." }));
    }

    return res.status(200).send(body);
  } catch (error) {
    console.error("SheetDB proxy error:", error);
    return res.status(502).json({ error: "Tidak dapat mengambil data dari SheetDB." });
  }
}
