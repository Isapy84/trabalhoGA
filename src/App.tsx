import { useState } from "react";
import { Calculator, Gamepad2, Sigma } from "lucide-react";
import { VectorCalculator } from "./components/calculator/VectorCalculator";
import { SpaceVectorGame } from "./components/game/SpaceVectorGame";

type TabId = "calculator" | "game";

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>("calculator");

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-app)] text-[var(--text-primary)] lg:h-dvh lg:overflow-hidden">
      {/* Header limpo e compacto (56px) */}
      <header className="shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-app)]/90 px-4 backdrop-blur-md sm:px-6">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--accent)]">
              <Sigma className="h-4 w-4" />
            </div>
            <h1 className="text-base font-semibold tracking-tight text-[var(--text-primary)] sm:text-lg">
              Geometria Analítica
            </h1>
          </div>

          {/* Segmented Control */}
          <nav
            aria-label="Navegação principal"
            className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1"
          >
            <button
              onClick={() => setActiveTab("calculator")}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-150 ${
                activeTab === "calculator"
                  ? "bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm ring-1 ring-[var(--border-strong)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Calculator className="h-4 w-4 text-[var(--vec-u)]" />
              <span>Calculadora Vetorial</span>
            </button>

            <button
              onClick={() => setActiveTab("game")}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-150 ${
                activeTab === "game"
                  ? "bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm ring-1 ring-[var(--border-strong)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Gamepad2 className="h-4 w-4 text-[var(--vec-v)]" />
              <span>Jogo</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="mx-auto flex min-h-0 w-full max-w-[1600px] flex-1 flex-col p-3 sm:p-4">
        {activeTab === "calculator" ? (
          <VectorCalculator />
        ) : (
          <SpaceVectorGame />
        )}
      </main>
    </div>
  );
}

export default App;
