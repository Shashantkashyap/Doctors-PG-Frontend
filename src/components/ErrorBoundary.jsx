import React from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
    if (this.props.onReset) {
      this.props.onReset()
    } else {
      window.location.reload()
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div role="alert" className="min-h-[50vh] flex items-center justify-center p-[var(--gutter)] text-ink">
          <div className="glass w-full max-w-[380px] p-5 flex flex-col items-start gap-3">
            <span aria-hidden="true" className="w-10 h-10 rounded-input bg-error-soft text-error flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </span>
            <h2 className="text-lg">This section failed to load</h2>
            <p className="text-sm text-ink-2">Your progress and saved cards are safe. Reload the section to try again.</p>
            <button type="button" onClick={this.handleReset} className="btn btn-quiet">
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reload section
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
