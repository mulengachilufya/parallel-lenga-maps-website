'use client'

import type { DatasetSectionId } from '@/lib/dataset-sections'
// Dataset section components
import AdminBoundariesList  from '@/components/AdminBoundariesList'
import HydrologyList        from '@/components/HydrologyList'
import RiversList           from '@/components/RiversList'
import WatershedsList       from '@/components/WatershedsList'
import RainfallClimateList  from '@/components/RainfallClimateList'
import AquiferList          from '@/components/AquiferList'
import LulcList             from '@/components/LulcList'
import PopulationList       from '@/components/PopulationList'
import ProtectedAreasList   from '@/components/ProtectedAreasList'
import RoadsList            from '@/components/RoadsList'
import SoilList             from '@/components/SoilList'
import CatalogList          from '@/components/CatalogList'

// ─── Section registry ─────────────────────────────────────────
// Every live dataset section maps to a component.
// The component always renders — access control happens inside
// each component's download button via DownloadGateContext.
const SECTIONS: Record<DatasetSectionId, () => React.ReactNode> = {
  'admin-boundaries': () => <AdminBoundariesList />,
  'rivers': () => <RiversList />,
  'rainfall': () => <><CatalogList slug="rainfall" hideWhenEmpty /><div className="mt-8"><RainfallClimateList layerType="rainfall" /></div></>,
  'temperature': () => <RainfallClimateList layerType="temperature" />,
  'drought-index': () => <RainfallClimateList layerType="drought_index" />,
  'aquifer': () => <AquiferList />,
  'protected-areas': () => <ProtectedAreasList />,
  'watersheds': () => <WatershedsList />,
  'population': () => <><PopulationList /><div className="mt-8"><CatalogList slug="population" hideWhenEmpty /></div></>,
  'roads': () => <><CatalogList slug="roads" hideWhenEmpty /><div className="mt-8"><RoadsList /></div></>,
  'lulc': () => <LulcList />,
  'lakes': () => <HydrologyList layerType="lakes" />,
  'soil': () => <SoilList />,
  'crop-production': () => <CatalogList slug="crop-production" />,
  'tree-cover-loss': () => <CatalogList slug="tree-cover-loss" />,
  'soil-nutrients': () => <CatalogList slug="soil-nutrients" />,
  'mining-geology': () => <CatalogList slug="mining-geology" />,
  'solar-wind': () => <CatalogList slug="solar-wind" />,
  'crop-suitability': () => <CatalogList slug="crop-suitability" />,
  'built-up': () => <CatalogList slug="built-up" />,
  'country-profiles': () => <CatalogList slug="country-profiles" />,
  'power-plants': () => <CatalogList slug="power-plants" />,
  'rivers-hydro': () => <HydrologyList layerType="rivers" />,
}

export default function DatasetSectionFiles({ section }: { section: DatasetSectionId }) {
  return SECTIONS[section]()
}
