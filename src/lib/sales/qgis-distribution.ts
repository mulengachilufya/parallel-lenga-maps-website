// The official plugin detail page lists downloads by release. Report the first
// release in its Versions table so this number always has a version attached.
export function readQgisRelease(html: string): { version: string; downloads: number } | null {
  for (const row of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const version = row[1].match(/href=["']\/plugins\/qgis_dataset_catalog\/version\/([\w.+-]+)\//i)?.[1]
    const downloads = row[1].match(/<td\b[^>]*class=["'][^"']*\bdownloads\b[^"']*["'][^>]*>\s*([\d,]+)\s*<\/td>/i)?.[1]
    if (!version || downloads === undefined) continue
    const count = Number(downloads.replaceAll(',', ''))
    return Number.isSafeInteger(count) ? { version, downloads: count } : null
  }
  return null
}
