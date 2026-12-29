// a quick action on a closed app is a cold start, launch leaves it running
import { execFileSync } from 'node:child_process';

const {
  ARGENT_DEVICE_ID: device,
  ARGENT_DEVICE_PLATFORM: platform,
  KEEP_TASK: keepTask,
} = process.env;
const app = 'im.outa.AmbitoDolar';
if (platform !== 'android') {
  execFileSync('xcrun', ['simctl', 'terminate', device, app]);
} else {
  // the system kills it like this, the task stays, and am kill skips an app still on screen
  const kill = `for i in $(seq 20); do pidof ${app} || exit 0; am kill ${app}; sleep 0.5; done; exit 1`;
  execFileSync('adb', [
    '-s',
    device,
    'shell',
    keepTask ? kill : `am force-stop ${app}`,
  ]);
}
