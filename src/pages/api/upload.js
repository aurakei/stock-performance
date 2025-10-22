import formidable from "formidable";
import fs from "fs";
import Papa from "papaparse";
import { PrismaClient } from "@prisma/client";

export const config = {
  api: {
    bodyParser: false, // required for formidable
  },
};

const prisma = new PrismaClient();

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const form = formidable({ multiples: false, keepExtensions: true });

  form.parse(req, async (err, fields, files) => {
    if (err) return res.status(500).json({ error: "Error parsing file" });

    try {
      const file = files.file[0] || files.file;
      const csvData = fs.readFileSync(file.filepath, "utf8");

      const parsed = Papa.parse(csvData, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
      });

      const rows = parsed.data.map((r) => ({
        symbol: r.symbol || r.stock || r.Stock || "UNKNOWN",
        date: new Date(r.date || r.Date),
        price: parseFloat(r.price || r.Price),
      }));

      // create upload entry
      const upload = await prisma.upload.create({
        data: {
          stocks: {
            create: rows.map((r) => ({
              symbol: r.symbol,
              date: r.date,
              price: r.price,
            })),
          },
        },
        include: { stocks: true },
      });

      // compute performance per symbol
      const grouped = {};
      upload.stocks.forEach((s) => {
        if (!grouped[s.symbol]) grouped[s.symbol] = [];
        grouped[s.symbol].push(s);
      });

      const performances = Object.entries(grouped).map(([symbol, prices]) => {
        prices.sort((a, b) => new Date(a.date) - new Date(b.date));
        const first = prices[0].price;
        const last = prices[prices.length - 1].price;
        const gain = ((last - first) / first) * 100;
        return { symbol, gain: Number(gain.toFixed(2)) };
      });

      const top5 = performances.sort((a, b) => b.gain - a.gain).slice(0, 5);

      res.status(200).json({ top5 });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Server error" });
    }
  });
}
