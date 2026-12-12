'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import styles from './about.module.css'

const layers = [
  {
    label: 'Boundaries',
    name: 'Administrative boundaries',
    image: 'boundaries',
    alt: 'Relief map of Africa with administrative boundaries traced across the continent',
    dataset: 'admin-boundaries',
    color: '#e2cd92',
  },
  {
    label: 'Hydrology',
    name: 'Major rivers and lakes',
    image: 'hydrology',
    alt: 'Map of Africa with major river networks and lakes in bright blue',
    dataset: 'rivers',
    color: '#78d4e1',
  },
  {
    label: 'Land cover',
    name: 'Land cover classes',
    image: 'land-cover',
    alt: 'Continental map showing varied land cover classes from the Sahara to southern Africa',
    dataset: 'lulc',
    color: '#9cce7d',
  },
] as const

export default function AfricaPreview() {
  const [active, setActive] = useState(0)
  const layer = layers[active]

  return (
    <figure className={styles.preview} aria-label="Explore Africa by layer">
      <div className={styles.previewTabs} role="group" aria-label="Map layers">
        {layers.map(({ label }, index) => (
          <button key={label} type="button" aria-pressed={index === active} onClick={() => setActive(index)}>
            {label}
          </button>
        ))}
      </div>
      <div className={styles.map}>
        <Image key={layer.image} src={`/images/about/${layer.image}.webp`} alt={layer.alt}
          width={920} height={760} loading={active === 0 ? 'eager' : 'lazy'}
          fetchPriority={active === 0 ? 'high' : 'auto'} unoptimized />
      </div>
      <figcaption className={styles.previewCaption}>
        <div>
          <span className={styles.legendKey} style={{ backgroundColor: layer.color }} aria-hidden="true" />
          <Link href={`/datasets/${layer.dataset}`}>{layer.name} <ArrowUpRight size={13} aria-hidden="true" /></Link>
        </div>
        <p>Reference maps from <a href="https://worldview.earthdata.nasa.gov/">NASA</a> and <a href="https://www.naturalearthdata.com/">Natural Earth</a></p>
      </figcaption>
    </figure>
  )
}
