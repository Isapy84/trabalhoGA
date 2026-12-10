/**
 * Motor Matemático Compartilhado — Geometria Analítica e Cálculo Vetorial (R² e R³)
 * Utilizado tanto pela Calculadora Vetorial quanto pelo jogo Arcade Galaga.
 */

export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export type VectorInput = {
  x: number;
  y: number;
  z?: number;
};

export interface AngleResult {
  radianos: number;
  graus: number;
  valido: boolean;
}

export interface CrossProductResult {
  vetor: Vector3D;
  area: number;
}

export interface MixedProductResult {
  escalar: number;
  volume: number;
  coplanares: boolean;
}

const EPSILON = 1e-6;

/** Normaliza qualquer entrada vetorial para Vector3D (z = 0 por padrão em R²). */
export function toVector3D(v: VectorInput): Vector3D {
  return {
    x: Number.isFinite(v.x) ? v.x : 0,
    y: Number.isFinite(v.y) ? v.y : 0,
    z: Number.isFinite(v.z) ? (v.z ?? 0) : 0,
  };
}

/** Adição de vetores: u + v */
export function somarVetores(u: VectorInput, v: VectorInput): Vector3D {
  const a = toVector3D(u);
  const b = toVector3D(v);
  return {
    x: a.x + b.x,
    y: a.y + b.y,
    z: a.z + b.z,
  };
}

/** Subtração de vetores: u - v */
export function subtrairVetores(u: VectorInput, v: VectorInput): Vector3D {
  const a = toVector3D(u);
  const b = toVector3D(v);
  return {
    x: a.x - b.x,
    y: a.y - b.y,
    z: a.z - b.z,
  };
}

/** Multiplicação por escalar: α · u */
export function multiplicarPorEscalar(alpha: number, u: VectorInput): Vector3D {
  const a = toVector3D(u);
  return {
    x: alpha * a.x,
    y: alpha * a.y,
    z: alpha * a.z,
  };
}

/** Norma / Módulo euclidiano: ||u|| */
export function norma(u: VectorInput): number {
  const a = toVector3D(u);
  return Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
}

/** Normalização (versor): û = u / ||u|| */
export function normalizar(u: VectorInput): Vector3D {
  const a = toVector3D(u);
  const n = norma(a);
  if (n < EPSILON) {
    return { x: 0, y: 0, z: 0 };
  }
  return {
    x: a.x / n,
    y: a.y / n,
    z: a.z / n,
  };
}

/** Produto Escalar: u · v = ux*vx + uy*vy + uz*vz */
export function produtoEscalar(u: VectorInput, v: VectorInput): number {
  const a = toVector3D(u);
  const b = toVector3D(v);
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

/** Ângulo θ entre dois vetores em radianos e graus. */
export function anguloEntreVetores(u: VectorInput, v: VectorInput): AngleResult {
  const nu = norma(u);
  const nv = norma(v);
  if (nu < EPSILON || nv < EPSILON) {
    return { radianos: 0, graus: 0, valido: false };
  }
  const cosTheta = Math.max(-1, Math.min(1, produtoEscalar(u, v) / (nu * nv)));
  const radianos = Math.acos(cosTheta);
  const graus = (radianos * 180) / Math.PI;
  return { radianos, graus, valido: true };
}

/**
 * Produto Vetorial em R³: u × v
 * Retorna o vetor ortogonal resultante e a área do paralelogramo ||u × v||.
 * Para vetores 2D (z = 0), o componente z indica a orientação (regra da mão direita).
 */
export function produtoVetorial(u: VectorInput, v: VectorInput): CrossProductResult {
  const a = toVector3D(u);
  const b = toVector3D(v);
  const vetor: Vector3D = {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
  return {
    vetor,
    area: norma(vetor),
  };
}

/**
 * Produto Misto em R³: [u, v, w] = (u × v) · w
 * Retorna o escalar (determinante 3x3), o volume do paralelepípedo |[u, v, w]|
 * e se os vetores são coplanares (volume ≈ 0).
 */
export function produtoMisto(
  u: VectorInput,
  v: VectorInput,
  w: VectorInput
): MixedProductResult {
  const { vetor: uCrossV } = produtoVetorial(u, v);
  const escalar = produtoEscalar(uCrossV, w);
  const volume = Math.abs(escalar);
  return {
    escalar,
    volume,
    coplanares: volume < EPSILON,
  };
}

/** Verifica igualdade aproximada entre dois vetores. */
export function vetoresIguais(
  u: VectorInput,
  v: VectorInput,
  epsilon = EPSILON
): boolean {
  const a = toVector3D(u);
  const b = toVector3D(v);
  return (
    Math.abs(a.x - b.x) < epsilon &&
    Math.abs(a.y - b.y) < epsilon &&
    Math.abs(a.z - b.z) < epsilon
  );
}

/** Verifica se dois vetores não-nulos são ortogonais (u · v ≈ 0). */
export function saoOrtogonais(u: VectorInput, v: VectorInput): boolean {
  return (
    norma(u) >= EPSILON &&
    norma(v) >= EPSILON &&
    Math.abs(produtoEscalar(u, v)) < EPSILON
  );
}

/** Formata número evitando -0.00 e excesso de casas decimais. */
export function formatarNum(n: number, casas = 2): string {
  const cleaned = Math.abs(n) < 1e-9 ? 0 : n;
  return Number(cleaned.toFixed(casas)).toString();
}

