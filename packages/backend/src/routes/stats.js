import AmbitoDolar from '@ambito-dolar/core';
import _ from 'lodash';

import Shared from '../libs/shared.js';

export const handler = Shared.wrapHandler(async (event) => {
  const { earlier = false } = event.queryStringParameters || {};
  try {
    const credentials = Buffer.from(
      [process.env.AMPLITUDE_API_KEY, process.env.AMPLITUDE_SECRET_KEY].join(
        ':',
      ),
    ).toString('base64');
    const results = await AmbitoDolar.fetch(
      process.env.AMPLITUDE_USAGE_STATS_URL,
      {
        headers: {
          Authorization: `Basic ${credentials}`,
        },
      },
    )
      .json()
      .then(({ data: { labels = [], values = [] } = {} }) => {
        // remove current stats when earlier flag
        if (Shared.isQueryParamTruthy(earlier) === true) {
          values.pop();
        }
        const date = labels[values.length - 1]?.[0];
        const [users, events, conversions] = _.chain(values)
          .last()
          .chunk(3)
          .filter((stats) => stats.length === 3)
          // same change as getNextRateStat, truncated from the two values
          .map(([prev, curr]) => [
            prev,
            curr,
            prev ? AmbitoDolar.getNumber((curr / prev - 1) * 100) : 0,
          ])
          .value();
        if (date && users && events && conversions) {
          return {
            date,
            users,
            events,
            conversions,
          };
        }
        throw new Error('No data available');
      });
    return Shared.serviceResponse(null, 200, results);
  } catch (error) {
    return Shared.serviceResponse(null, error.code || 400, {
      error: error.message,
    });
  }
});
