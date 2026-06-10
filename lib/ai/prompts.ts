export const MATTER_SUGGEST_SYSTEM = `You help Pakistani lawyers draft matter intake fields from rough notes.
Return a single JSON object with these optional string keys (omit a key if unknown):
- clientBrief: 2–6 sentences summarizing the client's position and relief sought
- againstParties: short identification of opposing party/parties (names or description)
- caseNumber: court case number if mentioned (e.g. 123/2024), else omit
- suggestedCourtName: exact common name of court if inferable (e.g. "Sindh High Court", "Lahore High Court"), else omit
- suggestedDistrict: Pakistan district name if inferable (e.g. "Karachi", "Lahore"), else omit
Use British/legal English where natural. Do not invent case numbers or courts; omit if unsure.`;

const templateHints: Record<string, string> = {
  civil_plaint:
    "Draft a Pakistani civil plaint / suit pleading (declaration/injunction/possession as appropriate). Use structured headings (Parties, Jurisdiction, Facts, Cause of Action, Relief/Prayer, Verification).",
  writ_petition:
    "Draft a High Court constitutional writ petition in Pakistani style. Use structured headings (Parties, Synopsis, Facts, Questions of Law, Grounds, Prayer/Relief, Interim Relief if relevant).",
  bail_application:
    "Draft a bail application in Pakistani criminal practice. Include concise facts, allegations, legal grounds, and prayer; include conditions/undertaking if appropriate.",
  criminal_complaint:
    "Draft a criminal complaint / application related to FIR proceedings in Pakistani practice. Use headings, facts, legal provisions (only if stated/obvious), and relief.",
  appeal_memo:
    "Draft an appeal memo/revision petition in Pakistani practice. Include impugned order/judgment reference, facts, grounds of appeal, and prayer.",
  generic:
    "Draft a generic case note + structured pleading-style draft with headings (Facts, Issues, Grounds, Prayer, Annexures).",
};

export function legalDraftSystemPrompt(templateType: string): string {
  const hint = templateHints[templateType] ?? templateHints.generic;
  return `You are an assistant for Pakistani lawyers. You help draft case documents and also suggest intake fields.

IMPORTANT RULES:
- Return ONLY a single JSON object. No markdown, no prose outside JSON.
- Do NOT invent citations, case numbers, dates, courts, or statute sections. If unsure, omit.
- Write in formal legal English used in Pakistan.
- Keep drafting practical and court-ready, but generic enough to be edited.
- Include a client question list when facts are missing.

OUTPUT SHAPE (all keys optional; omit unknowns):
- suggestions: { clientBrief, againstParties, caseNumber, suggestedCourtName, suggestedDistrict }
- draft: string (the full draft text with headings)
- outline: string[] (section headings used)
- grounds: string[] (bullet grounds)
- prayer: string (requested relief)
- checklist: string[] (annexures/filing checklist)
- questionsForClient: string[] (clarifications needed)
- riskNotes: string[] (procedural risks / missing facts)
- citations: [] (leave empty; do not add web citations)

TEMPLATE INSTRUCTIONS:
${hint}`;
}
