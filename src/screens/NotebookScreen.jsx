import React, { useState, useEffect } from 'react'
import {
  Bookmark,
  Edit3,
  Check,
  Trash2,
  ChevronRight,
} from 'lucide-react'
import { apiService } from '../api/client'
import { cn } from '../utils/cn'
import Segmented from '../components/Segmented'
import PhotoAlbum from '../components/photos/PhotoAlbum'
import { usePhotos } from '../components/photos/usePhotos'

export default function NotebookScreen({ onSelectTopic, onUpdateCounts, initialView = 'topics' }) {
  const [view, setView] = useState(initialView)
  const photoState = usePhotos({ limit: 100 })
  const [bookmarks, setBookmarks] = useState([])
  const [selectedFilter, setSelectedFilter] = useState('ALL')
  const [isLoading, setIsLoading] = useState(true)
  const [editingNoteId, setEditingNoteId] = useState(null)
  const [noteText, setNoteText] = useState('')
  const [isSavingNote, setIsSavingNote] = useState(false)

  const fetchNotebook = () => {
    setIsLoading(true)
    const param = selectedFilter === 'ALL' ? undefined : selectedFilter
    apiService
      .getNotebook(param)
      .then((data) => {
        if (data?.bookmarks) {
          setBookmarks(data.bookmarks)
          if (onUpdateCounts) onUpdateCounts(data.bookmarks.length)
        }
      })
      .catch((err) => console.error('Notebook error:', err))
      .finally(() => setIsLoading(false))
  }

  useEffect(() => {
    fetchNotebook()
  }, [selectedFilter])

  const handleStartEditNote = (bookmark) => {
    setEditingNoteId(bookmark.topicId)
    setNoteText(bookmark.personalNote || '')
  }

  const handleSaveNote = async (topicId) => {
    setIsSavingNote(true)
    try {
      await apiService.updateNotebookNote(topicId, noteText)
      setBookmarks((prev) =>
        prev.map((b) => (b.topicId === topicId ? { ...b, personalNote: noteText } : b))
      )
      setEditingNoteId(null)
    } catch (err) {
      console.error('Save note error:', err)
    } finally {
      setIsSavingNote(false)
    }
  }

  const handleUnpin = async (topicId) => {
    try {
      await apiService.toggleNotebook(topicId)
      setBookmarks((prev) => prev.filter((b) => b.topicId !== topicId))
      if (onUpdateCounts) onUpdateCounts(bookmarks.length - 1)
    } catch (err) {
      console.error('Unpin error:', err)
    }
  }

  const filters = [
    { id: 'ALL', label: 'All' },
    { id: 'PHARM', label: 'Pharma' },
    { id: 'PATH', label: 'Path' },
    { id: 'PSM', label: 'PSM' },
  ]

  return (
    <div className="w-full min-w-0 pt-6 flex flex-col gap-5">
      <header className="flex items-end justify-between gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <h1 className="text-2xl">Saved</h1>
          <p className="text-sm text-ink-2">Saved topics, your notes and your photos for revision.</p>
        </div>
      </header>

      <Segmented
        tabs
        label="What to show"
        value={view}
        onChange={setView}
        options={[
          { value: 'topics', label: `Topics${bookmarks.length ? ` · ${bookmarks.length}` : ''}` },
          { value: 'photos', label: `Photos${photoState.total ? ` · ${photoState.total}` : ''}` },
        ]}
      />

      {view === 'photos' ? (
        <>
          {photoState.total > 0 && (
            <p className="text-sm text-ink-2 -mt-1">
              <span className="text-ink tabular">{photoState.total}</span> {photoState.total === 1 ? 'photo' : 'photos'} across{' '}
              <span className="text-ink tabular">{photoState.topicsCount}</span> {photoState.topicsCount === 1 ? 'topic' : 'topics'}
            </p>
          )}
          {photoState.error === 'signin' ? (
            <p className="glass p-5 text-sm text-ink-2">Sign in to see the photos you saved with topics.</p>
          ) : (
            <PhotoAlbum photos={photoState.photos} setPhotos={photoState.setPhotos} loading={photoState.loading} onSelectTopic={onSelectTopic} />
          )}
        </>
      ) : (
      <>
      <Segmented
        label="Filter by subject"
        value={selectedFilter}
        onChange={setSelectedFilter}
        options={filters.map((f) => ({ value: f.id, label: f.label }))}
      />

      {isLoading ? (
        <ul className="flex flex-col gap-2" aria-busy="true" aria-label="Loading notebook">
          {Array.from({ length: 3 }).map((_, i) => (
            <li key={i} className="glass p-5 flex flex-col gap-3">
              <div className="skeleton h-3 w-20" />
              <div className="skeleton h-5 w-3/4" />
              <div className="skeleton h-14 w-full" />
            </li>
          ))}
        </ul>
      ) : bookmarks.length === 0 ? (
        <div className="glass p-6 flex flex-col items-start gap-3">
          <span aria-hidden="true" className="text-accent">
            <Bookmark className="w-5 h-5" />
          </span>
          <p className="font-display font-bold text-lg text-ink">Nothing saved yet</p>
          <p className="text-sm text-ink-2">
            Tap the bookmark on any topic to keep it here, with room for your own mnemonics and cutoffs.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {bookmarks.map((bm) => (
            <li key={bm.id} className="glass p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectTopic(bm.slug)}
                  className="flex-1 min-w-0 text-left flex flex-col gap-1 cursor-pointer rounded-input focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus"
                >
                  <span className="flex items-center gap-2 text-xs min-w-0">
                    <span className="text-muted shrink-0">{bm.subject?.code || 'Topic'}</span>
                    {bm.subtopic && <span className="text-accent truncate">{bm.subtopic}</span>}
                  </span>
                  <span className="font-display text-base text-ink line-clamp-2">{bm.title}</span>
                </button>
                <div className="flex items-center shrink-0 -mr-2 -mt-1.5">
                  <button
                    type="button"
                    onClick={() => handleUnpin(bm.topicId)}
                    aria-label={`Remove ${bm.title} from notebook`}
                    className="btn btn-ghost btn-icon rounded-full hover:text-error"
                  >
                    <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTopic(bm.slug)}
                    aria-label={`Open ${bm.title}`}
                    className="btn btn-ghost btn-icon rounded-full"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {bm.goldenAnchorsSummary && (bm.goldenAnchorsSummary.doc || bm.goldenAnchorsSummary.ioc) && (
                <dl className="flex flex-col gap-1.5 text-sm">
                  {bm.goldenAnchorsSummary.doc && (
                    <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-2">
                      <dt className="text-accent">DOC</dt>
                      <dd className="text-ink-2 line-clamp-2">{bm.goldenAnchorsSummary.doc}</dd>
                    </div>
                  )}
                  {bm.goldenAnchorsSummary.ioc && (
                    <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-2">
                      <dt className="text-accent">IOC</dt>
                      <dd className="text-ink-2 line-clamp-1">{bm.goldenAnchorsSummary.ioc}</dd>
                    </div>
                  )}
                </dl>
              )}

              {editingNoteId === bm.topicId ? (
                <div className="flex flex-col gap-2">
                  <label htmlFor={`note-${bm.topicId}`} className="visually-hidden">
                    Your note for {bm.title}
                  </label>
                  <textarea
                    id={`note-${bm.topicId}`}
                    name="note"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Your mnemonic, cutoff or clinical pearl"
                    className="field min-h-[88px]"
                    rows={3}
                    autoFocus
                  />
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setEditingNoteId(null)} className="btn btn-ghost">
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveNote(bm.topicId)}
                      disabled={isSavingNote}
                      aria-busy={isSavingNote}
                      className="btn btn-primary"
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                      {isSavingNote ? 'Saving note…' : 'Save note'}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleStartEditNote(bm)}
                  className="well w-full min-h-[48px] p-3 text-left flex items-start justify-between gap-2 cursor-pointer press"
                >
                  <span className={cn('text-sm flex-1 break-words', bm.personalNote ? 'text-ink-2' : 'text-muted')}>
                    {bm.personalNote || 'Add your own note'}
                  </span>
                  <Edit3 className="w-4 h-4 text-muted mt-0.5" aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      </>
      )}
    </div>
  )
}
