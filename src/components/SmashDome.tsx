import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import { splitLabel } from '../utils';

type Props = {
  size: number;
  label?: string;
  onPress?: () => void;
};

/**
 * Single physical smash-button look. Size and label may change.
 * Press state, pending windows, and match state never change the dome.
 */
export function SmashDome({ size, label = '🔥', onPress }: Props) {
  const { emoji, text } = splitLabel(label);
  const face = emoji || text || '🔥';
  const fontSize = face.length > 2 ? size * 0.18 : size * 0.38;
  const ring = size;
  const inner = size * 0.8;

  const dome = (
    <View style={[styles.wrap, { width: ring, height: ring }]}>
      <Svg width={ring} height={ring}>
        <Defs>
          <RadialGradient id={`face-${size}`} cx="50%" cy="18%" r="72%">
            <Stop offset="0%" stopColor="#ff9ab8" />
            <Stop offset="34%" stopColor="#ff4f86" />
            <Stop offset="66%" stopColor="#e8186a" />
            <Stop offset="100%" stopColor="#b80c55" />
          </RadialGradient>
        </Defs>
        <Circle cx={ring / 2} cy={ring / 2} r={ring / 2} fill="#1a1340" />
        <Circle cx={ring / 2} cy={ring / 2 + size * 0.04} r={inner / 2} fill="#6e0a3a" />
        <Circle cx={ring / 2} cy={ring / 2 - size * 0.02} r={inner / 2} fill={`url(#face-${size})`} />
        <Ellipse
          cx={ring / 2}
          cy={ring * 0.28}
          rx={inner * 0.34}
          ry={inner * 0.16}
          fill="rgba(255,255,255,0.55)"
        />
      </Svg>
      <View style={styles.labelWrap} pointerEvents="none">
        <Text style={[styles.label, { fontSize }]}>{face}</Text>
      </View>
    </View>
  );

  if (!onPress) {
    return dome;
  }

  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Smash button">
      {dome}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelWrap: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
  },
  label: {
    color: '#fff',
    fontWeight: '800',
    textAlign: 'center',
  },
});
