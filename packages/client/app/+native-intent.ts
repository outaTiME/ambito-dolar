import {
  donationModal,
  goToDetailFromLink,
  openDetails,
} from '@/utilities/Navigation';

export function redirectSystemPath({ path, initial }) {
  // the user has to see the donation modal, a link must not close it
  if (donationModal.open) {
    return null;
  }
  const route = path.replace(/^[\w+.-]+:\/\/|[?#].*$/g, '');
  // the modal opens from withAppDonation only, a link would skip its checks
  // a link open is not forced, its close would count as a dismiss
  if (/^\/*donate\/*$/.test(route)) {
    return '/';
  }
  // on a cold start the customize modal would be the root screen, its Done has nothing to close
  if (initial && /^\/*customize-/.test(route)) {
    return '/';
  }
  // the order screen alone has no way out on ios, over its list it gets the back
  if (/^\/*customize-rates\/order\/*$/.test(route)) {
    return '/customize-rates';
  }
  // since router 58 a link to another type pushes over the open detail instead of replacing it
  // drop the redirect below once a link can replace the open detail, follow-up asked in expo/expo#51649
  // matched on the route so a query after the type keeps the redirect
  const match = /(?:^|\/)(rates|markets)\/([^/]+)\/*$/.exec(route);
  // with no detail or the same one open, a cold start included, the router already does it right
  if (!match || [undefined, match[2]].includes(openDetails[match[1]])) {
    return path;
  }
  goToDetailFromLink(match[1], match[2]);
  return null;
}
