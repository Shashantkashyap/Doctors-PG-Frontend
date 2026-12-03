import React, { useState, useEffect } from 'react'
import { Smartphone, Download } from 'lucide-react'
import Sheet from './Sheet'
import { cn } from '../utils/cn'

const PLATFORMS = [
  { id: 'android', label: 'Android' },
  { id: 'ios', label: 'iPhone' },
  { id: 'desktop', label: 'Laptop' },
]

const STEPS = {
  android: {
    intro: 'In Chrome, Brave or Samsung Internet',
    steps: [
      ['Open the browser menu', 'The three dots at the top right of the browser.'],
      ['Choose Add to Home screen or Install app', 'Pick ClinIQ with the blue pulse icon.'],
      ['Tap Install', 'ClinIQ opens full screen, without the address bar.'],
    ],
  },
  ios: {
    intro: 'In Safari on iPhone or iPad',
    steps: [
      ['Tap the Share button', 'The square with an arrow, in the bar at the bottom of Safari.'],
      ['Choose Add to Home Screen', 'Scroll the share sheet to find it.'],
      ['Tap Add', 'The ClinIQ icon appears on your home screen.'],
    ],
  },
  desktop: {
    intro: 'In Chrome, Edge or Brave',
    steps: [
      ['Look at the address bar', 'At its right edge there is an install icon.'],
      ['Or open the menu', 'Choose Save and share, then Install ClinIQ.'],
    ],
  },
}

export default function InstallShortcutModal({ isOpen, onClose }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [platform, setPlatform] = useState('android') // 'ios' | 'android' | 'desktop'
  const [isInstalled, setIsInstalled] = useState(false)

  useEffect(() => {
    // Check if already installed / standalone
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    setIsInstalled(isStandalone)

    // Detect OS
    const ua = navigator.userAgent.toLowerCase()
    if (/iphone|ipad|ipod/.test(ua)) {
      setPlatform('ios')
    } else if (/android/.test(ua)) {
      setPlatform('android')
    } else {
      setPlatform('desktop')
    }

    // Capture PWA install prompt on Android / Chrome / Edge
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    }
  }, [])

  const handleNativeInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        setIsInstalled(true)
        if (onClose) onClose()
      }
      setDeferredPrompt(null)
    }
  }

  const current = STEPS[platform]

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title="Add ClinIQ to your home screen"
      description="Open it in one tap, full screen"
      icon={
        <span aria-hidden="true" className="w-10 h-10 rounded-input bg-accent-soft text-accent flex items-center justify-center shrink-0">
          <Smartphone className="w-5 h-5" />
        </span>
      }
      footer={
        <button type="button" onClick={onClose} className="btn btn-quiet flex-1">
          Done
        </button>
      }
    >
      <div className="flex flex-col gap-5">
        {isInstalled && <p className="text-sm text-success">ClinIQ is already installed on this device.</p>}

        {deferredPrompt && (
          <div className="well p-3 flex items-center gap-3">
            <p className="text-sm text-ink-2 flex-1">Your browser can install ClinIQ directly.</p>
            <button type="button" onClick={handleNativeInstall} className="btn btn-primary shrink-0">
              <Download className="w-4 h-4" aria-hidden="true" />
              Install
            </button>
          </div>
        )}

        <div role="group" aria-label="Your device" className="grid grid-cols-3 gap-1 p-1 rounded-input bg-paper">
          {PLATFORMS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={platform === p.id}
              onClick={() => setPlatform(p.id)}
              className={cn(
                'h-10 rounded-[8px] text-sm cursor-pointer transition-colors duration-short ease-out',
                'focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus',
                platform === p.id ? 'bg-paper-3 text-ink' : 'text-muted hover:text-ink-2'
              )}
            >
              {p.label}
            </button>
          ))}
        </div>

        <section className="flex flex-col gap-3" aria-labelledby="install-steps-title">
          <h3 id="install-steps-title" className="text-sm font-body font-normal tracking-normal text-ink-2">
            {current.intro}
          </h3>
          <ol className="flex flex-col gap-3">
            {current.steps.map(([title, detail], i) => (
              <li key={title} className="flex items-start gap-3">
                <span aria-hidden="true" className="w-7 h-7 rounded-full bg-paper-3 text-ink text-sm tabular flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <div className="min-w-0 pt-0.5">
                  <p className="text-sm text-ink">{title}</p>
                  <p className="text-sm text-muted">{detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </Sheet>
  )
}
