import { Redirect, useCanGoBack } from 'expo-router';
import React from 'react';

import { goBack } from '@/utilities/Navigation';

// a link to the root leaves the user where they were, a launch lands on the rates
export default function IndexRoute() {
  // read once, the back below flips it and would redirect
  const [home] = React.useState(!useCanGoBack());
  React.useEffect(() => {
    if (!home) {
      goBack();
    }
  }, [home]);
  return home ? <Redirect href="/rates" /> : null;
}
