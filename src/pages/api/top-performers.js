import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export default async function handler(req, res) {
  try {
    // Fetch all stock prices
    const stocks = await prisma.stockPrice.findMany({
      orderBy: { symbol: "asc" },
    });

    if (!stocks.length) {
      return res.status(200).json({ message: "No data available yet" });
    }

    // Group by symbol
    const grouped = stocks.reduce((acc, s) => {
      if (!acc[s.symbol]) acc[s.symbol] = [];
      acc[s.symbol].push(s);
      return acc;
    }, {});

    // Calculate gain for each symbol
    const performers = Object.entries(grouped).map(([symbol, records]) => {
      const sorted = records.sort(
        (a, b) => new Date(a.date) - new Date(b.date)
      );
      const gain = sorted[sorted.length - 1].price - sorted[0].price;
      return { symbol, gain };
    });

    // Get top 5 performers
    const top5 = performers
      .sort((a, b) => b.gain - a.gain)
      .slice(0, 5);

    res.status(200).json(top5);
  } catch (error) {
    console.error("❌ Error fetching top performers:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
}
