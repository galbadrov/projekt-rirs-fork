export type Technician = {
  id: number;
  fullName: string;
  activeTicketCount: number;
};

export type WorkloadSort = "default" | "nameAsc" | "nameDesc" | "countAsc" | "countDesc";

const collator = new Intl.Collator("sl-SI", { sensitivity: "accent" });

function compareNames(a: Technician, b: Technician) {
  return collator.compare(a.fullName, b.fullName);
}

export function buildWorkloadView(
  technicians: readonly Technician[],
  search: string,
  sort: WorkloadSort,
) {
  const query = search.trim().toLocaleLowerCase("sl-SI");
  const rows = technicians.filter((technician) =>
    technician.fullName.toLocaleLowerCase("sl-SI").includes(query),
  );

  switch (sort) {
    case "nameAsc":
      rows.sort(compareNames);
      break;
    case "nameDesc":
      rows.sort((a, b) => compareNames(b, a));
      break;
    case "countAsc":
      rows.sort((a, b) => a.activeTicketCount - b.activeTicketCount || compareNames(a, b));
      break;
    case "countDesc":
      rows.sort((a, b) => b.activeTicketCount - a.activeTicketCount || compareNames(a, b));
      break;
  }

  return {
    rows,
    technicianCount: rows.length,
    totalActiveTicketCount: rows.reduce((sum, technician) => sum + technician.activeTicketCount, 0),
  };
}
