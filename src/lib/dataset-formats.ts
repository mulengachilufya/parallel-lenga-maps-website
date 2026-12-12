import type { DatasetSectionId } from './dataset-sections'
import { LIVE_DATASET_ROUTES } from './supabase'

type Format = 'GeoPackage' | 'Shapefile' | 'PDF' | 'GeoTIFF'

export const DATASET_FORMAT_LABELS: Record<Format, string> = {
  GeoPackage: 'GeoPackages',
  Shapefile: 'Shapefiles',
  PDF: 'PDFs',
  GeoTIFF: 'GeoTIFFs',
}

// Formats available in the country file listings. ZIP is packaging, not a GIS format.
export const DATASET_FORMATS: Record<DatasetSectionId, readonly Format[]> = {
  'admin-boundaries': ['Shapefile'],
  'rivers': ['GeoPackage'],
  'rainfall': ['GeoPackage', 'PDF', 'GeoTIFF'],
  'temperature': ['PDF', 'GeoTIFF'],
  'drought-index': ['GeoTIFF'],
  'aquifer': ['GeoPackage'],
  'protected-areas': ['Shapefile'],
  'watersheds': ['GeoPackage'],
  'population': ['GeoPackage', 'Shapefile', 'PDF', 'GeoTIFF'],
  'roads': ['GeoPackage', 'PDF'],
  'lulc': ['GeoTIFF'],
  'lakes': ['GeoPackage'],
  'soil': ['PDF', 'GeoTIFF'],
  'crop-production': ['GeoPackage', 'PDF'],
  'tree-cover-loss': ['GeoPackage', 'PDF'],
  'soil-nutrients': ['GeoPackage', 'PDF'],
  'mining-geology': ['GeoPackage', 'PDF'],
  'solar-wind': ['GeoPackage', 'PDF', 'GeoTIFF'],
  'crop-suitability': ['GeoPackage', 'PDF', 'GeoTIFF'],
  'built-up': ['GeoPackage', 'PDF', 'GeoTIFF'],
  'country-profiles': ['PDF'],
  'power-plants': ['GeoPackage', 'PDF'],
  'rivers-hydro': ['GeoPackage'],
}

export function datasetSection(id: number): DatasetSectionId | undefined {
  const section = LIVE_DATASET_ROUTES[id]?.split('section=')[1]
  return section && Object.hasOwn(DATASET_FORMATS, section) ? section as DatasetSectionId : undefined
}
