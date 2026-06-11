import { useLocation } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

function shouldReduceMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

interface GsapPresenceProps {
  children: React.ReactNode
  className?: string
}

export function GsapPresence({ children, className }: GsapPresenceProps) {
  const location = useLocation()
  const scope = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!scope.current || shouldReduceMotion()) {
      return
    }

    let active = true
    let ctx: { revert: () => void } | undefined

    void import('gsap').then(({ gsap }) => {
      if (!active || !scope.current) {
        return
      }

      ctx = gsap.context(() => {
      gsap.fromTo(
        scope.current,
        { autoAlpha: 0, y: 12, scale: 0.992, willChange: 'transform, opacity' },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.42,
          ease: 'power3.out',
          clearProps: 'willChange',
        },
      )

      gsap.fromTo(
        '[data-gsap="reveal"]',
        { autoAlpha: 0, y: 12, willChange: 'transform, opacity' },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.36,
          ease: 'power3.out',
          stagger: 0.055,
          delay: 0.08,
          clearProps: 'willChange',
        },
      )

      gsap.fromTo(
        '[data-gsap="row"]',
        { autoAlpha: 0, y: 8, willChange: 'transform, opacity' },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.28,
          ease: 'power2.out',
          stagger: 0.025,
          delay: 0.12,
          clearProps: 'willChange',
        },
      )
      }, scope)
    })

    return () => {
      active = false
      ctx?.revert()
    }
  }, [location.pathname])

  return (
    <div ref={scope} data-gsap="page-shell" className={className}>
      {children}
    </div>
  )
}
