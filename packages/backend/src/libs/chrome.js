import AmbitoDolar from '@ambito-dolar/core';
import chromium from '@sparticuz/chromium';
import prettyBytes from 'pretty-bytes';
import { launch } from 'puppeteer-core';
import sharp from 'sharp';

import Shared from './shared.js';

const storeS3File = async (buffer, isStory = false) => {
  const folder = isStory ? 'social-images/stories' : 'social-images';
  // sharp always hands over a jpeg, instagram takes only that
  const key = `${folder}/${crypto.randomUUID()}.jpg`;
  return Shared.storeObject(key, buffer, false, {
    ContentType: 'image/jpeg',
    CacheControl: 'public, max-age=31536000',
  }).then(({ url }) => url);
};

// jpeg compression settings optimized for instagram
const JPEG_OPTIONS = {
  quality: 92,
  chromaSubsampling: '4:4:4',
  mozjpeg: true,
};

// the viewport already holds the ratio, 1:1, 4:5 or 9:16, so the width alone sizes the image
const toJpeg = (buffer) =>
  sharp(buffer).resize({ width: 1080 }).jpeg(JPEG_OPTIONS).toBuffer();

const generateScreenshot = async (url, opts) => {
  const start_time = Date.now();
  const isSquare = opts?.square === true;
  const browser = await launch({
    args: chromium.args,
    defaultViewport: chromium.defaultViewport,
    executablePath: await chromium.executablePath(),
    headless: chromium.headless,
  });
  const page = await browser.newPage();
  await page.setViewport({
    width: AmbitoDolar.VIEWPORT_PORTRAIT_WIDTH,
    height: isSquare
      ? AmbitoDolar.VIEWPORT_PORTRAIT_WIDTH
      : AmbitoDolar.VIEWPORT_PORTRAIT_HEIGHT,
    deviceScaleFactor: 2,
  });
  await page.emulateTimezone(AmbitoDolar.TIMEZONE);
  await page.emulateMediaFeatures([
    { name: 'prefers-color-scheme', value: 'dark' },
  ]);
  await page.goto(url, { waitUntil: 'networkidle0' });
  // a faster png encoding, same pixels
  const file = await page.screenshot({ optimizeForSpeed: true });
  await page.setViewport({
    width: AmbitoDolar.VIEWPORT_PORTRAIT_WIDTH,
    // 9:16 story
    height: (AmbitoDolar.VIEWPORT_PORTRAIT_WIDTH / 9) * 16,
    deviceScaleFactor: 2,
  });
  const story_file = await page.screenshot({ optimizeForSpeed: true });
  await browser.close();
  const [sharp_file, sharp_story_file] = await Promise.all(
    [file, story_file].map(toJpeg),
  );
  // parallelize image upload
  const [target_url, target_story_url] = await Promise.all([
    storeS3File(sharp_file),
    storeS3File(sharp_story_file, true),
  ]);
  const duration = AmbitoDolar.formatDuration(Date.now() - start_time);
  const file_size = prettyBytes(sharp_file.length, { space: false });
  const story_file_size = prettyBytes(sharp_story_file.length, {
    space: false,
  });
  console.info(
    'Screenshot completed',
    JSON.stringify({
      url,
      target_url,
      target_story_url,
      duration,
      file_size,
      story_file_size,
    }),
  );
  return {
    file: sharp_file,
    target_url,
    target_story_url,
  };
};

// a failed screenshot throws, each caller keeps its own fallback
export const publishScreenshot = async (
  url,
  { square, generate_only, targets, caption },
) => {
  const {
    target_url: image_url,
    target_story_url: image_story_url,
    file,
  } = await generateScreenshot(url, { square });
  if (generate_only === true) {
    return { image_url, image_story_url };
  }
  return Shared.triggerSocials(
    targets,
    caption,
    image_url,
    image_story_url,
    file,
  );
};
