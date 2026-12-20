import { Redirect } from 'expo-router';

// an unknown link opens the app instead of the router error screen
export default function NotFoundRoute() {
  return <Redirect href="/" />;
}
