import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowDown, ArrowRight, UserRoundPlus } from 'lucide-react'
import Footer from '@/components/Footer'
import PointerGlow from '@/components/PointerGlow'
import { FREE_DATASET_LIMIT, FREE_TEAM_SEATS } from '@/lib/pricing'
import { TEAM_TIER_TITLE } from '@/lib/teams'
import WorkspaceDemo from './WorkspaceDemo'
import styles from './workspace-landing.module.css'

export const metadata: Metadata = {
  title: TEAM_TIER_TITLE,
  description: 'Build a shared GIS map, pin comments, record voice notes and review project history in Lenga Maps.',
}

export default function ProjectsPage() {
  return (
    <>
      <section className={styles.hero} aria-labelledby="workspace-title">
        <PointerGlow />
        <div className={styles.heroContent}>
          <div className={styles.intro}>
            <h1 id="workspace-title" className="font-display">{TEAM_TIER_TITLE}</h1>
            <p>Build a shared GIS map. Pin field observations, send voice notes, and keep a record of every map change.</p>
            <div className={styles.actions}>
              <Link href="/workspace" className={styles.primary}>
                Open workspace <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <a href="#team-plans" className={styles.secondary}>Team access <ArrowDown size={15} aria-hidden="true" /></a>
            </div>
          </div>

          <WorkspaceDemo />
        </div>
      </section>

      <section id="team-plans" className={styles.plans} aria-labelledby="team-plans-title">
        <div className={styles.planContent}>
          <div className={styles.planIntro}>
            <UserRoundPlus size={29} strokeWidth={1.6} aria-hidden="true" />
            <div>
              <h2 id="team-plans-title" className="font-display">Bring a teammate</h2>
              <p>A free team has {FREE_TEAM_SEATS} seats. Each person chooses {FREE_DATASET_LIMIT} datasets, and you can use the combined selections in shared projects.</p>
            </div>
          </div>
          <div className={styles.planActions}>
            <Link href="/workspace" className={styles.darkButton}>Start a free team <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link href="/contact-us" className={styles.planLink}>Ask about a larger team</Link>
          </div>
        </div>
        <div className={styles.related}>
          <Link href="/team">Manage members and downloads <ArrowRight size={15} aria-hidden="true" /></Link>
          <Link href="/datasets">Browse GIS data <ArrowRight size={15} aria-hidden="true" /></Link>
          <Link href="/use-cases">Explore GIS use cases <ArrowRight size={15} aria-hidden="true" /></Link>
        </div>
      </section>
      <Footer />
    </>
  )
}
