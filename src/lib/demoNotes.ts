// Las notas del equipo de demostración (demogen001) están cargadas en inglés
// en la base. Nota original → clave en el namespace "DemoNotes" de messages/.
// Si alguien edita la nota, deja de coincidir y se muestra la original.
const DEMO_NOTE_KEYS: Record<string, string> = {
  "Replaced fuel filter and cleaned injectors after a minor performance dip. Resolved.": "repair",
  "Load bank test performed at 100% capacity for 2 hours. Passed all performance checks.": "loadTest",
  "Full oil and filter change per manufacturer schedule. No abnormal wear detected.": "oilChange",
  "250-hour scheduled service: oil sample analysis, belt inspection, coolant check.": "service250",
  "Initial installation and commissioning inspection. All systems nominal.": "commissioning",
};

export function demoNoteKey(note: string | null): string | null {
  return (note && DEMO_NOTE_KEYS[note.trim()]) || null;
}
