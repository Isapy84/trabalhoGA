import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Info,
  Layers,
  Maximize2,
  Plus,
  X,
} from 'lucide-react';
import {
  type Vector3D,
  anguloEntreVetores,
  formatarNum,
  multiplicarPorEscalar,
  norma,
  produtoEscalar,
  produtoMisto,
  produtoVetorial,
  saoOrtogonais,
  somarVetores,
  vetoresIguais,
} from '../../utils/vectorMath';
import { type DimensionMode, type OperationMode, VectorPlot } from './VectorPlot';

interface Preset {
  label: string;
  u: Vector3D;
  v: Vector3D;
  w: Vector3D;
}

const PRESETS: Preset[] = [
  {
    label: 'Ortogonais',
    u: { x: 3, y: 0, z: 0 },
    v: { x: 0, y: 4, z: 0 },
    w: { x: 0, y: 0, z: 3 },
  },
  {
    label: 'Paralelos',
    u: { x: 2, y: 1, z: 2 },
    v: { x: 4, y: 2, z: 4 },
    w: { x: -1, y: 3, z: 2 },
  },
  {
    label: 'Base Canônica',
    u: { x: 1, y: 0, z: 0 },
    v: { x: 0, y: 1, z: 0 },
    w: { x: 0, y: 0, z: 1 },
  },
  {
    label: 'Coplanares',
    u: { x: 2, y: 1, z: 0 },
    v: { x: 1, y: 3, z: 0 },
    w: { x: 3, y: 4, z: 0 },
  },
];

const OPERATIONS: {
  id: OperationMode;
  label: string;
  formula: string;
  r3Only?: boolean;
}[] = [
  { id: 'add', label: 'Adição', formula: 'u + v' },
  { id: 'scalar', label: 'Escalar', formula: 'α · u' },
  { id: 'dot', label: 'Prod. Escalar', formula: 'u · v' },
  { id: 'cross', label: 'Prod. Vetorial', formula: 'u × v', r3Only: true },
  { id: 'mixed', label: 'Prod. Misto', formula: '[u, v, w]', r3Only: true },
];

export const VectorCalculator: React.FC = () => {
  const [dim, setDim] = useState<DimensionMode>('R3');
  const [operation, setOperation] = useState<OperationMode>('cross');
  const [u, setU] = useState<Vector3D>({ x: 3, y: 1, z: 0 });
  const [v, setV] = useState<Vector3D>({ x: 1, y: 3, z: 0 });
  const [w, setW] = useState<Vector3D>({ x: 0, y: 1, z: 3 });
  const [alpha, setAlpha] = useState<number>(2);

  const handleDimChange = (nextDim: DimensionMode) => {
    setDim(nextDim);
    if (nextDim === 'R2' && (operation === 'cross' || operation === 'mixed')) {
      setOperation('dot');
    }
  };

  const uEff: Vector3D = dim === 'R2' ? { ...u, z: 0 } : u;
  const vEff: Vector3D = dim === 'R2' ? { ...v, z: 0 } : v;
  const wEff: Vector3D = dim === 'R2' ? { ...w, z: 0 } : w;

  const sumUV = somarVetores(uEff, vEff);
  const sumVU = somarVetores(vEff, uEff);
  const comutativaValida = vetoresIguais(sumUV, sumVU);

  const scaledU = multiplicarPorEscalar(alpha, uEff);
  const normU = norma(uEff);
  const normScaledU = norma(scaledU);

  const dotUV = produtoEscalar(uEff, vEff);
  const angleUV = anguloEntreVetores(uEff, vEff);
  const ortogonais = saoOrtogonais(uEff, vEff);

  const crossUV = produtoVetorial(uEff, vEff);
  const crossVU = produtoVetorial(vEff, uEff);
  const antiComutativaValida = vetoresIguais(
    crossUV.vetor,
    multiplicarPorEscalar(-1, crossVU.vetor)
  );

  const mixedUVW = produtoMisto(uEff, vEff, wEff);

  const applyPreset = (p: Preset) => {
    setU(p.u);
    setV(p.v);
    setW(p.w);
  };

  const showV = operation !== 'scalar';
  const showW = operation === 'mixed' && dim === 'R3';

  const renderVectorRow = (
    label: string,
    dotClass: string,
    labelClass: string,
    vec: Vector3D,
    setVec: React.Dispatch<React.SetStateAction<Vector3D>>
  ) => (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 transition duration-150 focus-within:border-[var(--border-strong)]">
      <div className="flex w-9 shrink-0 items-center gap-2">
        <span className={`h-2.5 w-2.5 rounded-full ${dotClass}`} />
        <span className={`font-mono text-sm font-semibold ${labelClass}`}>{label}</span>
      </div>

      <div className="flex flex-1 items-center justify-center gap-2">
        {(dim === 'R3' ? (['x', 'y', 'z'] as const) : (['x', 'y'] as const)).map((axis) => (
          <label key={axis} className="flex items-center gap-1.5">
            <span className="text-xs font-medium uppercase text-[var(--text-muted)]">
              {axis}
            </span>
            <input
              type="number"
              step="0.5"
              value={vec[axis]}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setVec((prev) => ({ ...prev, [axis]: Number.isNaN(val) ? 0 : val }));
              }}
              className="h-9 w-14 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-1.5 text-center font-mono text-sm font-medium text-[var(--text-primary)] transition duration-150 hover:border-[var(--border-strong)] focus:border-[var(--accent)]"
            />
          </label>
        ))}
      </div>

      <span className="shrink-0 rounded-md bg-[var(--bg-card)] px-2 py-1 font-mono text-xs text-[var(--text-secondary)]">
        |{label}| = {formatarNum(norma(dim === 'R2' ? { ...vec, z: 0 } : vec))}
      </span>
    </div>
  );

  const resultKey = `${dim}-${operation}-${uEff.x}-${uEff.y}-${uEff.z}-${vEff.x}-${vEff.y}-${vEff.z}-${wEff.x}-${wEff.y}-${wEff.z}-${alpha}`;

  return (
    <div className="flex flex-col gap-4 lg:h-full lg:min-h-0 lg:flex-row">
      {/* COLUNA ESQUERDA: Painel de Controle (~390-410px) */}
      <aside className="flex min-h-0 flex-col gap-3 lg:w-[395px] xl:w-[410px] lg:shrink-0 lg:overflow-y-auto lg:pr-1">
        {/* 1. Espaço Vetorial (R² / R³) */}
        <div className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5 shadow-[var(--shadow-card)]">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Espaço Vetorial
          </span>
          <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-1">
            {(['R2', 'R3'] as DimensionMode[]).map((d) => (
              <button
                key={d}
                onClick={() => handleDimChange(d)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition duration-150 ${
                  dim === d
                    ? 'bg-[var(--accent)] text-white shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {d === 'R2' ? 'R² (2D)' : 'R³ (3D)'}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Vetores u, v, w */}
        <div className="flex flex-col gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Vetores
            </span>
            <span className="text-xs text-[var(--text-muted)]">Coordenadas ({dim})</span>
          </div>

          {renderVectorRow('u', 'bg-[var(--vec-u)]', 'text-[var(--vec-u)]', u, setU)}
          {showV &&
            renderVectorRow('v', 'bg-[var(--vec-v)]', 'text-[var(--vec-v)]', v, setV)}
          {showW &&
            renderVectorRow('w', 'bg-[var(--vec-w)]', 'text-[var(--vec-w)]', w, setW)}
        </div>

        {/* 3. Operações + Presets */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5 shadow-[var(--shadow-card)]">
          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Operação
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {OPERATIONS.map((op) => {
                const disabled = dim === 'R2' && op.r3Only;
                const active = operation === op.id;
                return (
                  <button
                    key={op.id}
                    disabled={disabled}
                    onClick={() => setOperation(op.id)}
                    className={`flex flex-col items-start rounded-xl border px-2.5 py-2 text-left transition duration-150 ${
                      disabled
                        ? 'cursor-not-allowed border-transparent bg-[var(--bg-input)]/40 opacity-40'
                        : active
                        ? 'border-[var(--accent)]/60 bg-[var(--accent)]/15 text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="text-xs font-semibold leading-tight">{op.label}</span>
                    <span className="mt-0.5 font-mono text-xs text-[var(--text-muted)]">
                      {op.formula}
                    </span>
                  </button>
                );
              })}
            </div>

            {dim === 'R2' && (
              <div className="mt-2 flex items-center gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
                <Info className="h-3.5 w-3.5 shrink-0" />
                <span>Produto Vetorial e Misto requerem espaço R³.</span>
              </div>
            )}
          </div>

          {/* Atalhos de propriedades (chips secundários) */}
          <div className="border-t border-[var(--border-subtle)] pt-2.5">
            <span className="mb-1.5 block text-[11px] font-medium text-[var(--text-muted)]">
              Exemplos rápidos
            </span>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => applyPreset(preset)}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition duration-150 hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4. Card de Resultado */}
        <div
          key={resultKey}
          className="animate-result rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-[var(--shadow-card)]"
        >
          {operation === 'add' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  <Plus className="h-3.5 w-3.5 text-[var(--vec-res)]" /> Resultado · Adição
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  Comutativa · {comutativaValida ? 'OK' : 'Erro'}
                </span>
              </div>

              <div className="rounded-xl bg-[var(--bg-input)] p-3 font-mono text-xs text-[var(--text-secondary)]">
                u + v = ({formatarNum(uEff.x)} + {formatarNum(vEff.x)},{' '}
                {formatarNum(uEff.y)} + {formatarNum(vEff.y)}
                {dim === 'R3' ? `, ${formatarNum(uEff.z)} + ${formatarNum(vEff.z)}` : ''})
              </div>

              <div className="font-mono text-lg font-bold text-[var(--vec-res)]">
                u + v = ({formatarNum(sumUV.x)}, {formatarNum(sumUV.y)}
                {dim === 'R3' ? `, ${formatarNum(sumUV.z)}` : ''})
              </div>
            </div>
          )}

          {operation === 'scalar' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  <Maximize2 className="h-3.5 w-3.5 text-[var(--vec-res)]" /> Resultado · Escalar
                </span>
                <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--text-primary)]">
                  α = {alpha}
                </span>
              </div>

              <input
                type="range"
                min={-5}
                max={5}
                step={0.25}
                value={alpha}
                onChange={(e) => setAlpha(parseFloat(e.target.value))}
                className="clean-slider w-full"
              />

              <div className="rounded-xl bg-[var(--bg-input)] p-3 font-mono text-xs text-[var(--text-secondary)]">
                ‖α·u‖ = |{alpha}| · {formatarNum(normU)} ={' '}
                <span className="font-semibold text-[var(--text-primary)]">
                  {formatarNum(normScaledU)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-lg font-bold text-[var(--vec-res)]">
                  {alpha}·u = ({formatarNum(scaledU.x)}, {formatarNum(scaledU.y)}
                  {dim === 'R3' ? `, ${formatarNum(scaledU.z)}` : ''})
                </span>
                {alpha < 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-pink-500/25 bg-pink-500/10 px-2.5 py-0.5 text-[11px] font-medium text-pink-300">
                    <AlertTriangle className="h-3 w-3" /> Sentido invertido
                  </span>
                )}
              </div>
            </div>
          )}

          {operation === 'dot' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  <Compass className="h-3.5 w-3.5 text-[var(--vec-res)]" /> Resultado · Escalar
                </span>
                {ortogonais && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/25 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-300">
                    <CheckCircle2 className="h-3 w-3" /> Ortogonais (90°)
                  </span>
                )}
              </div>

              <div className="rounded-xl bg-[var(--bg-input)] p-3 font-mono text-xs text-[var(--text-secondary)]">
                u · v = ({formatarNum(uEff.x)})({formatarNum(vEff.x)}) + (
                {formatarNum(uEff.y)})({formatarNum(vEff.y)})
                {dim === 'R3' ? ` + (${formatarNum(uEff.z)})(${formatarNum(vEff.z)})` : ''}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-lg font-bold text-[var(--vec-res)]">
                  u · v = {formatarNum(dotUV)}
                </span>
                <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2.5 py-0.5 font-mono text-xs text-[var(--text-primary)]">
                  θ ={' '}
                  {angleUV.valido
                    ? `${formatarNum(angleUV.graus)}° (${formatarNum(angleUV.radianos, 2)} rad)`
                    : 'N/A'}
                </span>
              </div>
            </div>
          )}

          {operation === 'cross' && dim === 'R3' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  <X className="h-3.5 w-3.5 text-[var(--vec-res)]" /> Resultado · Vetorial
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  Anticomutativa · {antiComutativaValida ? 'OK' : 'Erro'}
                </span>
              </div>

              <div className="rounded-xl bg-[var(--bg-input)] p-3 font-mono text-xs leading-relaxed text-[var(--text-secondary)]">
                i({formatarNum(uEff.y)}·{formatarNum(vEff.z)} − {formatarNum(uEff.z)}·
                {formatarNum(vEff.y)}) − j({formatarNum(uEff.x)}·{formatarNum(vEff.z)} −{' '}
                {formatarNum(uEff.z)}·{formatarNum(vEff.x)}) + k({formatarNum(uEff.x)}·
                {formatarNum(vEff.y)} − {formatarNum(uEff.y)}·{formatarNum(vEff.x)})
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-lg font-bold text-[var(--vec-res)]">
                  u × v = ({formatarNum(crossUV.vetor.x)}, {formatarNum(crossUV.vetor.y)},{' '}
                  {formatarNum(crossUV.vetor.z)})
                </span>
                <span className="rounded-full border border-sky-500/25 bg-sky-500/10 px-2.5 py-0.5 font-mono text-xs font-medium text-sky-300">
                  Área = {formatarNum(crossUV.area)} u.a.
                </span>
              </div>
            </div>
          )}

          {operation === 'mixed' && dim === 'R3' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  <Layers className="h-3.5 w-3.5 text-[var(--vec-res)]" /> Resultado · Misto
                </span>
                {mixedUVW.coplanares && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
                    <AlertTriangle className="h-3 w-3" /> Coplanares
                  </span>
                )}
              </div>

              <div className="rounded-xl bg-[var(--bg-input)] p-3 font-mono text-xs text-[var(--text-secondary)]">
                ({formatarNum(crossUV.vetor.x)}, {formatarNum(crossUV.vetor.y)},{' '}
                {formatarNum(crossUV.vetor.z)}) · ({formatarNum(wEff.x)}, {formatarNum(wEff.y)},{' '}
                {formatarNum(wEff.z)})
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-lg font-bold text-[var(--vec-res)]">
                  [u, v, w] = {formatarNum(mixedUVW.escalar)}
                </span>
                <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs font-medium text-emerald-300">
                  Volume = {formatarNum(mixedUVW.volume)} u.v.
                </span>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* COLUNA DIREITA: Gráfico Protagonista */}
      <section className="min-h-[420px] flex-1 lg:min-h-0 lg:min-w-0">
        <VectorPlot
          dim={dim}
          operation={operation}
          u={uEff}
          v={vEff}
          w={wEff}
          alpha={alpha}
        />
      </section>
    </div>
  );
};
