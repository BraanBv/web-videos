/** Grupos de la prepa: 6 semestres × 2 especialidades. */

export const SEMESTERS = [1, 2, 3, 4, 5, 6] as const;

export type Specialty = 'ejecutivo-bilingue' | 'computacion';

export const SPECIALTIES: { key: Specialty; label: string }[] = [
  { key: 'ejecutivo-bilingue', label: 'Ejecutivo Bilingüe' },
  { key: 'computacion', label: 'Computación' },
];

export const isSemester = (value: unknown): value is number =>
  typeof value === 'number' && (SEMESTERS as readonly number[]).includes(value);

export const isSpecialty = (value: unknown): value is Specialty =>
  SPECIALTIES.some((s) => s.key === value);
