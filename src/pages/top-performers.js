import { useEffect, useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

export default function TopPerformers() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch("/api/top-performers")
      .then((res) => res.json())
      .then(setData);
  }, []);

  if (!data.length) return <p className="p-6 text-gray-500">No data uploaded yet.</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Top 5 Best Performers</h1>

      <table className="min-w-full border mb-6">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-4 py-2">Symbol</th>
            <th className="border px-4 py-2">First Price</th>
            <th className="border px-4 py-2">Last Price</th>
            <th className="border px-4 py-2">% Gain</th>
          </tr>
        </thead>
        <tbody>
          {data.map((s) => (
            <tr key={s.symbol}>
              <td className="border px-4 py-2">{s.symbol}</td>
              <td className="border px-4 py-2">{s.first}</td>
              <td className="border px-4 py-2">{s.last}</td>
              <td className="border px-4 py-2 text-green-600 font-medium">{s.gain}%</td>
            </tr>
          ))}
        </tbody>
      </table>

      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="symbol" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="gain" stroke="#2563eb" name="% Gain" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
