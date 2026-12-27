import type { Achievement, AgainScript, Bark, Barks, Beat, BulbId, Dare, Ending, EndingId, EveningScript, InsomniaText, ItemText, LastChoice, NightScript, Present, Reply, RuleId, Sold, T, TrickId, Truth } from './types.ts';

/** Everything that is written, in one place. Files are found by name, so a missing chapter never stops the rest from working. */
const files = import.meta.glob<Record<string, unknown>>(['./night*.ts', './evenings.ts', './truths.ts', './dares.ts', './endings.ts', './items.ts', './achievements.ts', './insomnia.ts', './faces.ts', './presents.ts'], { eager: true });
const all: Record<string, unknown> = {}; for (const m of Object.values(files)) Object.assign(all, m);
const get = <T>(k: string, d: T): T => (all[k] as T) ?? d;
const empty = (id: number): NightScript => ({ id, title: { en: `Night ${id}`, es: `Noche ${id}` }, clock: '3:04', enter: [], leave: [], barks: {} });

export const nights: NightScript[] = Array.from({ length: 8 }, (_, i) => get(`night${i}`, empty(i)));
/** Night 5 by candle and night 6 without a mouth have their own pieces. */
export const extra = { candle: get<Barks>('candle', {}), /** By candle she shows you where it is. */ tells: get<Bark[]>('tells', []), lied: get<Beat[]>('lied', []), toldTruth: get<Beat[]>('toldTruth', []), quiet: get<Barks>('quiet', {}), smile: get<Beat[]>('smile', []), noticed: get<Beat[]>('noticed', []), /** All three parts of her found out in one hand. */ faces: get<Bark[]>('faces', []), /** What she makes of HOLD ON and LET GO. */ reads: get<Record<'holdTake' | 'holdLeave' | 'letTake' | 'letLeave', Bark[]>>('reads', { holdTake: [], holdLeave: [], letTake: [], letLeave: [] }) };
export const evenings: EveningScript[] = get('evenings', []);
export const eveningsAgain: Partial<Record<number, AgainScript>> = get('eveningsAgain', {});
/** Evening 6: the no stays a no, but one more reply is offered. */
export const secondThought: Reply | null = get<Reply | null>('secondThought', null);
export const quietNight: Beat[] = get('quietNight', []);
/** Watt's counter: questions about the old bulb, and presents for Lumi. */
export const presents: Present[] = get('presents', []);
export const watt = { asks: get<{ q: T; a: T }[]>('asks', []), all: get<T>('askedAll', { en: '', es: '' }), sold: get<Sold>('sold', { bulb: [], trick: [], mug: { en: '', es: '' }, scarf: { en: '', es: '' }, light: { en: '', es: '' } }) };
export const gifts = { mugWord: get<T>('mugWord', { en: '', es: '' }), lastClick: get<T>('lastClick', { en: '', es: '' }), ownMug: get<T>('ownMug', { en: '', es: '' }) };
export const truths: Truth[] = get('truths', []);
export const dares: Dare[] = get('dares', []);
/** Dares that work without a mouth. */
export const silentDares: readonly string[] = get('silentDares', []);
export const endings: Ending[] = get('endings', []);
export const lastChoice: LastChoice = get('lastChoice', { offer: [], nudge: [], bulbs: [], shake: [], dark: [], tookIt: [], asks: [], heldOn: [], letGo: [], asksAgain: [], letGoAgain: [], wonDark: [], lostLit: [] });
const none = {} as Record<string, ItemText>;
export const items = { bulbs: get('bulbs', none) as Record<BulbId, ItemText>, tricks: get('tricks', none) as Record<TrickId, ItemText>, rules: get('rules', none) as Record<RuleId, ItemText> };
export const achievements: Achievement[] = get('achievements', []);
export const insomnia: InsomniaText = get('insomnia', { intro: [], nights: [], over: [], barks: {} });
export const ending = (id: EndingId): Ending | undefined => endings.find((e) => e.id === id);
