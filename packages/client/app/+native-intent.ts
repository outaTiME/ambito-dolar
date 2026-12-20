import {
  donationModal,
  goToDetailFromLink,
  openDetails,
} from '@/utilities/Navigation';

export function redirectSystemPath({ path }) {
  // the user has to see the donation modal, a link must not close it
  if (donationModal.open) {
    return null;
  }
  // since router 58 a link to another type pushes over the open detail instead of replacing it
  // drop the redirect below once a link can replace the open detail, follow-up asked in expo/expo#51649
  const match = /(?:^|\/)(rates|markets)\/([^/?#]+)\/?$/.exec(path);
  // with no detail or the same one open, a cold start included, the router already does it right
  if (!match || [undefined, match[2]].includes(openDetails[match[1]])) {
    return path;
  }
  goToDetailFromLink(match[1], match[2]);
  return null;
}
