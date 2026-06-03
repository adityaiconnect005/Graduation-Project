import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, errorInfo: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo)
    this.setState({ errorInfo })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 bg-red-950 text-red-200 min-h-screen font-mono flex flex-col gap-4">
          <h1 className="text-xl font-bold border-b border-red-900 pb-2">🚨 Application Render Error Detected</h1>
          <p className="text-sm font-semibold">{this.state.error?.toString()}</p>
          <div className="bg-black/40 p-4 rounded border border-red-900/50 text-xs overflow-auto max-w-full whitespace-pre-wrap">
            {this.state.error?.stack}
          </div>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-red-800 hover:bg-red-700 text-white rounded font-sans self-start text-xs font-bold transition-all"
          >
            Reload Page
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
