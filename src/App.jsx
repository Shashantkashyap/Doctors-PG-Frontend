import React, { useState, useEffect } from 'react'
import { WifiOff } from 'lucide-react'
import BottomNav from './components/BottomNav'
import ExploreScreen from './screens/ExploreScreen'
import SubjectsScreen from './screens/SubjectsScreen'
import TopicScreen from './screens/TopicScreen'
import NotebookScreen from './screens/NotebookScreen'
import McqPracticeScreen from './screens/McqPracticeScreen'
import ProfileScreen from './screens/ProfileScreen'
import SearchScreen from './screens/SearchScreen'
import LoginScreen from './screens/LoginScreen'
import { LogoIcon } from './components/Logo'
import { apiService } from './api/client'
import { useAuth } from './context/AuthContext'

export default function App() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const [activeTab, setActiveTab] = useState(() => {
    const searchParams = new URLSearchParams(window.location.search)
    const tabParam = searchParams.get('tab')
    if (tabParam && ['explore', 'subjects', 'notebook', 'mcqs', 'mistakes', 'profile'].includes(tabParam)) {
      return tabParam === 'mistakes' ? 'mcqs' : tabParam
    }
    const path = window.location.pathname.replace(/^\//, '')
    if (path === 'subjects' || path === 'notebook' || path === 'mcqs' || path === 'mistakes' || path === 'profile') {
      return path === 'mistakes' ? 'mcqs' : path
    }
    return 'explore'
  })
  const [currentTopicSlug, setCurrentTopicSlug] = useState(() => {
    const searchParams = new URLSearchParams(window.location.search)
    const topicParam = searchParams.get('topic')
    if (topicParam) return topicParam
    const match = window.location.pathname.match(/^\/topic\/(.+)/)
    return match ? match[1] : null
  })
  const [isSearchOpen, setIsSearchOpen] = useState(() => {
    return window.location.pathname === '/search' || new URLSearchParams(window.location.search).get('search') === 'true'
  })
  const [mcqPracticeConfig, setMcqPracticeConfig] = useState({
    topicSlug: null,
    subjectSlug: null,
  })
  const [isOnline, setIsOnline] = useState(true)
  const [notebookCount, setNotebookCount] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)

  useEffect(() => {
    if (isAuthenticated) {
      refreshCounters()
    }

    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    const handlePopState = (e) => {
      if (window.location.pathname === '/search' || e.state?.search) {
        setIsSearchOpen(true)
      } else {
        setIsSearchOpen(false)
        const match = window.location.pathname.match(/^\/topic\/(.+)/)
        if (match) {
          setCurrentTopicSlug(match[1])
        } else if (e.state?.topicSlug) {
          setCurrentTopicSlug(e.state.topicSlug)
        } else {
          setCurrentTopicSlug(null)
          const path = window.location.pathname.replace(/^\//, '')
          if (path === 'subjects' || path === 'notebook' || path === 'mcqs' || path === 'mistakes' || path === 'profile') {
            setActiveTab(path === 'mistakes' ? 'mcqs' : path)
          } else if (e.state?.tab) {
            setActiveTab(e.state.tab)
          } else {
            setActiveTab('explore')
          }
        }
      }
    }
    window.addEventListener('popstate', handlePopState)

    // Keyboard shortcut: Cmd+K or Ctrl+K opens search
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsSearchOpen((prev) => !prev)
      }
      if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('popstate', handlePopState)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isSearchOpen])

  const [notebookView, setNotebookView] = useState('topics')

  const refreshCounters = () => {
    apiService
      .getNotebook()
      .then((data) => {
        if (data?.bookmarks) setNotebookCount(data.bookmarks.length)
      })
      .catch(() => {})

    apiService
      .getWrongDeck()
      .then((data) => {
        if (data?.deck) setWrongCount(data.deck.length)
      })
      .catch(() => {})
  }

  const [topicInitialLayer, setTopicInitialLayer] = useState(() => {
    if (typeof window !== 'undefined') {
      const layer = new URLSearchParams(window.location.search).get('layer')
      if (['wardCard', 'checklist', 'mcqDrill'].includes(layer)) return layer
    }
    return 'wardCard'
  })

  const navigateToTopic = (slug, layer = 'wardCard') => {
    setIsSearchOpen(false)
    setCurrentTopicSlug(slug)
    setTopicInitialLayer(layer)
    const query = layer && layer !== 'wardCard' ? `?layer=${layer}` : ''
    window.history.pushState({ topicSlug: slug, layer }, '', `/topic/${slug}${query}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleOpenSearch = () => {
    setIsSearchOpen(true)
    window.history.pushState({ search: true }, '', '/search')
  }

  const handleCloseSearch = () => {
    setIsSearchOpen(false)
    if (window.location.pathname === '/search') {
      window.history.pushState({ tab: activeTab }, '', `/${activeTab === 'explore' ? '' : activeTab}`)
    }
  }

  const handleBackToExplore = () => {
    setCurrentTopicSlug(null)
    setIsSearchOpen(false)
    window.history.pushState({ tab: activeTab }, '', `/${activeTab === 'explore' ? '' : activeTab}`)
    refreshCounters()
  }

  const handlePracticeTopicFromProfile = (topicSlug, subjectSlug) => {
    setMcqPracticeConfig({ topicSlug, subjectSlug })
    setActiveTab('mcqs')
    setCurrentTopicSlug(null)
    setIsSearchOpen(false)
    window.history.pushState({ tab: 'mcqs' }, '', '/mcqs')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePracticeSubjectFromProfile = (subjectSlug) => {
    setMcqPracticeConfig({ topicSlug: 'ALL', subjectSlug })
    setActiveTab('mcqs')
    setCurrentTopicSlug(null)
    setIsSearchOpen(false)
    window.history.pushState({ tab: 'mcqs' }, '', '/mcqs')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleTabChange = (tabId) => {
    setActiveTab(tabId)
    if (tabId === 'notebook') setNotebookView('topics')
    setCurrentTopicSlug(null)
    setIsSearchOpen(false)
    if (tabId !== 'mcqs') {
      setMcqPracticeConfig({ topicSlug: null, subjectSlug: null })
    }
    window.history.pushState({ tab: tabId }, '', `/${tabId === 'explore' ? '' : tabId}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    refreshCounters()
  }

  // 1. Initial Session Verification Screen
  if (isLoading) {
    return (
      <div className="relative min-h-dvh flex flex-col items-center justify-center gap-4 p-4">
        <div className="app-ground" aria-hidden="true" />
        <div className="relative glass w-14 h-14 flex items-center justify-center">
          <LogoIcon className="w-9 h-9" />
        </div>
        <div className="relative w-5 h-5 border-2 border-rule border-t-accent rounded-full animate-spin keep-motion" aria-hidden="true" />
        <p className="relative text-sm text-muted" role="status">Restoring your session…</p>
      </div>
    )
  }

  // 2. Unauthenticated Login Screen
  if (!isAuthenticated) {
    return <LoginScreen onLoginSuccess={() => refreshCounters()} />
  }

  // 3. Authenticated App Experience
  return (
    <div className="relative min-h-dvh w-full text-ink">
      {/* Fixed night ground with two still blooms: the glass reads against it */}
      <div className="app-ground" aria-hidden="true" />

      {/* Phone column: 440px max, centred; gutters grow on wider screens */}
      <div className={`relative z-base mx-auto w-full max-w-[var(--container)] min-w-0${currentTopicSlug && !isSearchOpen ? ' reading-wide' : ''} min-h-dvh flex flex-col px-[var(--gutter)] pt-safe`}>
        {/* Offline notice: fixed above the dock, takes no layout space */}
        {!isOnline && (
          <div
            role="status"
            className="fixed left-1/2 -translate-x-1/2 z-toast glass-chrome rounded-full px-3 py-1.5 text-xs text-ink-2 flex items-center gap-1.5 pointer-events-none"
            style={{ bottom: 'calc(var(--dock-h) + var(--sab) + 20px)' }}
          >
            <WifiOff className="w-3.5 h-3.5 text-warn" aria-hidden="true" />
            <span>Offline: showing saved topics</span>
          </div>
        )}

        {/* Main Content Area */}
        <main className={`flex-1 w-full min-w-0 ${!currentTopicSlug && !isSearchOpen ? 'pb-dock' : 'pb-24'}`}>
          {isSearchOpen ? (
            <SearchScreen
              onClose={handleCloseSearch}
              onSelectTopic={navigateToTopic}
            />
          ) : currentTopicSlug ? (
            <TopicScreen
              topicSlug={currentTopicSlug}
              initialLayer={topicInitialLayer}
              onBack={handleBackToExplore}
              onAttemptDone={refreshCounters}
            />
          ) : activeTab === 'explore' ? (
            <ExploreScreen
              onSelectTopic={navigateToTopic}
              onOpenSearch={handleOpenSearch}
              onViewAllSubjects={() => {
                setActiveTab('subjects')
                window.history.pushState({ tab: 'subjects' }, '', '/subjects')
              }}
              savedCount={notebookCount}
              onOpenTab={handleTabChange}
            />
          ) : activeTab === 'subjects' ? (
            <SubjectsScreen
              onSelectTopic={navigateToTopic}
              onBack={() => {
                setActiveTab('explore')
                window.history.pushState({ tab: 'explore' }, '', '/')
              }}
            />
          ) : activeTab === 'mcqs' || activeTab === 'mistakes' ? (
            <McqPracticeScreen
              onSelectTopic={navigateToTopic}
              onUpdateCounts={refreshCounters}
              initialTopicSlug={mcqPracticeConfig.topicSlug}
              initialSubjectSlug={mcqPracticeConfig.subjectSlug}
              wrongCount={wrongCount}
            />
          ) : activeTab === 'notebook' ? (
            <NotebookScreen
              key={notebookView}
              initialView={notebookView}
              onSelectTopic={navigateToTopic}
              onUpdateCounts={(count) => setNotebookCount(count)}
            />
          ) : activeTab === 'profile' ? (
            <ProfileScreen
              onSelectTopic={navigateToTopic}
              onStartPracticeSubject={handlePracticeSubjectFromProfile}
              onStartPracticeTopic={handlePracticeTopicFromProfile}
              onOpenPhotos={() => {
                setNotebookView('photos')
                setActiveTab('notebook')
                window.history.pushState({ tab: 'notebook' }, '', '/notebook')
                window.scrollTo({ top: 0 })
              }}
            />
          ) : null}
        </main>

        {/* Bottom Floating Navigation Dock */}
        {!currentTopicSlug && !isSearchOpen && (
          <BottomNav
            activeTab={activeTab}
            setActiveTab={handleTabChange}
            wrongCount={wrongCount}
            notebookCount={notebookCount}
          />
        )}
      </div>
    </div>
  )
}
