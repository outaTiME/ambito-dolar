// @ts-nocheck
import { compose } from '@reduxjs/toolkit';
import * as Haptics from 'expo-haptics';
import { View, Text, Linking, Platform } from 'react-native';

import AppIconView from '@/components/AppIconView';
import Bounceable from '@/components/Bounceable';
import CardView from '@/components/CardView';
import FixedScrollView from '@/components/FixedScrollView';
import FloatingEmojis from '@/components/FloatingEmojis';
import IconCardItemView from '@/components/IconCardItemView';
import TextCardView from '@/components/TextCardView';
import withContainer from '@/components/withContainer';
import I18n from '@/config/I18n';
import Settings from '@/config/settings';
import Helper from '@/utilities/Helper';

// social links
const TWITTER_DEEP_LINK = 'twitter://user?screen_name=AmbitoDolar';
const TWITTER_WEB_URL = 'https://twitter.com/AmbitoDolar';
const TELEGRAM_DEEP_LINK = 'tg://resolve?domain=AmbitoDolar';
const TELEGRAM_WEB_URL = 'https://telegram.me/AmbitoDolar';
const INSTAGRAM_DEEP_LINK = 'instagram://user?username=ambitodolar';
const INSTAGRAM_WEB_URL = 'https://instagram.com/ambitodolar';
const FACEBOOK_DEEP_LINK = `fb://${
  Platform.OS === 'ios' ? 'page?id=' : 'page/'
}116047123558432`;
const FACEBOOK_WEB_URL = 'https://facebook.com/pg/AmbitoDolar';
const REDDIT_URI = 'www.reddit.com/r/AmbitoDolar';
const REDDIT_DEEP_LINK = `reddit://${REDDIT_URI}`;
const REDDIT_WEB_URL = `https://${REDDIT_URI}`;
const IVORY_DEEP_LINK = `ivory:///user_profile/AmbitoDolar@mastodon.social`;
const MASTODON_URI = 'mastodon.social/@AmbitoDolar';
// https://github.com/mastodon/mastodon-ios/blob/develop/Mastodon/Info.plist#L28
const MASTODON_DEEP_LINK = `mastodon://${MASTODON_URI}`;
const MASTODON_WEB_URL = `https://${MASTODON_URI}`;
const BLUESKY_URI = 'profile/ambitodolar.bsky.social';
const BLUESKY_DEEP_LINK = `bluesky://${BLUESKY_URI}`;
const BLUESKY_WEB_URL = `https://bsky.app/${BLUESKY_URI}`;
const THREADS_DEEP_LINK = 'barcelona://user?username=ambitodolar';
const THREADS_WEB_URL = 'https://www.threads.net/@ambitodolar';
const GITHUB_URI = 'github.com/outaTiME/ambito-dolar';
const GITHUB_DEEP_LINK = `github://${GITHUB_URI}`;
const GITHUB_WEB_URL = `https://${GITHUB_URI}`;

// opens the first url an installed app handles, the last one as is
const openLink = async ([url, ...fallbacks]) =>
  fallbacks.length === 0 || (await Linking.canOpenURL(url))
    ? Linking.openURL(url)
    : openLink(fallbacks);

const onLink =
  (...urls) =>
  () =>
    openLink(urls).catch(console.warn);

const AboutScreen = () => {
  const { theme, fonts } = Helper.useTheme();
  return (
    <FixedScrollView>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          margin: Settings.CONTENT_MARGIN,
          paddingVertical: Settings.PADDING,
        }}
      >
        <FloatingEmojis>
          {({ onNewEmoji }) => (
            <Bounceable
              onPress={(x) => {
                // according to the emoji size (40)
                onNewEmoji(x - 20);
                Helper.haptic(
                  () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
                  Haptics.AndroidHaptics.Virtual_Key,
                );
              }}
            >
              <AppIconView />
            </Bounceable>
          )}
        </FloatingEmojis>
        <View
          style={{
            marginLeft: Settings.PADDING,
          }}
        >
          <Text style={fonts.body} numberOfLines={1}>
            {Settings.APP_NAME} {Settings.APP_VERSION}
          </Text>
          <Text
            style={[
              fonts.subhead,
              {
                color: Settings.getGrayColor(theme),
              },
            ]}
            numberOfLines={1}
          >
            por Ariel Falduto
          </Text>
        </View>
      </View>
      <CardView plain>
        <IconCardItemView
          title={I18n.t('website')}
          iconName="link"
          iconStyle="solid"
          onAction={onLink(Settings.WEBSITE_URL)}
        />
      </CardView>
      <CardView plain>
        <IconCardItemView
          title="Twitter"
          iconName="x-twitter"
          onAction={onLink(TWITTER_DEEP_LINK, TWITTER_WEB_URL)}
        />
        <IconCardItemView
          title="Telegram"
          iconName="telegram"
          onAction={onLink(TELEGRAM_DEEP_LINK, TELEGRAM_WEB_URL)}
        />
        <IconCardItemView
          title="Instagram"
          iconName="instagram"
          onAction={onLink(INSTAGRAM_DEEP_LINK, INSTAGRAM_WEB_URL)}
        />
        <IconCardItemView
          title="Facebook"
          iconName="facebook"
          onAction={onLink(FACEBOOK_DEEP_LINK, FACEBOOK_WEB_URL)}
        />
        <IconCardItemView
          title="Reddit"
          iconName="reddit-alien"
          onAction={onLink(REDDIT_DEEP_LINK, REDDIT_WEB_URL)}
        />
        <IconCardItemView
          title="Mastodon"
          iconName="mastodon"
          onAction={onLink(
            IVORY_DEEP_LINK,
            MASTODON_DEEP_LINK,
            MASTODON_WEB_URL,
          )}
        />
        <IconCardItemView
          title="Bluesky"
          iconName="bluesky"
          onAction={onLink(BLUESKY_DEEP_LINK, BLUESKY_WEB_URL)}
        />
        <IconCardItemView
          title="Threads"
          iconName="threads"
          onAction={onLink(THREADS_DEEP_LINK, THREADS_WEB_URL)}
        />
        <IconCardItemView
          title="GitHub"
          iconName="github"
          onAction={onLink(GITHUB_DEEP_LINK, GITHUB_WEB_URL)}
        />
      </CardView>
      <CardView plain>
        <IconCardItemView
          title="Cafecito"
          iconName="mug-hot"
          iconStyle="solid"
          onAction={onLink(Settings.CAFECITO_URL)}
        />
      </CardView>
      <TextCardView
        text={`${Settings.APP_COPYRIGHT} ${Settings.DASH_SEPARATOR} Hecho con ♥ desde algún lugar de la Argentina.`}
      />
    </FixedScrollView>
  );
};

export default compose(withContainer)(AboutScreen);
