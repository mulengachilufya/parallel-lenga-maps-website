import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight, ArrowUpRight, Award, Database, GraduationCap, Layers3, MapPin, ScanLine, Sprout, Users, type LucideIcon,
} from 'lucide-react'
import Footer from '@/components/Footer'
import { FREE_DATASET_LIMIT, PASSES } from '@/lib/pricing'
import AfricaPreview from './AfricaPreview'
import Testimonials, { testimonials } from './Testimonials'
import styles from './about.module.css'

const pluginUrl = 'https://plugins.qgis.org/plugins/qgis_dataset_catalog/'

export const metadata: Metadata = {
  title: 'About Lenga Maps | GIS Data and Intelligence for Africa',
  description: 'Lenga Maps centralizes 1,200+ geoprocessed GIS layers across 54 African countries, with an approved QGIS plugin and a shared browser workspace.',
}

type Recognition = {
  name: string
  relationship: string
  details: string
  href?: string
  mark?: LucideIcon
  logo?: { src: string; width: number; height: number }
}

const ecosystem: readonly Recognition[] = [
  {
    name: 'Geo Week 2027',
    relationship: 'Official media and supporting partner',
    details: 'February 23–25, 2027 · Salt Lake City, Utah, USA',
    href: 'https://www.geo-week.com/supporting-partners/',
    logo: { src: 'geo-week', width: 640, height: 143 },
  },
  {
    name: 'QGIS Official Plugin Repository',
    relationship: 'Approved plugin · ID 7176',
    details: 'Install Lenga Maps from the QGIS Plugin Manager or view the repository listing.',
    href: pluginUrl,
    logo: { src: 'qgis', width: 418, height: 200 },
  },
]

const recognition: readonly Recognition[] = [
  {
    name: 'World Summit Awards 2026',
    relationship: 'National nominee · Zambia',
    details: 'Environment & Green Energy',
    href: 'https://wsa-global.org/',
    logo: { src: 'wsa-nominee', width: 630, height: 350 },
  },
  {
    name: 'PachiPanda Innovation Challenge',
    mark: Sprout,
    relationship: 'Top 50 semi-finalist · Zambia',
    details: 'The national round of the 2026 challenge by MTN Zambia Foundation, WWF Zambia, and Jacaranda Hub.',
  },
  {
    name: 'Middlesex University London',
    mark: GraduationCap,
    relationship: 'Selected accelerator cohort',
    details: 'Green Tech for Africa and the SME FinBio Nature-Positive Accelerator.',
    href: 'https://www.mdx.ac.uk/',
  },
  {
    name: 'ZICTA ICT Innovation Programme',
    mark: ScanLine,
    relationship: 'Shortlisted innovator · Zambia',
    details: 'Selected for the next stage of the 2026 national programme.',
  },
]

const stats = [
  { value: '1,200+', label: 'Geoprocessed GIS layers' },
  { value: '54', label: 'African countries covered' },
  { value: 'EPSG:4326', label: 'Standardized, analysis-ready layers' },
  { value: 'QGIS + Web', label: 'Official plugin and real-time workspace' },
]

function ProofCard({ entry }: { entry: Recognition }) {
  const Mark = entry.mark ?? Award
  return (
    <article className={styles.proofCard}>
      <div className={entry.logo ? styles.logoWell : styles.programmeMark}>
        {entry.logo ? (
          <Image src={`/images/about/${entry.logo.src}.webp`} alt="" width={entry.logo.width}
            height={entry.logo.height} unoptimized />
        ) : <Mark size={22} strokeWidth={1.6} aria-hidden="true" />}
      </div>
      <div className={styles.proofCopy}>
        <h4>{entry.href ? <a href={entry.href}>{entry.name} <ArrowUpRight size={15} aria-hidden="true" /></a> : entry.name}</h4>
        <p className={styles.relationship}>{entry.relationship}</p>
        <p className={styles.proofDetails}>{entry.details}</p>
      </div>
    </article>
  )
}

export default function AboutPage() {
  return (
    <>
      <div className={styles.page}>
        <section className={styles.hero} aria-labelledby="about-title">
          <div className={`${styles.frame} ${styles.heroLayout}`}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>About Lenga Maps</p>
              <h1 id="about-title" className="font-display">
                Unmasking Africa <span>with Data and Intelligence.</span>
              </h1>
              <p>We bring Africa’s environmental, hydrological, climate, and spatial data into one analysis-ready GIS catalog.</p>
              <div className={styles.actions}>
                <Link href="/datasets" className={styles.goldButton}>Explore the catalog <ArrowRight size={17} aria-hidden="true" /></Link>
                <a href={pluginUrl} className={styles.outlineButton}>Install QGIS plugin <ArrowUpRight size={16} aria-hidden="true" /></a>
              </div>
            </div>
            <AfricaPreview />
          </div>
        </section>

        <dl className={`${styles.frame} ${styles.stats}`} aria-label="Lenga Maps at a glance">
          {stats.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd className="font-display">{value}</dd>
            </div>
          ))}
        </dl>

        <section className={`${styles.frame} ${styles.section}`} aria-labelledby="recognition-title">
          <h2 id="recognition-title" className={`${styles.sectionTitle} font-display`}>Partnerships &amp; recognition</h2>
          <div className={styles.proofGroup}>
            <h3>Industry &amp; ecosystem</h3>
            <div className={styles.ecosystem}>
              {ecosystem.map((entry) => <ProofCard key={entry.name} entry={entry} />)}
            </div>
          </div>
          <div className={styles.proofGroup}>
            <h3>Global &amp; national recognition</h3>
            <div className={styles.recognition}>
              {recognition.map((entry) => <ProofCard key={entry.name} entry={entry} />)}
            </div>
          </div>
          <p className={styles.attribution}>QGIS artwork from the <a href="https://qgis.org/styleguide/">QGIS Visual Style Guide</a>.</p>
        </section>

        <section className={styles.story} aria-labelledby="origin-title">
          <div className={`${styles.frame} ${styles.storyLayout}`}>
            <div className={styles.origin}>
              <p className={styles.eyebrow}>Built in Zambia</p>
              <h2 id="origin-title" className={`${styles.sectionTitle} font-display`}>GIS work should start with usable data.</h2>
              <p>Across Sub-Saharan Africa, broken national portals, missing projections, and incompatible files made assembling baseline data its own project. We estimated that finding and preparing those layers could consume up to 80% of the work.</p>
              <p>Lenga Maps brings those layers together. We process data by country, standardize the coordinate reference system, and preserve source attribution so GIS teams can get to analysis sooner.</p>
              <ol className={styles.pipeline} aria-label="How we prepare GIS layers">
                <li><Database size={21} aria-hidden="true" /><strong>Source</strong><span>Find and document data</span></li>
                <li><ScanLine size={21} aria-hidden="true" /><strong>Process</strong><span>Clip and reproject</span></li>
                <li><Layers3 size={21} aria-hidden="true" /><strong>Publish</strong><span>Package by country</span></li>
              </ol>
            </div>

            <aside className={styles.founder} aria-labelledby="founder-name">
              <p className={styles.eyebrow}>Founder</p>
              <h3 id="founder-name" className="font-display">Mulenga Chilufya</h3>
              <ul>
                <li><GraduationCap size={20} aria-hidden="true" /><div><strong>Environmental Engineering graduate</strong><p>Copperbelt University, Zambia</p></div></li>
                <li><Award size={20} aria-hidden="true" /><div><strong>Registered Student Engineer</strong><p>Engineering Institution of Zambia (EIZ)</p></div></li>
                <li><Sprout size={20} aria-hidden="true" /><div><strong>Board of Directors member</strong><p>ThinkOcean</p></div></li>
              </ul>
            </aside>
          </div>
        </section>

        <div className={styles.frame}>
          <Testimonials entries={testimonials} />
        </div>

        <section className={`${styles.frame} ${styles.final}`} aria-labelledby="access-title">
          <div className={styles.finalContent}>
            <div>
              <h2 id="access-title" className={`${styles.sectionTitle} font-display`}>Work with the data</h2>
              <p>Choose {FREE_DATASET_LIMIT} datasets free. Get full catalog access for <Link href="/pricing">US${PASSES.pass_1m.price} a month</Link>.</p>
              <div className={styles.actions}>
                <Link href="/datasets" className={styles.goldButton}>Explore the catalog <ArrowRight size={17} aria-hidden="true" /></Link>
                <a href={pluginUrl} className={styles.outlineButton}>Install QGIS plugin <ArrowUpRight size={16} aria-hidden="true" /></a>
              </div>
            </div>
            <div className={styles.workspace}>
              <div className={styles.workspaceHead}><Users size={19} aria-hidden="true" /><h3>Team Workspace</h3></div>
              <p><MapPin size={16} aria-hidden="true" /> Pin comments and send real-time voice notes on shared project maps in your browser.</p>
              <Link href="/workspace" className={styles.textLink}>Launch workspace <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </>
  )
}
