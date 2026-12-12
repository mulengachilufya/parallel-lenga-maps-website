import type { Dataset } from '@/lib/supabase'
import { DATASET_FORMAT_LABELS, DATASET_FORMATS, datasetSection } from '@/lib/dataset-formats'

const keywords: Record<number, string> = {
  1: 'adm0 adm1 adm2 districts provinces wards administrative units borders census boundaries',
  3: 'streams drainage waterways river network surface water flooding',
  4: 'lulc landcover landuse vegetation forest cropland urban wetlands',
  5: 'dry spells dry season meteorological drought water scarcity precipitation',
  6: 'groundwater water table hydrogeology transboundary water',
  8: 'demographics census people population density human settlements',
  9: 'road network routes paved unpaved transport accessibility highways infrastructure',
  11: 'soil types texture clay sand soilgrids',
  12: 'wildlife conservation biodiversity national parks game reserves',
  13: 'streams drainage waterways river network surface water flooding',
  14: 'basins subbasins water drainage watershed catchment flood',
  15: 'precipitation rain wet season climate water rainfall history',
  16: 'heat weather climate mean temperature',
  17: 'reservoirs waterbodies surface water lake',
  18: 'agriculture farm crops maize yield harvest mapspam',
  19: 'deforestation forests canopy loss trees carbon',
  20: 'fertility soil health nitrogen phosphorus organic carbon pH',
  21: 'mining minerals surface geology deposits mining infrastructure',
  22: 'renewables solar radiation wind speed photovoltaic energy',
  23: 'electricity generating stations grid capacity megawatts energy',
  24: 'agriculture land capability crop suitability farming suitability maize',
  25: 'buildings urban expansion urbanization settlements development',
}

const normalize = (input: string) => input.toLowerCase().normalize('NFKD')
  .replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim()

export function datasetSearchText(dataset: Dataset) {
  const section = datasetSection(dataset.id)
  return normalize([
    dataset.name, dataset.category, dataset.description, dataset.source,
    ...(section ? DATASET_FORMATS[section].flatMap((format) => [format, DATASET_FORMAT_LABELS[format]]) : [dataset.format]),
    dataset.resolution, dataset.epsg, dataset.licence, keywords[dataset.id],
    ...dataset.sources?.flatMap((source) => [source.name, source.institution, source.contribution]) ?? [],
  ].filter(Boolean).join(' '))
}

export function matchesDatasetQuery(text: string, query: string) {
  const words = normalize(query).split(' ').filter(Boolean)
  return words.every((word) => text.includes(word) || (word.length > 4 && word.endsWith('s') && text.includes(word.slice(0, -1))))
}
