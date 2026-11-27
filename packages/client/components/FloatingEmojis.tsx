import React from 'react';
import { View, StyleSheet } from 'react-native';

import FloatingEmoji from '@/components/FloatingEmoji';

const DURATION = 750;
const EMPTY = [];

const FloatingEmojis = ({ children }) => {
  const [emojis, setEmojis] = React.useState<any[]>(EMPTY);
  // clear once the latest one finished animating, the same empty array ends the loop
  React.useEffect(() => {
    // a tap landing before this cleanup keeps its emoji
    const timeout = setTimeout(
      () => setEmojis((current) => (current === emojis ? EMPTY : current)),
      DURATION * 1.1,
    );
    return () => clearTimeout(timeout);
  }, [emojis]);
  const onNewEmoji = (x) =>
    setEmojis((existing) => [
      ...existing,
      {
        // if a user has smashed the button 7 times, they deserve a money mouth face
        emoji: (existing.length + 1) % 7 === 0 ? '🤑' : '💸',
        x: x - (Math.random() * 40 - 20),
      },
    ]);
  return (
    <View style={{ zIndex: 1 }}>
      {children({ onNewEmoji })}
      <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}>
        {emojis.map(({ emoji, x }, index) => (
          <FloatingEmoji
            key={x}
            {...{ emoji, index }}
            left={x}
            duration={DURATION}
          />
        ))}
      </View>
    </View>
  );
};

export default FloatingEmojis;
