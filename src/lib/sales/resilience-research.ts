import { fundedOpportunities } from './funded-opportunities'
import { regionalProspects } from './regional-prospects'

export type ResearchKind = 'deal' | 'supply' | 'adoption'
export type Delivery = 'catalog' | 'licensed' | 'infrastructure' | 'project'

export type ResearchBrief = {
  id: string
  entryId: string
  kind: ResearchKind
  organization: string
  sector: string
  region?: string
  catalogCountry?: string
  spend?: string
  opportunity?: { status: 'Open notice' | 'Verify deadline' | 'Watchlist'; deadline?: string; route: string }
  contact: string
  contactSite?: string
  source: string
  priority: 'Start here' | 'Validate next' | 'Conditional'
  reason: string
  decision: string
  data: string
  gap: string
  next: string
  subject: string
  ask: string
  datasets?: readonly string[]
  delivery?: Delivery
}

export const regionalOutlooks = [
  { label: 'Southern Africa', url: 'https://fews.net/southern-africa' },
  { label: 'East Africa', url: 'https://fews.net/east-africa/seasonal-monitor/november-2026' },
  { label: 'Global outlook', url: 'https://knowledge4policy.ec.europa.eu/publication/effects-el-nino-global-food-security-nutrition-issue-3-november-2026_en' },
]
export const pluginPage = 'https://plugins.qgis.org/plugins/qgis_dataset_catalog/'
export const linkedinAnalytics = 'https://www.linkedin.com/help/linkedin/answer/a701208'
export const researchDate = '10 December 2026'

export const briefs: readonly ResearchBrief[] = [
  ...fundedOpportunities,
  ...regionalProspects,
  {
    id: 'zambia-sugar', entryId: '5f10d5aa-6c39-4fa2-a67c-000000000001', kind: 'deal', organization: 'Zambia Sugar', sector: 'Agriculture and irrigation',
    contact: 'Agriculture or Irrigation Operations lead, Nakambala',
    source: 'https://zamsugar.co.zm/agriculture/',
    priority: 'Start here',
    reason: 'The company identifies the Kafue as Nakambala’s primary irrigation source and has reported drought-related production impacts. There is a defined site and an operational decision to test.',
    decision: 'Which irrigation blocks should the team inspect or prioritize when water becomes constrained?',
    data: 'Start with historical rainfall and dry spells, soils, and watershed context. Overlay the estate’s block boundaries for a QGIS prototype.',
    gap: 'Ask for block boundaries, irrigation restrictions, and local rainfall or intake observations. Check open imagery first. Price commercial imagery only if resolution, cloud cover, or cadence prevents the agreed decision.',
    next: 'Ask which weekly decision is hardest, how it is made today, and whether Operations would sponsor a one-estate pilot.',
    subject: 'A small dry-spell and irrigation mapping pilot at Nakambala',
    ask: 'I read your agriculture update on the Kafue intake and drought impacts at Nakambala. Lenga Maps can prepare a QGIS baseline to test whether rainfall history, soils and catchment context help your team prioritize field checks. Would your irrigation lead be open to a 20-minute call about one decision and one area to pilot?',
    datasets: ['rainfall', 'drought-index', 'soil', 'watersheds'], delivery: 'catalog',
  },
  {
    id: 'zesco', entryId: '5f10d5aa-6c39-4fa2-a67c-000000000002', kind: 'deal', organization: 'ZESCO', sector: 'Hydropower and energy planning',
    contact: 'Generation Directorate, hydrology or operations planning',
    source: 'https://www.zesco.co.zm/generation',
    priority: 'Validate next',
    reason: 'ZESCO operates Kariba North Bank. A public reservoir authority already supplies operational observations, so the added value would be integrating data into a real planning workflow.',
    decision: 'Which weekly generation planning review needs catchment, inflow and reservoir context in one place?',
    data: 'Combine catchment boundaries and historical rainfall with approved reservoir levels, inflow gauges and an existing internal baseline.',
    gap: 'Zambezi River Authority is the upstream source to check for feed access and permitted use. Validate refresh cadence, missing readings, and who owns sign-off. Historical GIS layers alone do not predict available generation.',
    next: 'Confirm the decision and review owner at ZESCO. Then ask ZRA about the specific gauges and data delivery terms. Test one catchment with one weekly brief first.',
    subject: 'Kariba catchment data for a weekly generation review',
    ask: 'Your Generation Directorate profile highlights Kariba North Bank. Lenga Maps is exploring a scoped pilot that would combine catchment maps and rainfall history with existing authorized hydrology records for a weekly review. Is there a planning decision where assembling those inputs currently takes time?',
    datasets: ['watersheds', 'rivers', 'lakes', 'rainfall'], delivery: 'infrastructure',
  },
  {
    id: 'mayfair', entryId: '5f10d5aa-6c39-4fa2-a67c-000000000003', kind: 'deal', organization: 'Mayfair Zambia', sector: 'Agricultural insurance',
    contact: 'Agriculture insurance product lead or actuarial team',
    source: 'https://zm.mayfairinsurance.africa/solutions/agriculture-insurance/crop-insurance/',
    priority: 'Validate next',
    reason: 'Mayfair offers crop insurance and has public weather-index experience. A historical review gives the buyer a testable outcome before discussing any live use.',
    decision: 'Where did the weather index and observed farm losses diverge in past seasons?',
    data: 'Compare rainfall and dry-spell histories by zone with approved gauge, loss or crop-cut records and the client’s existing triggers.',
    gap: 'The insurer must validate its trigger rules, ground observations, and data rights. Scope the pilot as retrospective analysis, with insurer approval required before any operational payout use.',
    next: 'Ask the product or actuarial lead for representative zones, the historical baseline they use, and what result would warrant a paid second phase.',
    subject: 'Historical dry-spell analysis for crop insurance zones',
    ask: 'I saw that Mayfair Zambia offers crop insurance. Lenga Maps is exploring a retrospective GIS pilot that would compare rainfall and dry spells against the observations your team already trusts. Would your agricultural insurance or actuarial team be open to discussing one example zone and what would make a comparison actionable?',
    datasets: ['rainfall', 'drought-index', 'crop-production', 'admin-boundaries'], delivery: 'catalog',
  },
  {
    id: 'wfp-zambia', entryId: '5f10d5aa-6c39-4fa2-a67c-000000000004', kind: 'deal', organization: 'WFP Zambia', sector: 'Humanitarian anticipatory action',
    contact: 'Zambia country office, anticipatory action or programme monitoring lead',
    source: 'https://www.wfp.org/countries/zambia',
    priority: 'Conditional',
    reason: 'WFP Zambia already supports resilience and co-leads anticipatory work. The conversation is only worthwhile if Lenga Maps fills a gap in existing government-led systems.',
    decision: 'Which districts should be checked first for early action or field verification?',
    data: 'Join district boundaries, population, rainfall and drought history to approved vulnerability and trigger indicators.',
    gap: 'Use approved vulnerability inputs, verify current boundaries, and avoid personal beneficiary data for the first pilot. Ask about the existing system and procurement route.',
    next: 'Ask what mapping or update work is still manual in the current workflow and whether a district-level prototype would add value.',
    subject: 'GIS support for one district-level anticipatory action workflow',
    ask: 'Your Zambia programme describes work on shock-responsive systems. Could we learn whether any district mapping or data preparation remains manual in your current anticipatory action workflow? If there is a gap, we can discuss a small pilot using existing country-approved indicators.',
    datasets: ['admin-boundaries', 'population', 'rainfall', 'drought-index'], delivery: 'infrastructure',
  },
  {
    id: 'zra', entryId: '5f10d5aa-6c39-4fa2-a67c-000000000005', kind: 'supply', organization: 'Zambezi River Authority', sector: 'Reservoir and river gauges',
    contact: 'Hydrology or hydrometric data team',
    source: 'https://www.zambezira.org/hydrology/kariba-reservoir-data',
    priority: 'Start here',
    reason: 'ZRA publishes Kariba levels, storage and discharge. It is the first data custodian to check once the buyer identifies the relevant catchment inputs.',
    decision: 'Can Lenga Maps access and refresh the exact reservoir and inflow series for an approved pilot?',
    data: 'Request a sample, station identifiers, units, observation cadence, quality flags, historical depth and access method.',
    gap: 'Confirm whether Lenga Maps can cache values, show derived maps, and share outputs with named customers. Public visibility alone leaves these terms open.',
    next: 'After buyer discovery, send the period and stations to Hydrology for a sample and written permitted-use terms.',
    subject: 'Data access inquiry for a scoped Kariba hydrology pilot',
    ask: 'I found your published Kariba reservoir series. For a scoped catchment pilot, could your Hydrology team advise on sample data, historical coverage, update cadence and the terms for incorporating the records or derived maps into a dashboard shared with a named customer?',
  },
  {
    id: 'zmd', entryId: '5f10d5aa-6c39-4fa2-a67c-000000000006', kind: 'supply', organization: 'Zambia Meteorological Department', sector: 'Weather observations and official outlooks',
    contact: 'Climate services or the data request desk',
    source: 'https://zmd.gov.zm/',
    priority: 'Validate next',
    reason: 'ZMD provides official forecasts, agrometeorological products and a data request route. Gauge observations can help assess whether a satellite baseline works locally.',
    decision: 'Can approved station history validate a dry-spell indicator for the buyer’s area?',
    data: 'Request station identifiers, daily variables, available years, quality flags and metadata for the confirmed area.',
    gap: 'Ask about coverage gaps, fees, commercial use, redistribution restrictions and how ZMD should be attributed.',
    next: 'When the pilot locations are agreed, use the official data request channel and ask for a representative sample and permitted-use terms.',
    subject: 'Station rainfall data request for a scoped resilience pilot',
    ask: 'Your website provides an official data request route. For a small GIS pilot we would like to compare satellite rainfall history with suitable station records. Could Climate Services advise on sample availability, coverage, fees and terms for using the data in customer-facing derived outputs?',
  },
  {
    id: 'planet', entryId: '5f10d5aa-6c39-4fa2-a67c-000000000007', kind: 'supply', organization: 'Planet', sector: 'Commercial satellite imagery',
    contact: 'Agriculture commercial sales or licensing',
    source: 'https://support.planet.com/hc/en-us/articles/38619684446365-Purchase-options-for-Planet-imagery-and-data',
    priority: 'Conditional',
    reason: 'Planet offers recurring imagery. It is a candidate only when the confirmed buyer requirement exceeds the open-data baseline.',
    decision: 'Would licensed imagery give the needed field-level detail or refresh cadence at a viable price?',
    data: 'Ask for a sample for the same area and dates as the baseline. Compare usable cloud-free observations, resolution, latency and export options.',
    gap: 'Get separate written prices and rights for raw redistribution, maps and derived products, named tenants, and serving via an API.',
    next: 'Send a confirmed area and test criteria for a conditional quote after open imagery fails the buyer’s acceptance test.',
    subject: 'Sample and license options for agricultural monitoring in Zambia',
    ask: 'Lenga Maps is scoping an agricultural monitoring pilot in Zambia. Could your commercial team advise on a sample and conditional quote for a specific estate, including the terms for sharing derived maps with named customers? We will confirm the area, period and refresh needs before a quote.',
  },
  {
    id: 'unza', entryId: '5f10d5aa-6c39-4fa2-a67c-000000000008', kind: 'adoption', organization: 'University of Zambia', sector: 'GIS distribution and training',
    contact: 'GIS laboratory coordinator or a lecturer running GIS practicals',
    source: 'https://www.unza.ac.zm/natural-and-applied-sciences/geographical-sciences-environmental-and-planning',
    priority: 'Start here',
    reason: 'The department has a GIS laboratory and a meteorological station. A practical puts the QGIS plugin directly into a workflow that already exists.',
    decision: 'Would one class use the QGIS plugin to reproduce a Zambia dry-spell map?',
    data: 'Offer a ready-to-use practical with a tagged class link and a Zambia rainfall and districts example.',
    gap: 'Confirm lab setup and teaching schedule. Keep student information out of the agreement unless the practical requires it.',
    next: 'Ask one lecturer to run one practical. Discuss an adoption MOU once there is a sponsor and a recurring cohort.',
    subject: 'A ready-to-run QGIS dry-spell practical for one GIS class',
    ask: 'I saw that your department operates a GIS laboratory and a meteorological station. I run Lenga Maps and would like to share a short QGIS practical on mapping dry spells in Zambia. Would a GIS lecturer be interested in trying it in one class and telling us what would make it worth using again?',
  },
]

export function outreachDraft(brief: ResearchBrief) {
  return `Subject: ${brief.subject}\n\nHello,\n\n${brief.ask}\n\nBest,\nMulenga\nLenga Maps`
}
