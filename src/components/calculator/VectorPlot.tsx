import React, { useEffect, useMemo, useRef, useState } from 'react';
import Plotly from 'plotly.js-dist-min';
import createPlotlyComponent from 'react-plotly.js/factory';
import { Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import {
  type Vector3D,
  formatarNum,
  multiplicarPorEscalar,
  norma,
  produtoVetorial,
  somarVetores,
} from '../../utils/vectorMath';

const Plot = createPlotlyComponent(Plotly);

export type DimensionMode = 'R2' | 'R3';
export type OperationMode = 'add' | 'scalar' | 'dot' | 'cross' | 'mixed';

interface VectorPlotProps {
  dim: DimensionMode;
  operation: OperationMode;
  u: Vector3D;
  v: Vector3D;
  w: Vector3D;
  alpha: number;
}

const COLORS = {
  u: '#38BDF8',
  v: '#F472B6',
  w: '#FBBF24',
  res: '#34D399',
};

const BG_PLOT = '#131A2A';
const GRID_COLOR = 'rgba(148, 163, 184, 0.12)';

export const VectorPlot: React.FC<VectorPlotProps> = ({
  dim,
  operation,
  u,
  v,
  w,
  alpha,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [cameraRev, setCameraRev] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen errors if blocked by browser
    }
  };

  const resetCamera = () => {
    setCameraRev((prev) => prev + 1);
  };

  const { data, layout } = useMemo(() => {
    const sumUV = somarVetores(u, v);
    const scaledU = multiplicarPorEscalar(alpha, u);
    const crossUV = produtoVetorial(u, v).vetor;

    if (dim === 'R2') {
      const traces: any[] = [];
      const annotations: any[] = [];
      const coordAbsValues: number[] = [Math.abs(u.x), Math.abs(u.y)];

      const addVec2D = (vec: Vector3D, shortName: string, color: string) => {
        coordAbsValues.push(Math.abs(vec.x), Math.abs(vec.y));
        const coordText = `${shortName} (${formatarNum(vec.x, 1)}, ${formatarNum(vec.y, 1)})`;

        traces.push({
          type: 'scatter',
          mode: 'lines+markers+text',
          x: [0, vec.x],
          y: [0, vec.y],
          text: ['', shortName],
          textposition: vec.y >= 0 ? 'top right' : 'bottom right',
          textfont: {
            size: 13,
            color,
            family: 'Inter, sans-serif',
          },
          name: coordText,
          line: { color, width: 4 },
          marker: { size: [4, 7], color },
          hoverlabel: {
            bgcolor: '#0B0F1A',
            bordercolor: color,
            font: { color: '#F1F5F9', family: 'JetBrains Mono, monospace', size: 12 },
          },
          hovertemplate: `${coordText}<extra></extra>`,
        });

        if (Math.hypot(vec.x, vec.y) > 1e-4) {
          annotations.push({
            x: vec.x,
            y: vec.y,
            ax: 0,
            ay: 0,
            xref: 'x',
            yref: 'y',
            axref: 'x',
            ayref: 'y',
            showarrow: true,
            arrowhead: 3,
            arrowsize: 1.5,
            arrowwidth: 2.5,
            arrowcolor: color,
          });
        }
      };

      addVec2D(u, 'u', COLORS.u);

      if (operation === 'add') {
        addVec2D(v, 'v', COLORS.v);
        addVec2D(sumUV, 'u+v', COLORS.res);

        traces.push({
          type: 'scatter',
          mode: 'lines',
          x: [u.x, sumUV.x, v.x],
          y: [u.y, sumUV.y, v.y],
          name: 'Paralelogramo',
          line: { color: 'rgba(148, 163, 184, 0.45)', width: 1.5, dash: 'dash' },
          hoverinfo: 'skip',
        });
      } else if (operation === 'scalar') {
        addVec2D(scaledU, `${alpha}·u`, COLORS.res);
      } else if (operation === 'dot') {
        addVec2D(v, 'v', COLORS.v);
      }

      const maxVal = Math.max(...coordAbsValues);
      const limit = Math.max(3, Number((maxVal * 1.3).toFixed(2)));

      return {
        data: traces,
        layout: {
          paper_bgcolor: BG_PLOT,
          plot_bgcolor: BG_PLOT,
          font: { color: '#CBD5E1', family: 'Inter, sans-serif', size: 12 },
          margin: { l: 48, r: 20, t: 24, b: 44 },
          showlegend: true,
          legend: {
            orientation: 'h',
            y: 0.98,
            x: 0.015,
            xanchor: 'left',
            yanchor: 'top',
            bgcolor: 'rgba(11, 15, 26, 0.78)',
            bordercolor: 'rgba(148, 163, 184, 0.18)',
            borderwidth: 1,
            font: { size: 11, family: 'JetBrains Mono, monospace' },
          },
          xaxis: {
            range: [-limit, limit],
            zeroline: true,
            zerolinecolor: 'rgba(96, 165, 250, 0.55)',
            zerolinewidth: 2,
            gridcolor: GRID_COLOR,
            gridwidth: 1,
            tickfont: { size: 12, color: '#94A3B8', family: 'JetBrains Mono, monospace' },
            title: { text: 'X', font: { size: 12, color: '#60A5FA' } },
          },
          yaxis: {
            range: [-limit, limit],
            scaleanchor: 'x',
            scaleratio: 1,
            zeroline: true,
            zerolinecolor: 'rgba(244, 114, 182, 0.55)',
            zerolinewidth: 2,
            gridcolor: GRID_COLOR,
            gridwidth: 1,
            tickfont: { size: 12, color: '#94A3B8', family: 'JetBrains Mono, monospace' },
            title: { text: 'Y', font: { size: 12, color: '#F472B6' } },
          },
          annotations,
          hovermode: 'closest',
        },
      };
    }

    // R3 Mode
    const traces: any[] = [];
    const coordAbsValues: number[] = [Math.abs(u.x), Math.abs(u.y), Math.abs(u.z)];

    const collectCoords = (vec: Vector3D) => {
      coordAbsValues.push(Math.abs(vec.x), Math.abs(vec.y), Math.abs(vec.z));
    };

    if (operation === 'add') {
      collectCoords(v);
      collectCoords(sumUV);
    } else if (operation === 'scalar') {
      collectCoords(scaledU);
    } else if (operation === 'dot') {
      collectCoords(v);
    } else if (operation === 'cross') {
      collectCoords(v);
      collectCoords(crossUV);
      collectCoords(sumUV);
    } else if (operation === 'mixed') {
      collectCoords(v);
      collectCoords(w);
      collectCoords(somarVetores(u, v));
      collectCoords(somarVetores(u, w));
      collectCoords(somarVetores(v, w));
      collectCoords(somarVetores(somarVetores(u, v), w));
    }

    const maxVal = Math.max(...coordAbsValues);
    const limit = Math.max(3, Number((maxVal * 1.3).toFixed(2)));
    const coneSize = Math.max(0.35, limit * 0.085);

    // Eixos cartesianos sutis com cores distintas cruzando a origem (0,0,0)
    traces.push(
      {
        type: 'scatter3d',
        mode: 'lines',
        x: [-limit, limit],
        y: [0, 0],
        z: [0, 0],
        line: { color: 'rgba(96, 165, 250, 0.35)', width: 2 },
        showlegend: false,
        hoverinfo: 'skip',
      },
      {
        type: 'scatter3d',
        mode: 'lines',
        x: [0, 0],
        y: [-limit, limit],
        z: [0, 0],
        line: { color: 'rgba(244, 114, 182, 0.35)', width: 2 },
        showlegend: false,
        hoverinfo: 'skip',
      },
      {
        type: 'scatter3d',
        mode: 'lines',
        x: [0, 0],
        y: [0, 0],
        z: [-limit, limit],
        line: { color: 'rgba(52, 211, 153, 0.35)', width: 2 },
        showlegend: false,
        hoverinfo: 'skip',
      },
      {
        type: 'scatter3d',
        mode: 'markers',
        x: [0],
        y: [0],
        z: [0],
        marker: { size: 3.5, color: '#94A3B8' },
        showlegend: false,
        hovertemplate: 'Origem (0, 0, 0)<extra></extra>',
      }
    );

    const addVec3D = (
      vec: Vector3D,
      shortName: string,
      color: string,
      textPos: 'top center' | 'bottom center' | 'middle right' = 'top center'
    ) => {
      const len = norma(vec);
      const coordText = `${shortName} (${formatarNum(vec.x, 1)}, ${formatarNum(vec.y, 1)}, ${formatarNum(vec.z, 1)})`;

      traces.push({
        type: 'scatter3d',
        mode: 'lines+text',
        x: [0, vec.x],
        y: [0, vec.y],
        z: [0, vec.z],
        text: ['', shortName],
        textposition: textPos,
        textfont: {
          size: 13,
          color,
          family: 'Inter, sans-serif',
        },
        name: coordText,
        line: { color, width: 7 },
        hoverlabel: {
          bgcolor: '#0B0F1A',
          bordercolor: color,
          font: { color: '#F1F5F9', family: 'JetBrains Mono, monospace', size: 12 },
        },
        hovertemplate: `${coordText}<extra></extra>`,
      });

      if (len > 1e-4) {
        traces.push({
          type: 'cone',
          x: [vec.x],
          y: [vec.y],
          z: [vec.z],
          u: [vec.x / len],
          v: [vec.y / len],
          w: [vec.z / len],
          sizemode: 'absolute',
          sizeref: coneSize,
          anchor: 'tip',
          showscale: false,
          colorscale: [
            [0, color],
            [1, color],
          ],
          name: shortName,
          showlegend: false,
          hoverinfo: 'skip',
        });
      }
    };

    addVec3D(u, 'u', COLORS.u, 'top center');

    if (operation === 'add') {
      addVec3D(v, 'v', COLORS.v, 'bottom center');
      addVec3D(sumUV, 'u+v', COLORS.res, 'top center');

      traces.push({
        type: 'scatter3d',
        mode: 'lines',
        x: [u.x, sumUV.x, v.x],
        y: [u.y, sumUV.y, v.y],
        z: [u.z, sumUV.z, v.z],
        name: 'Paralelogramo',
        line: { color: 'rgba(148, 163, 184, 0.45)', width: 2, dash: 'dash' },
        hoverinfo: 'skip',
      });
    } else if (operation === 'scalar') {
      addVec3D(scaledU, `${alpha}·u`, COLORS.res, 'bottom center');
    } else if (operation === 'dot') {
      addVec3D(v, 'v', COLORS.v, 'bottom center');
    } else if (operation === 'cross') {
      addVec3D(v, 'v', COLORS.v, 'bottom center');
      addVec3D(crossUV, 'u×v', COLORS.res, 'top center');

      traces.push({
        type: 'mesh3d',
        x: [0, u.x, sumUV.x, v.x],
        y: [0, u.y, sumUV.y, v.y],
        z: [0, u.z, sumUV.z, v.z],
        i: [0, 0],
        j: [1, 2],
        k: [2, 3],
        opacity: 0.18,
        color: '#38BDF8',
        name: 'Área ||u × v||',
        showlegend: true,
        hoverinfo: 'skip',
      });

      traces.push({
        type: 'scatter3d',
        mode: 'lines',
        x: [0, u.x, sumUV.x, v.x, 0],
        y: [0, u.y, sumUV.y, v.y, 0],
        z: [0, u.z, sumUV.z, v.z, 0],
        showlegend: false,
        line: { color: 'rgba(56, 189, 248, 0.5)', width: 1.5 },
        hoverinfo: 'skip',
      });
    } else if (operation === 'mixed') {
      addVec3D(v, 'v', COLORS.v, 'bottom center');
      addVec3D(w, 'w', COLORS.w, 'middle right');

      const uv = somarVetores(u, v);
      const uw = somarVetores(u, w);
      const vw = somarVetores(v, w);
      const uvw = somarVetores(uv, w);

      const pts = [{ x: 0, y: 0, z: 0 }, u, v, w, uv, uw, vw, uvw];

      const edges: [number, number][] = [
        [1, 4], [1, 5],
        [2, 4], [2, 6],
        [3, 5], [3, 6],
        [4, 7], [5, 7], [6, 7],
      ];

      const ex: (number | null)[] = [];
      const ey: (number | null)[] = [];
      const ez: (number | null)[] = [];
      edges.forEach(([a, b]) => {
        ex.push(pts[a].x, pts[b].x, null);
        ey.push(pts[a].y, pts[b].y, null);
        ez.push(pts[a].z, pts[b].z, null);
      });

      traces.push({
        type: 'scatter3d',
        mode: 'lines',
        x: ex,
        y: ey,
        z: ez,
        name: 'Arestas',
        line: { color: 'rgba(148, 163, 184, 0.4)', width: 1.5, dash: 'dash' },
        hoverinfo: 'skip',
      });

      const triangles = [
        [0, 1, 4], [0, 4, 2],
        [3, 5, 7], [3, 7, 6],
        [0, 1, 5], [0, 5, 3],
        [2, 4, 7], [2, 7, 6],
        [0, 2, 6], [0, 6, 3],
        [1, 4, 7], [1, 7, 5],
      ];

      traces.push({
        type: 'mesh3d',
        x: pts.map((p) => p.x),
        y: pts.map((p) => p.y),
        z: pts.map((p) => p.z),
        i: triangles.map((t) => t[0]),
        j: triangles.map((t) => t[1]),
        k: triangles.map((t) => t[2]),
        opacity: 0.14,
        color: '#34D399',
        name: 'Volume |[u, v, w]|',
        showlegend: true,
        hoverinfo: 'skip',
      });
    }

    const axis3D = (title: string, titleColor: string) => ({
      title: { text: title, font: { size: 12, color: titleColor, family: 'Inter, sans-serif' } },
      range: [-limit, limit],
      backgroundcolor: BG_PLOT,
      gridcolor: GRID_COLOR,
      gridwidth: 1,
      zeroline: false,
      tickfont: { size: 11, color: '#94A3B8', family: 'JetBrains Mono, monospace' },
      showbackground: true,
    });

    return {
      data: traces,
      layout: {
        paper_bgcolor: BG_PLOT,
        font: { color: '#CBD5E1', family: 'Inter, sans-serif', size: 12 },
        margin: { l: 0, r: 0, t: 8, b: 0 },
        showlegend: true,
        legend: {
          orientation: 'h',
          y: 0.98,
          x: 0.015,
          xanchor: 'left',
          yanchor: 'top',
          bgcolor: 'rgba(11, 15, 26, 0.78)',
          bordercolor: 'rgba(148, 163, 184, 0.18)',
          borderwidth: 1,
          font: { size: 11, family: 'JetBrains Mono, monospace' },
        },
        scene: {
          aspectmode: 'cube',
          xaxis: axis3D('X', '#60A5FA'),
          yaxis: axis3D('Y', '#F472B6'),
          zaxis: axis3D('Z', '#34D399'),
          camera: {
            center: { x: 0, y: 0, z: 0 },
            eye: { x: 1.4, y: 1.4, z: 1.1 },
          },
        },
        uirevision: `cam-${dim}-${cameraRev}`,
      },
    };
  }, [dim, operation, u, v, w, alpha, cameraRev]);

  return (
    <div
      ref={containerRef}
      className="relative h-full min-h-[420px] w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-[var(--shadow-card)] lg:min-h-0"
    >
      <Plot
        data={data}
        layout={layout}
        useResizeHandler
        style={{ width: '100%', height: '100%' }}
        config={{
          displaylogo: false,
          responsive: true,
          displayModeBar: false,
        }}
      />

      {/* Controles flutuantes no canto superior direito */}
      <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
        {dim === 'R3' && (
          <button
            onClick={resetCamera}
            title="Resetar câmera"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)]/80 px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] backdrop-blur-md transition duration-150 hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Resetar câmera</span>
          </button>
        )}
        <button
          onClick={toggleFullscreen}
          title={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)]/80 px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] backdrop-blur-md transition duration-150 hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          {isFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">{isFullscreen ? 'Sair' : 'Tela cheia'}</span>
        </button>
      </div>

      {/* Dica discreta no rodapé */}
      <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-app)]/75 px-3 py-1 text-xs text-[var(--text-secondary)] backdrop-blur-sm">
        {dim === 'R3'
          ? 'Arraste para rotacionar · Scroll para zoom'
          : 'Plano Cartesiano R² · Scroll para zoom'}
      </div>
    </div>
  );
};
