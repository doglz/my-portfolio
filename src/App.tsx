import { Component, ReactNode } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err: unknown) {
    console.error("App render error:", err);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0a0a0b] text-[#f4f1ea] flex flex-col items-center justify-center p-6 text-center gap-4">
          <h1 className="text-2xl font-medium">Douglas — Front-End &amp; UI/UX</h1>
          <p className="text-sm text-[#8d8b86] max-w-md">
            Ocorreu um problema ao carregar os efeitos 3D neste navegador. Clique abaixo para recarregar.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-lg border border-[rgba(244,241,234,0.25)] text-xs uppercase tracking-widest hover:bg-white/10 transition-colors"
          >
            Recarregar página
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const App = () => (
  <AppErrorBoundary>
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/portfolio" element={<Index />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  </AppErrorBoundary>
);

export default App;
