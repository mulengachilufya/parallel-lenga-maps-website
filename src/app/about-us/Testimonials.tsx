import { ArrowUpRight, MessageSquareQuote } from 'lucide-react'
import styles from './about.module.css'

type LinkedInPost = `https://www.linkedin.com/posts/${string}` | `https://www.linkedin.com/feed/update/${string}`

export type Testimonial = {
  name: string
  title: string
  organization: string
  quote: string
  linkedInUrl: LinkedInPost
}

// Add up to four approved quotes with their original, verified public post URLs.
export const testimonials: readonly Testimonial[] = []

export default function Testimonials({ entries }: { entries: readonly Testimonial[] }) {
  return (
    <section className={styles.community} aria-labelledby="community-title">
      <div>
        <h2 id="community-title" className="font-display">From the GIS community</h2>
        {entries.length === 0 && <p>Follow our releases and join the conversation on LinkedIn.</p>}
      </div>
      {entries.length > 0 ? (
        <div className={styles.quoteGrid}>
          {entries.slice(0, 4).map(({ name, title, organization, quote, linkedInUrl }) => (
            <figure className={styles.quote} key={linkedInUrl}>
              <MessageSquareQuote size={21} aria-hidden="true" />
              <blockquote>{quote}</blockquote>
              <figcaption>
                <strong>{name}</strong>
                <p>{title} · {organization}</p>
                <a href={linkedInUrl}>Original LinkedIn post <ArrowUpRight size={13} aria-hidden="true" /></a>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <a className={styles.outlineButton} href="https://www.linkedin.com/company/lenga-maps/">
          Lenga Maps on LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      )}
    </section>
  )
}
