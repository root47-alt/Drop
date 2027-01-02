/**
 * The main game as text, for whoever wants to try the rules without pictures.
 *
 *   node tools/run/play.ts game.json new 42      starts a run with seed 42
 *   node tools/run/play.ts game.json             shows where you are
 *   node tools/run/play.ts game.json 3           does what stands behind number 3
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { houseRule, payFor, type HouseRuleId } from '../../src/rules/houserules.ts';
import { lampKind } from '../../src/rules/lamps.ts';
import { PARTS, type Choice, type Event, type Run } from '../../src/rules/model.ts';
import { PICTURES } from '../../src/rules/pictures.ts';
import { wattsOf } from '../../src/rules/round.ts';
import { choices, newRun, play } from '../../src/rules/run.ts';
import { kissPrice } from '../../src/rules/kisses.ts';
import { fusePrice, rerollPrice, sellingPrice } from '../../src/rules/shop.ts';
import { orderWith } from '../../src/rules/sockets.ts';
import { stickerKind } from '../../src/rules/stickers.ts';
import { trickKind } from '../../src/rules/tricks.ts';

const print = (line = ''): void => console.log(line);
const signed = (value: number, unit: string): string =>
  value ? `${value > 0 ? '+' : ''}${value} ${unit} ` : '';

function lampName(run: Run, socket: number): string {
  const lamp = run.sockets[socket];
  if (!lamp) return '(empty)';
  const { name, label, burnsFor } = lampKind(lamp.id);
  const grown = burnsFor ? ` [${lamp.grown} rounds left]` : label ? ` [${lamp.grown} ${label}]` : '';
  const kissedTonight = run.table.kissed.includes(socket) && run.phase !== 'shop';
  const kissed = lamp.underGlass ? ' *KISS UNDER GLASS*' : kissedTonight ? ' *KISSED*' : '';
  return `${name.en}${grown}${kissed}${lamp.dark ? ' (OUT)' : ''}`;
}

/** What has happened, in a few words. */
function describe(run: Run, event: Event): string | null {
  switch (event.type) {
    case 'night':
      return `\n=== NIGHT ${event.night + 1} === She can take ${event.limit} W tonight.${event.paid ? ` +${event.paid} dust for the nasty note.` : ''}`;
    case 'deal':
      return `\n--- round ${event.round + 1} of ${run.rounds} ---`;
    case 'reveal':
      return `You take card ${event.card + 1}.`;
    case 'pair':
      return `  Pair: ${PICTURES[event.picture.id].name.en}${event.nth > 1 ? ` (${event.nth}. time)` : ''}, +${event.volts} V`;
    case 'caught':
      return `  CAUGHT! Her ${event.part} lied. +${event.amps} A`;
    case 'got away':
      return '  She got away with a lie. The row ends.';
    case 'lamp': {
      const { volts, amps, times, dust, broke } = event.change;
      const what = `${signed(volts, 'V')}${signed(amps, 'A')}${times === 1 ? '' : `x${times} `}${signed(dust, 'dust')}${broke ? 'BREAKS' : ''}`;
      return what ? `  ${lampName(run, event.socket)}: ${what}` : null;
    }
    case 'sticker':
      return `  ${stickerKind(event.sticker).name.en}`;
    case 'bow':
      return '  The bow: x1.5';
    case 'in the dark':
      return '  In the dark: +4 A';
    case 'fresh slips':
      return `  (her ${event.part} picks up fresh slips)`;
    case 'free blackout':
      return '  The Blackout! But the first card is free. She takes it back and shuffles.';
    case 'umbrella':
      return '  The Blackout drips off your umbrella.';
    case 'blackout':
      return '  THE BLACKOUT!';
    case 'word':
      return `  You say "${event.word ?? '(letter)'}": ${event.works ? 'she takes it back!' : 'she only laughs.'}`;
    case 'jackpot':
      return '  JACKPOT! All six.';
    case 'doubled':
      return '  All of it doubles.';
    case 'switch':
      return 'CLACK. You flip the switch.';
    case 'to her head':
      return `  >>> ${event.watts} W go to her head: ${event.after} of ${event.limit}`;
    case 'charge lost':
      return `  The charge is gone.${event.saved ? ` ${event.saved} W are saved.` : ''}`;
    case 'lamp out':
      return `  ${lampName(run, event.socket)} goes out for tonight.`;
    case 'burned down':
      return `  ${lampKind(event.lamp).name.en} has burned down.`;
    case 'gift':
      return `You give her your ${lampKind(event.lamp).name.en}. For this card everything she shows is TRUE.`;
    case 'trick':
      return `You use: ${trickKind(event.trick).name.en}`;
    case 'she flops':
      return `\n*** SHE FLOPS. ${event.overload.toFixed(1)} times what she can take. +${event.dust} dust ***`;
    case 'still sober':
      return `\n... She is still sober. Your spare fuse burns. She takes: ${event.takes.map(({ lamp }) => lampKind(lamp).name.en).join(', ')}. +${event.dust} dust. She comes again tomorrow.`;
    case 'lights out':
      return '\n### LIGHTS OUT. The run is over. ###';
    case 'won':
      return '\n### YOU HAVE WON THE WEEK! ###';
    default:
      return null;
  }
}

function showTable(run: Run): void {
  const { table } = run;
  print(
    `\nNight ${run.night + 1}, round ${run.round + 1} of ${run.rounds}. Her head: ${run.head} of ${run.limit} W. Dust ${run.dust}, fuses ${run.fuses}.`,
  );
  for (const rule of run.tonight) print(`House rule ${houseRule(rule).name.en}: ${houseRule(rule).text.en}`);
  print('String: ' + run.sockets.map((_, socket) => lampName(run, socket)).join(' | '));
  print(
    `Meter: ${table.meter.volts} V x ${table.meter.amps} A = ${wattsOf(table.meter)} W. Pairs: ${table.pairs}.${table.free ? ' (first card is FREE)' : ''}`,
  );
  print('In her fan: ' + picturesLeft(run) + ' + the Blackout');
  const slips = PARTS.map(
    (part) => `${part} ${'L'.repeat(table.slips[part].lies)}${'t'.repeat(table.slips[part].truths)}`,
  );
  print('Slips (L = lie, t = truth): ' + slips.join('   '));
  if (run.phase === 'card') showFan(run);
  else showWords(run);
}

const picturesLeft = (run: Run): string =>
  run.table.fan
    .flatMap(({ picture }) => (picture ? [picture] : []))
    .map(
      (picture) =>
        `${PICTURES[picture.id].name.en} ${PICTURES[picture.id].volts}V${picture.sticker ? ` (${picture.sticker})` : ''}`,
    )
    .sort()
    .join(', ');

function showFan({ table }: Run): void {
  table.fan.forEach((card, index) => {
    const known = card.open || table.magic.seen.includes(index);
    const face = known ? (card.picture ? PICTURES[card.picture.id].name.en : 'BLACKOUT') : '?';
    const claims = table.claims.filter((claim) => claim.card === index);
    const seen = (lie: boolean): string => (table.magic.seesLies ? (lie ? ' (LIE)' : ' (true)') : '');
    const said = claims
      .map((claim) => `her ${claim.part}: "that one is the Blackout!"${seen(claim.lie)}`)
      .join(' + ');
    print(`  card ${index + 1}: ${face}${table.magic.bow === index ? ' [BOW]' : ''}  ${said}`);
  });
  if (table.magic.honest) print('  (Everything she shows is true.)');
  if (table.magic.sweet)
    print(`  (Her ${table.magic.sweet} tells only the truth, for ${table.magic.sweetCards} more cards.)`);
}

function showWords({ table }: Run): void {
  print('You hold the Blackout. One of the two words makes her take it back.');
  for (const { part, word } of table.wordClaims) print(`  her ${part}: "${word}" won't work!`);
}

function showShop(run: Run): void {
  const shop = run.shop!;
  print(
    `\n--- WATT'S LAMP SHOP --- Dust ${run.dust}, fuses ${run.fuses}. ${run.again ? 'She comes again' : `Next: night ${run.night + 2}`}.`,
  );
  shop.notes.forEach((rules, note) => {
    if (rules.length) print(`  ${note === shop.chosenNote ? 'TOMORROW' : 'or instead'}: ${noteText(rules)}`);
  });
  for (const id of shop.lamps)
    if (id)
      print(
        `  LAMP ${lampKind(id).name.en} (${lampKind(id).colour}), ${lampKind(id).price} dust: ${lampKind(id).text.en}`,
      );
  if (shop.trick)
    print(
      `  TRICK ${trickKind(shop.trick).name.en}, ${trickKind(shop.trick).price} dust: ${trickKind(shop.trick).text.en}`,
    );
  if (shop.sticker)
    print(
      `  STICKER ${stickerKind(shop.sticker).name.en}, ${stickerKind(shop.sticker).price} dust: ${stickerKind(shop.sticker).text.en}`,
    );
  print(
    '  Your string: ' + run.sockets.map((_, socket) => `${socket + 1} ${lampName(run, socket)}`).join(' | '),
  );
  print('  Your tricks: ' + (run.tricks.map((id) => trickKind(id).name.en).join(', ') || 'none'));
}

function noteText(rules: readonly HouseRuleId[]): string {
  const paid = payFor(rules) ? ` [+${payFor(rules)} dust]` : '';
  const texts = rules.map((id) => {
    const { name, text, advice } = houseRule(id);
    return `${name.en}: ${text.en} (Watt: ${advice.en})`;
  });
  return texts.join(' AND ') + paid;
}

function nameOf(run: Run, choice: Choice): string {
  switch (choice.do) {
    case 'take':
      return `take card ${choice.card + 1}`;
    case 'switch':
      return `FLIP THE SWITCH (${wattsOf(run.table.meter)} W and what the lamps add)`;
    case 'say':
      return `say "${choice.word}!"`;
    case 'give':
      return `give her your ${lampName(run, choice.socket)} for good`;
    case 'trick': {
      const target = [
        choice.card === undefined ? '' : ` on card ${choice.card + 1}`,
        choice.part ? ` on her ${choice.part}` : '',
        choice.socket === undefined ? '' : ` on ${lampName(run, choice.socket)}`,
      ].join('');
      return `use ${trickKind(choice.trick).name.en}${target}: ${trickKind(choice.trick).text.en}`;
    }
    case 'buy lamp':
      return `buy ${lampKind(run.shop!.lamps[choice.offer]!).name.en}`;
    case 'buy trick':
      return `buy ${trickKind(run.shop!.trick!).name.en}`;
    case 'buy sticker':
      return `put the ${stickerKind(run.shop!.sticker!).name.en} on ${PICTURES[run.pictures[choice.picture].id].name.en}`;
    case 'buy fuse':
      return `buy a spare fuse (${fusePrice(run)} dust)`;
    case 'buy kiss':
      return `buy her kiss under glass for your ${lampName(run, choice.socket)} (${kissPrice(run)} dust)`;
    case 'sell':
      return `sell ${lampName(run, choice.socket)} for ${sellingPrice(run.sockets[choice.socket]!.id)} dust`;
    case 'choose note':
      return `tomorrow rather ${noteText(run.shop!.notes[choice.note])}`;
    case 'reroll':
      return `new goods (${rerollPrice(run)} dust)`;
    default:
      return choice.do;
  }
}

/** One free socket is enough to choose from: lamps can be moved for nothing. */
function shortList(run: Run): Choice[] {
  const seen = new Set<string>();
  return choices(run).filter((choice) => {
    if (choice.do !== 'buy lamp') return true;
    const isNew = !seen.has(String(choice.offer));
    seen.add(String(choice.offer));
    return isNew;
  });
}

function main(): void {
  const [file, command, ...rest] = process.argv.slice(2);
  const tell = (event: Event): void => {
    const line = describe(run, event);
    if (line) print(line);
  };
  let run: Run = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Run) : newRun(1);
  if (command === 'new') run = newRun(Number(rest[0] ?? 1), {});
  else if (command === 'move') {
    const [from, to] = rest.map((socket) => Number(socket) - 1);
    play(run, { do: 'arrange', order: orderWith(run.sockets, from, to) }, tell);
  } else if (command) {
    const choice = shortList(run)[Number(command) - 1];
    if (!choice) print('There is no such number.');
    else play(run, choice, tell);
  }
  if (run.phase === 'shop') showShop(run);
  else if (run.phase === 'card' || run.phase === 'word') showTable(run);
  print();
  shortList(run).forEach((choice, index) => print(`${index + 1}) ${nameOf(run, choice)}`));
  if (run.phase === 'shop') print('(move 2 5 hangs the second lamp into the fifth socket, for nothing)');
  writeFileSync(file, JSON.stringify(run));
}

main();
