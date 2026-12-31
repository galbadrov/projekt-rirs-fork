import { useEffect, useMemo, useState } from "react";
import { buildWorkloadView, type Technician, type WorkloadSort } from "./workloadView";
import "./TicketList.css";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export default function TechnicianWorkload({ refreshKey }: { refreshKey: number }) {
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [manualRefreshKey, setManualRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<WorkloadSort>("default");
  const { rows, technicianCount, totalActiveTicketCount } = useMemo(
    () => buildWorkloadView(technicians, search, sort),
    [technicians, search, sort],
  );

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
      <div>
        <label htmlFor="workload-search">Iskanje po imenu</label>
        <input
          id="workload-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.currentTarget.value)}
        />
        <label htmlFor="workload-sort">Razvrsti po</label>
        <select
          id="workload-sort"
          value={sort}
          onChange={(event) => setSort(event.currentTarget.value as WorkloadSort)}
        >
          <option value="default">Privzeto</option>
          <option value="nameAsc">Ime A–Ž</option>
          <option value="nameDesc">Ime Ž–A</option>
          <option value="countAsc">Najmanj zahtevkov</option>
          <option value="countDesc">Največ zahtevkov</option>
        </select>
        <button
          type="button"
          onClick={() => {
            setSearch("");
            setSort("default");
          }}
        >
          Ponastavi
        </button>
      </div>
      {loading && <p role="status">Nalaganje obremenjenosti...</p>}
      {!loading && error && (
        <p className="list-error" role="alert">Obremenjenosti tehnikov ni bilo mogoče naložiti.</p>
      )}
      {!loading && !error && (
        <p aria-live="polite" aria-atomic="true">
          Prikazanih tehnikov: {technicianCount}. Nedokončanih zahtevkov: {totalActiveTicketCount}.
        </p>
      )}
      {!loading && !error && (
        technicians.length === 0 ? (
          <p>Ni aktivnih tehnikov.</p>
        ) : rows.length === 0 ? (
          <p>Ni tehnikov, ki ustrezajo iskanju.</p>
        ) : (
          <div className="ticket-table-wrapper">
            <table className="ticket-table" aria-labelledby="workload-heading">
              <thead>
                <tr>
                  <th scope="col">Tehnik</th>
                  <th scope="col">Nedokončani zahtevki</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((technician) => (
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
