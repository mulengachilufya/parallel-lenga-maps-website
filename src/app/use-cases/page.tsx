import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Check, Lock } from 'lucide-react'
import Footer from '@/components/Footer'
import PointerGlow from '@/components/PointerGlow'
import ScrollCue from '@/components/ScrollCue'
import { USE_CASES, type UseCase } from '@/lib/use-cases'
import styles from './use-cases.module.css'

export const metadata: Metadata = {
  title: 'Use cases | Lenga Maps',
  description: 'How project teams use Lenga Maps: ESIA, mining and tailings, REDD+ and ARR carbon, climate finance proposals, El Niño drought response, agriculture, lending and insurance, solar siting, hydropower, water supply, biodiversity disclosure, corridors, humanitarian planning, data pipelines and drone surveys.',
}

const pairs: UseCase[][] = []
for (let i = 0; i < USE_CASES.length; i += 2) pairs.push(USE_CASES.slice(i, i + 2))

function Card({ useCase, offset }: { useCase: UseCase; offset: boolean }) {
  const { slug, image, imageNote, title, body, uses, template } = useCase
  return (
    <article id={slug} className={`group relative flex scroll-mt-28 flex-col overflow-hidden rounded-3xl ${styles.card} ${offset ? styles.offset : ''}`}>
      <Image src={image} alt={imageNote} fill sizes="(min-width: 1280px) 578px, (min-width: 768px) 46vw, 92vw"
        className="object-cover brightness-[0.72] saturate-[0.85] motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.04]" />
      <div className={styles.scrim} />
      <div className={`relative flex flex-1 flex-col p-6 sm:p-8 ${offset ? 'md:justify-end' : ''}`}>
        <h2 className="max-w-[26ch] font-display font-bold leading-[1.12] text-white" style={{ fontSize: 'clamp(1.35rem,1.9vw,1.8rem)' }}>
          {title}
        </h2>
        <p className="mt-2.5 max-w-[52ch] text-[14.5px] leading-relaxed text-white/85">{body}</p>
        <ul className="mt-3 space-y-1.5">
          {uses.map((use) => (
            <li key={use} className="flex gap-2 text-[14px] leading-snug text-white/90">
              <Check size={15} className="mt-[3px] shrink-0 text-gold" aria-hidden="true" /> {use}
            </li>
          ))}
        </ul>
        <Link href={template ? `/workspace/team?template=${template}` : '/workspace'}
          className="mt-4 inline-flex w-fit items-center gap-2 rounded-xl bg-gold px-4 py-2.5 text-sm font-bold text-navy transition-colors hover:bg-gold-light">
          {template ? 'Open the ready-made map' : 'Open the workspace'} <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}

export default function UseCasesPage() {
  return (
    <>
      <div className={styles.scene}>
        <PointerGlow />
        <header className="px-6 pb-6 pt-32 sm:pt-36">
          <h1 className="mx-auto max-w-7xl font-display font-bold leading-[1.02] tracking-tight text-white sm:px-2" style={{ fontSize: 'clamp(3rem,7vw,5.6rem)' }}>
            Use cases
          </h1>
        </header>

        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          {pairs.map((pair) => (
            <div key={pair[0].slug} className={styles.pair}>
              {pair.map((entry, index) => <Card key={entry.slug} useCase={entry} offset={index === 1} />)}
            </div>
          ))}
        </div>

        <section id="confidentiality" aria-labelledby="confidentiality-title" className="scroll-mt-20 px-6 py-20 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 id="confidentiality-title" className="mb-5 inline-flex items-center gap-2 font-display text-lg font-bold text-white">
              <Lock size={16} aria-hidden="true" /> Confidentiality
            </h2>
            <p className="mb-10 text-base leading-relaxed text-[#ccd9da]">
              Files, boundaries and imagery your team uploads stay in your team&apos;s private folder. They are used only to
              show your project to the people you invite. They are never shared, sold or published, and never mixed into the
              Lenga database. An NDA is available on request, and we delete your data whenever you ask.
            </p>
            <h2 className="mb-4 font-display font-bold text-white" style={{ fontSize: 'clamp(1.7rem,3vw,2.4rem)' }}>
              Your job is not here?
            </h2>
            <p className="mb-9 text-base leading-relaxed text-[#ccd9da]">
              We also join projects as the GIS partner and build custom mapping tools.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/contact-us" className="inline-flex items-center gap-2 rounded-xl bg-gold px-8 py-4 font-bold text-navy transition-colors hover:bg-gold-light">
                Talk to us <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/request-data" className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-8 py-4 font-semibold text-white transition-colors hover:border-gold">
                Request a dataset
              </Link>
            </div>
          </div>
        </section>
      </div>

      <ScrollCue />
      <Footer />
    </>
  )
}
