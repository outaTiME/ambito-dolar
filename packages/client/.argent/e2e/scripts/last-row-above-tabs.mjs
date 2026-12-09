// the list scrolled to its end leaves its last row whole and above the native tab bar
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const argent = fileURLToPath(
  new URL('../../../../../node_modules/.bin/argent', import.meta.url),
);
const { description } = JSON.parse(
  execFileSync(
    argent,
    [
      'run',
      'describe',
      '--udid',
      process.env.ARGENT_DEVICE_ID,
      '--raw',
      '--json',
    ],
    {
      encoding: 'utf8',
    },
  ),
);
const frames = description.split('\n').flatMap((line) => {
  const match = line.match(
    /^\s*(\w+) "(.*?)".*\(([\d.]+),([\d.]+),([\d.]+),([\d.]+)\)$/,
  );
  if (!match) {
    return [];
  }
  const [, role, label, , y, , h] = match;
  return [
    { role, label, y: Number(y), h: Number(h), bottom: Number(y) + Number(h) },
  ];
});
const tabs = ['Cotizaciones', 'Indicadores', 'Conversor', 'Ajustes'];
const tabTop = Math.min(
  ...frames
    .filter(({ role, label }) => role === 'FrameLayout' && tabs.includes(label))
    .map(({ y }) => y),
);
// a rate row reads as name / value / date / change
const rows = frames.filter(
  ({ role, label }) => role === 'ViewGroup' && label.includes(' / '),
);
if (!Number.isFinite(tabTop) || rows.length < 2) {
  throw new Error(`no tab bar or rate rows in the tree (${rows.length} rows)`);
}
const last = rows.reduce((a, b) => (b.bottom > a.bottom ? b : a));
const height = Math.max(...rows.map(({ h }) => h));
// android clips a row the scroll view cuts, a whole one keeps the full row height
if (last.h < height * 0.95) {
  throw new Error(`last row cut: ${last.label} ${last.h} of ${height}`);
}
if (last.bottom > tabTop + 0.002) {
  throw new Error(
    `last row under the tab bar: ${last.label} ends ${last.bottom}, bar at ${tabTop}`,
  );
}
