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
      <div className="min-h-screen bg-[#F0F5FA] flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 rounded-2xl bg-white border border-[#E2ECF5] flex items-center justify-center shadow-sm mb-4 animate-pulse">
          <LogoIcon className="w-8 h-8" />
        </div>
        <div className="w-5 h-5 border-2 border-[#E2ECF5] border-t-[#1D54B7] rounded-full animate-spin" />
        <p className="text-xs font-semibold text-[#4B5E71] mt-3">Restoring resident session...</p>
      </div>
    )
  }

  // 2. Unauthenticated Login Screen
  if (!isAuthenticated) {
    return <LoginScreen onLoginSuccess={() => refreshCounters()} />
  }

  // 3. Authenticated App Experience
  return (
    <div className="min-h-screen bg-[#EBF2F9] text-[#0F172A] flex flex-col items-center justify-start selection:bg-blue-600/20 selection:text-slate-900 font-sans antialiased w-full overflow-x-hidden">
      {/* Mobile-First App Shell (Max 430px iPhone 16 Pro width) */}
      <div className="w-full max-w-[430px] min-w-0 min-h-screen bg-gradient-to-b from-[#F3F8FD] via-[#ECF4FB] to-[#E1EDF7] sm:border-x sm:border-[#DDE8F3] sm:shadow-[0_20px_50px_-15px_rgba(29,84,183,0.08)] flex flex-col relative px-4 scroll-touch overflow-x-hidden">
        {/* Ambient Luminous Color Spots for Frosted Glass Refraction */}
        <div className="absolute top-16 -left-16 w-64 h-64 bg-sky-300/35 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-[420px] -right-20 w-72 h-72 bg-blue-300/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-[800px] -left-20 w-64 h-64 bg-indigo-200/30 rounded-full blur-3xl pointer-events-none" />

        {/* Offline Subtle Floating Alert */}
        {!isOnline && (
          <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 py-1 px-3 bg-slate-900/90 text-white rounded-full text-[10.5px] font-semibold flex items-center justify-center gap-1.5 shadow-lg backdrop-blur-md animate-fade-in pointer-events-none border border-slate-700">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span>Offline cached mode</span>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 w-full min-w-0">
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
              onSelectTopic={navigateToTopic}
              onUpdateCounts={(count) => setNotebookCount(count)}
            />
          ) : activeTab === 'profile' ? (
            <ProfileScreen
              onSelectTopic={navigateToTopic}
              onStartPracticeSubject={handlePracticeSubjectFromProfile}
              onStartPracticeTopic={handlePracticeTopicFromProfile}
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
