const endpoint = (import.meta.env.VITE_GOOGLE_APPS_SCRIPT_URL as string | undefined)?.trim();

/**
 * Saves a row through the Apps Script web app. Resolves only when the script
 * itself answers { ok: true }, so callers can trust that the row was written.
 */
export async function saveToSheet(sheet: 'RSVP' | 'WISH', fields: Record<string, string>): Promise<void> {
  if (!endpoint) throw new Error('VITE_GOOGLE_APPS_SCRIPT_URL is not set, see google-apps-script/SETUP.md');

  const response = await fetch(endpoint, {
    method: 'POST',
    // A form-encoded body needs no CORS preflight, which Apps Script cannot answer.
    body: new URLSearchParams({ sheet, ...fields }),
    signal: AbortSignal.timeout(25000),
  });
  const result = await response.json();
  if (!response.ok || !result.ok) throw new Error(result.error || `HTTP ${response.status}`);
}
