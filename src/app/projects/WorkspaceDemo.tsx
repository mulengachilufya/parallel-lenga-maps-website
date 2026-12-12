'use client'

import { useEffect, useRef, useState } from 'react'
import { History, Layers3, MapPin, Mic, Pause, Play } from 'lucide-react'
import styles from './workspace-landing.module.css'

const chapters = [
  { start: 0, still: 1.4, icon: Layers3, label: 'Build the map', description: 'Add Lenga layers and upload your own files to the same project.' },
  { start: 5.2, still: 7.1, icon: MapPin, label: 'Pin feedback', description: 'Attach a comment to the exact spot your teammate needs to see.' },
  { start: 10.4, still: 12, icon: Mic, label: 'Send a voice note', description: 'Record a field update in the project discussion, even on your phone.' },
  { start: 15.6, still: 18.4, icon: History, label: 'Review & export', description: 'Review or restore map revisions, then export a project for QGIS or ArcGIS.' },
] as const

export default function WorkspaceDemo() {
  const player = useRef<HTMLVideoElement>(null)
  const [chapter, setChapter] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const video = player.current
    if (!video) return

    function syncMotion() {
      if (preference.matches) video?.pause()
      else void video?.play().catch(() => {})
    }

    syncMotion()
    preference.addEventListener('change', syncMotion)
    return () => preference.removeEventListener('change', syncMotion)
  }, [])

  function togglePlayback() {
    const video = player.current
    if (!video) return
    if (video.paused) void video.play().catch(() => {})
    else video.pause()
  }

  function jumpTo(index: number) {
    const video = player.current
    if (!video) return
    video.currentTime = video.paused ? chapters[index].still : chapters[index].start
    setChapter(index)
  }

  return (
    <figure className={styles.demo} aria-label="Team Workspace walkthrough">
      <div className={styles.screen}>
        <video
          ref={player}
          src="/videos/team-workspace.mp4?v=2"
          poster="/videos/team-workspace.webp?v=2"
          aria-label="Animated example of a shared river crossing survey"
          muted
          loop
          playsInline
          preload="metadata"
          width={1040}
          height={624}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(event) => {
            const time = event.currentTarget.currentTime
            setChapter(chapters.findLastIndex((item) => time >= item.start))
          }}
        />
      </div>
      <figcaption className={styles.demoControls}>
        <div className={styles.caption}>
          <button type="button" className={styles.playButton} onClick={togglePlayback}
            aria-label={playing ? 'Pause walkthrough' : 'Play walkthrough'}>
            {playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
          </button>
          <p>{chapters[chapter].description}</p>
        </div>
        <div className={styles.chapters} role="group" aria-label="Walkthrough chapters">
          {chapters.map(({ icon: Icon, label }, index) => (
            <button key={label} type="button" onClick={() => jumpTo(index)} aria-current={index === chapter ? 'step' : undefined}>
              <Icon size={16} strokeWidth={1.8} aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  )
}
