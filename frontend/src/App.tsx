import { useEffect, useState } from "react";

type HealthResponse = {
  status: string;
  service: string;
};

export default function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json() as Promise<HealthResponse>;
      })
      .then(setHealth)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Failed to reach API");
      });
  }, []);

  return (
    <main style={{ fontFamily: "system-ui, sans-serif", padding: "2rem", maxWidth: "40rem" }}>
      <h1>Book Buy &amp; Sell</h1>
      <p>Full-stack starter environment (FastAPI + React/Vite).</p>
      <section>
        <h2>Backend Status</h2>
        {health && (
          <p>
            Connected to <code>{health.service}</code>: <strong>{health.status}</strong>
          </p>
        )}
        {error && <p style={{ color: "#b91c1c" }}>API unavailable: {error}</p>}
        {!health && !error && <p>Checking backend health...</p>}
      </section>
    </main>
  );
}
