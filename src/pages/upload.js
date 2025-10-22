import { useState } from "react";

<a href="/top-performers" className="text-blue-600 underline">
  View Top 5 Performers
</a>


export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [top5, setTop5] = useState([]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please select a file");

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setLoading(false);

    if (res.ok) {
      setTop5(data.top5);
    } else {
      alert(data.error || "Error processing file");
    }
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>📈 Upload Stock Prices</h1>
      <form onSubmit={handleUpload} style={{ marginTop: "1rem" }}>
        <input
          type="file"
          accept=".csv"
          onChange={(e) => setFile(e.target.files[0])}
        />
        <button type="submit" disabled={loading} style={{ marginLeft: "1rem" }}>
          {loading ? "Uploading..." : "Upload"}
        </button>
      </form>

      {top5.length > 0 && (
        <div style={{ marginTop: "2rem" }}>
          <h2>Top 5 Performers</h2>
          <table border="1" cellPadding="8">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Gain (%)</th>
              </tr>
            </thead>
            <tbody>
              {top5.map((s) => (
                <tr key={s.symbol}>
                  <td>{s.symbol}</td>
                  <td>{s.gain}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
