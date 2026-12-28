/** The achievements: two tables for the import into Steamworks (steam/README.md, step 11), and one to read. */
import { achievements } from '../../src/content/achievements.ts';
import { LANGS } from '../../src/engine/i18n.ts';
import { STEAM } from '../../src/engine/steam.ts';
import { languages, say } from './languages.mjs';

/** Steamworks reads these names of columns. What they do not say here is empty: we count nothing. */
export const definitions = (config) =>
  csv([
    [
      'api_name',
      'setid',
      'permission',
      'spoiler',
      'archived',
      'progress_stat_name',
      'progress_stat_min',
      'progress_stat_max',
    ],
    ...achievements.map(({ id, hidden }) => [
      config.achievement(id),
      '',
      'Client',
      String(!!hidden),
      'false',
      '',
      '',
      '',
    ]),
  ]);

export const translations = (config) =>
  csv([
    ['api_name', 'field', ...languages],
    ...achievements.flatMap(({ id, name, desc }) => [
      [config.achievement(id), 'name', ...inAllLanguages(name)],
      [config.achievement(id), 'description', ...inAllLanguages(desc)],
    ]),
  ]);
const inAllLanguages = (text) => languages.map((language) => say(text, STEAM[language]));

const csv = (rows) => `${rows.map((row) => row.map(cell).join(',')).join('\n')}\n`;
const cell = (text) => (/[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text);

// ------------------------------------------------------------------ to read

export function table(config) {
  const spoken = LANGS.filter(({ id }) => languages.some((language) => STEAM[language] === id));
  const example = config.achievement(achievements[0].id);
  return `# The ${achievements.length} achievements

Written by \`npm run steam:files\` from \`src/content/achievements.ts\`. To read, not to type: the two .csv files next to this one hold the same for the import (steam/README.md, step 11).

Every achievement has two pictures in \`pictures/\`, for example \`${example}_ACHIEVED.png\` and, for those who do not have it yet, \`${example}_UNACHIEVED.png\`.

| Name for the program | Hidden | ${spoken.map(({ name }) => name).join(' | ')} |
|---|---|${spoken.map(() => '---|').join('')}
${achievements.map((achievement) => row(config, achievement, spoken)).join('\n')}
`;
}

function row(config, { id, hidden, name, desc }, spoken) {
  const words = spoken.map((language) => `**${say(name, language.id)}**<br>${say(desc, language.id)}`);
  return `| \`${config.achievement(id)}\` | ${hidden ? 'yes' : ''} | ${words.join(' | ')} |`;
}
