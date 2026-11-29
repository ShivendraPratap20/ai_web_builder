import { Component, type ReactNode } from "react";

/** A broken section must never take the whole page down. */
export class SectionErrorBoundary extends Component<{ id: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error(`[renderer] section "${this.props.id}" failed to render`, error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
