import { unstable_cache } from 'next/cache'
import { readQgisRelease } from '@/lib/sales/qgis-distribution'
import { pluginPage } from '@/lib/sales/resilience-research'

const readRelease = unstable_cache(async () => {
  const page = await fetch(pluginPage, { signal: AbortSignal.timeout(3500) })
  if (!page.ok) throw new Error('QGIS repository request failed')
  const release = readQgisRelease(await page.text())
  if (!release) throw new Error('QGIS release statistics unavailable')
  return release
}, ['qgis-repository-release'], { revalidate: 3600 })

export async function qgisRepositoryRelease() {
  try {
    return await readRelease()
  } catch {
    return null
  }
}
