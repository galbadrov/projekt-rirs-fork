import { describe, expect, it } from "vitest";
import { buildWorkloadView, type Technician, type WorkloadSort } from "./workloadView";

const technicians: readonly Technician[] = Object.freeze([
  Object.freeze({ id: 1, fullName: "Žan", activeTicketCount: 2 }),
  Object.freeze({ id: 2, fullName: "Črt", activeTicketCount: 10 }),
  Object.freeze({ id: 3, fullName: "Ana", activeTicketCount: 2 }),
  Object.freeze({ id: 4, fullName: "Špela", activeTicketCount: 0 }),
  Object.freeze({ id: 5, fullName: "Ana", activeTicketCount: 2 }),
  Object.freeze({ id: 6, fullName: "Cene", activeTicketCount: 0 }),
  Object.freeze({ id: 7, fullName: "Zala", activeTicketCount: 0 }),
]);

function ids(sort: WorkloadSort, search = "") {
  return buildWorkloadView(technicians, search, sort).rows.map((row) => row.id);
}

describe("buildWorkloadView", () => {
  it("privzeto ohrani vrstni red API in sešteje vse zahtevke", () => {
    const view = buildWorkloadView(technicians, "", "default");
    expect(view.rows).toEqual(technicians);
    expect(view.rows).not.toBe(technicians);
    expect(view.technicianCount).toBe(7);
    expect(view.totalActiveTicketCount).toBe(16);
  });

  it("prezre izraz iz samih presledkov", () => {
    expect(ids("default", "   ")).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("išče po delu imena brez razlikovanja velikosti črk in obrobnih presledkov", () => {
    expect(ids("default", "  aN  ")).toEqual([1, 3, 5]);
  });

  it("upošteva slovenske črke pri iskanju", () => {
    expect(ids("default", "žA")).toEqual([1]);
    expect(ids("default", "čR")).toEqual([2]);
    expect(ids("default", "šP")).toEqual([4]);
  });

  it("vrne ničelni povzetek brez zadetkov", () => {
    expect(buildWorkloadView(technicians, "Miha", "countDesc")).toEqual({
      rows: [], technicianCount: 0, totalActiveTicketCount: 0,
    });
  });

  it("vrne ničelni povzetek za prazen vhod", () => {
    expect(buildWorkloadView([], "", "default")).toEqual({
      rows: [], technicianCount: 0, totalActiveTicketCount: 0,
    });
  });

  it("razvrsti imena po slovenski abecedi v obeh smereh", () => {
    expect(ids("nameAsc")).toEqual([3, 5, 6, 2, 4, 7, 1]);
    expect(ids("nameDesc")).toEqual([1, 7, 4, 2, 6, 3, 5]);
  });

  it("razvrsti števila številčno in izenačenja vedno po imenu naraščajoče", () => {
    expect(ids("countAsc")).toEqual([6, 4, 7, 3, 5, 1, 2]);
    expect(ids("countDesc")).toEqual([2, 3, 5, 1, 6, 4, 7]);
  });

  it("pri popolnem izenačenju ohrani relativni vrstni red API", () => {
    const tied = [
      { id: 9, fullName: "Ana", activeTicketCount: 2 },
      { id: 1, fullName: "Ana", activeTicketCount: 2 },
    ];
    const sorts: WorkloadSort[] = ["default", "nameAsc", "nameDesc", "countAsc", "countDesc"];
    for (const sort of sorts) {
      expect(buildWorkloadView(tied, "", sort).rows).toEqual(tied);
    }
  });

  it("razvrsti in povzame samo filtrirane vrstice", () => {
    const view = buildWorkloadView(technicians, "an", "countDesc");
    expect(view.rows.map((row) => row.id)).toEqual([3, 5, 1]);
    expect(view.technicianCount).toBe(3);
    expect(view.totalActiveTicketCount).toBe(6);
  });

  it("ohrani vse tehnike z nič zahtevki", () => {
    const zeroCounts = technicians.filter((row) => row.activeTicketCount === 0);
    const view = buildWorkloadView(zeroCounts, "", "countAsc");
    expect(view.rows.map((row) => row.id)).toEqual([6, 4, 7]);
    expect(view.technicianCount).toBe(3);
    expect(view.totalActiveTicketCount).toBe(0);
  });

  it("ne spremeni zamrznjenega vhoda in po ponastavitvi obnovi vrstni red API", () => {
    const original = technicians.map((row) => ({ ...row }));
    buildWorkloadView(technicians, "", "nameDesc");
    buildWorkloadView(technicians, "an", "countAsc");
    expect(technicians).toEqual(original);
    expect(buildWorkloadView(technicians, "", "default").rows).toEqual(original);
  });
});
