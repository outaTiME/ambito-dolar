// a quick action on a closed app is a cold start, launch leaves it running
import { execFileSync } from 'node:child_process';

execFileSync('xcrun', [
  'simctl',
  'terminate',
  process.env.ARGENT_DEVICE_ID,
  'im.outa.AmbitoDolar',
]);
