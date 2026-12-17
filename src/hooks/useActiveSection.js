import { useEffect, useState } from 'react'

/**
 * Lightweight scroll-spy: marks the navigation section whose top edge has
 * most recently crossed a probe line near the upper third of the viewport.
 */
export function useActiveSection(sectionIds) {
  const [activeId, setActiveId] = useState(sectionIds[0] || 'home')

  useEffect(() => {
    if (!sectionIds.length) return undefined

    let frame = 0

    const update = () => {
      const probe = window.innerHeight * 0.34
      let current = sectionIds[0]

      for (const id of sectionIds) {
        const element = document.getElementById(id)
        if (element && element.getBoundingClientRect().top <= probe) {
          current = id
        }
      }

      setActiveId((previous) => (previous === current ? previous : current))
    }

    const onScrollOrResize = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        update()
        frame = 0
      })
    }

    update()
    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
    }
  }, [sectionIds])

  return activeId
}
