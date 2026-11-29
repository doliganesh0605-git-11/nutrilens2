import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  message: string
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected rendering error' }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ErrorBoundary caught:', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto max-w-xl px-4 py-20 text-center">
          <div className="rounded-2xl border border-rose-200 bg-white p-8 shadow-sm dark:border-rose-900/50 dark:bg-zinc-900">
            <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="mt-6 rounded-xl bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-800"
            >
              Return Home
            </button>
          </div>
        </main>
      )
    }
    return this.props.children
  }
}
