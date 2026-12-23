export type CaseItem = {
  id: string;
  serialNumber: string;
  caseNumber: string | null;
  status: string;
  matterType: string;
  caseType: string | null;
  filingDate: string | null;
  courtName: string | null;
  district: string | null;
  clientName: string | null;
};

export function matchesCase(item: CaseItem, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [
    item.serialNumber,
    item.caseNumber,
    item.matterType,
    item.caseType,
    item.clientName,
    item.courtName,
    item.district,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .includes(needle);
}
