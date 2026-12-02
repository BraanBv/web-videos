/**
 * Detección de malas palabras: cada palabra se normaliza (minúsculas, sin acentos,
 * leetspeak básico, letras repetidas colapsadas) y se compara contra la lista.
 * Si coincide, se censura conservando la longitud original.
 */

const BAD_WORDS = [
  'puta', 'puto', 'putas', 'putos', 'putita', 'putito', 'putazo', 'putisima', 'putiza',
  'pendejo', 'pendeja', 'pendejos', 'pendejas', 'pendejada', 'pendejadas',
  'cabron', 'cabrona', 'cabrones', 'cabronas',
  'chingar', 'chingada', 'chingado', 'chingados', 'chingadera', 'chingaderas', 'chingon', 'chingona',
  'chinga', 'chingas', 'chingate', 'chingue', 'chingues',
  'verga', 'vergas', 'vergazo', 'vergudo',
  'mierda', 'mierdas', 'mierdero',
  'pinche', 'pinches',
  'culero', 'culera', 'culeros', 'culeras', 'culo', 'culos',
  'joto', 'jotos', 'maricon', 'maricones', 'marica', 'maricas',
  'puneta', 'punetas', 'panocha', 'pito', 'pitos',
  'mamon', 'mamona', 'mamones', 'mamada', 'mamadas', 'mamar',
  'idiota', 'idiotas', 'imbecil', 'imbeciles', 'estupido', 'estupida', 'estupidos', 'estupidas',
  'zorra', 'zorras', 'perra', 'perras', 'cojer', 'coger', 'cogida',
  'naco', 'nacos', 'retrasado', 'retrasada', 'mongol', 'mongolo',
  'fuck', 'fucking', 'shit', 'bitch', 'asshole', 'dick', 'pussy',
];

const collapse = (w: string) => w.replace(/(.)\1+/g, '$1');

const BAD_SET = new Set(BAD_WORDS.map(collapse));

const LEET: Record<string, string> = { '4': 'a', '@': 'a', '3': 'e', '1': 'i', '!': 'i', '0': 'o', '5': 's', '$': 's', '7': 't' };

export const normalize = (word: string): string =>
  collapse(
    word
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[4@31!05$7]/g, (c) => LEET[c] ?? c)
      .replace(/[^a-zñ]/g, ''),
  );

const isBad = (word: string): boolean => {
  const n = normalize(word);
  return n.length > 1 && BAD_SET.has(n);
};

export const containsBadWords = (text: string): boolean =>
  (text.match(/[\p{L}\p{N}@$!]+/gu) ?? []).some(isBad);

export const censor = (text: string): string =>
  text.replace(/[\p{L}\p{N}@$!]+/gu, (word) => (isBad(word) ? '*'.repeat(word.length) : word));
