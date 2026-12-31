// A broken page must not leave an empty screen: keep the menu and offer a way
// out. Also covers a chart file that fails to load, e.g. after a new release.
import { Component, type ReactNode } from 'react'

export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <section className="data-state data-state--error" role="alert">
        <h2>Noe gikk galt</h2>
        <p>Siden kunne ikke vises. Last den på nytt, eller velg en annen side i menyen.</p>
        <button type="button" className="retry-button" onClick={() => window.location.reload()}>Last siden på nytt</button>
      </section>
    )
  }
}
