import { useEffect, useState } from "react";
import "./TicketList.css";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

type Technician = {
  id: number;
  fullName: string;
  activeTicketCount: number;
};

export default function TechnicianWorkload({ refreshKey }: { refreshKey: number }) {
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [manualRefreshKey, setManualRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadWorkload() {
      setLoading(true);
      setError(false);

      try {
        const response = await fetch(`${API_URL}/api/users/technicians/workload`, {
          credentials: "include",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Failed to fetch technician workload");
        const data: Technician[] = await response.json();

        if (!controller.signal.aborted) setTechnicians(data);
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadWorkload();
    return () => controller.abort();
  }, [refreshKey, manualRefreshKey]);

  return (
    <section className="ticket-list-card technician-workload" aria-labelledby="workload-heading">
      <div className="ticket-list-header">
        <h2 id="workload-heading">Obremenjenost tehnikov</h2>
        <p>Število odprtih zahtevkov in zahtevkov v obravnavi.</p>
      </div>
      <button
        type="button"
        disabled={loading}
        onClick={() => setManualRefreshKey((key) => key + 1)}
      >
        Osveži obremenjenost
      </button>
      {loading && <p role="status">Nalaganje obremenjenosti...</p>}
      {!loading && error && (
        <p className="list-error" role="alert">Obremenjenosti tehnikov ni bilo mogoče naložiti.</p>
      )}
      {!loading && !error && (
        technicians.length === 0 ? <p>Ni aktivnih tehnikov.</p> : (
          <div className="ticket-table-wrapper">
            <table className="ticket-table" aria-labelledby="workload-heading">
              <thead>
                <tr>
                  <th scope="col">Tehnik</th>
                  <th scope="col">Nedokončani zahtevki</th>
                </tr>
              </thead>
              <tbody>
                {technicians.map((technician) => (
                  <tr key={technician.id}>
                    <th scope="row">{technician.fullName}</th>
                    <td>{technician.activeTicketCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </section>
  );
}
