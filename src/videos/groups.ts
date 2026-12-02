/** Grupos de la prepa: por ahora solo hay 1°, 3° y 5° semestre, cada uno con 2 especialidades. */

export const SEMESTERS = [1, 3, 5] as const;

export type Specialty = 'ejecutivo-bilingue' | 'computacion';

export const SPECIALTIES: { key: Specialty; label: string }[] = [
  { key: 'ejecutivo-bilingue', label: 'Ejecutivo Bilingüe' },
  { key: 'computacion', label: 'Computación' },
];

export const isSemester = (value: unknown): value is number =>
  typeof value === 'number' && (SEMESTERS as readonly number[]).includes(value);

export const isSpecialty = (value: unknown): value is Specialty =>
  SPECIALTIES.some((s) => s.key === value);
