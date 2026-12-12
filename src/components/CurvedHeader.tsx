import React from 'react';
import {
  StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';
import { useAppTheme } from '../theme/useTheme';

interface CurvedHeaderProps {
  height: number;
  /** How far the middle of the bottom edge dips below the sides. 0 = rounded corners. */
  curveDepth?: number;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Green header from the design. The curved bottom edge is the bottom of a
 * very large circle: for a chord of width w and depth d the radius is
 * (w²/4 + d²) / 2d.
 */
export const CurvedHeader = ({
  height,
  curveDepth = 48,
  children,
  style,
}: CurvedHeaderProps) => {
  const { colors, radius } = useAppTheme();
  const { width } = useWindowDimensions();

  const half = width / 2;
  const r =
    curveDepth > 0
      ? (half * half + curveDepth * curveDepth) / (2 * curveDepth)
      : 0;

  return (
    <View style={[{ height }, style]}>
      <View
        style={[
          StyleSheet.absoluteFill,
          styles.clip,
          curveDepth === 0 && {
            borderBottomLeftRadius: radius.xl,
            borderBottomRightRadius: radius.xl,
          },
        ]}
        pointerEvents="none"
      >
        <View
          style={{
            height: curveDepth > 0 ? height - curveDepth : height,
            backgroundColor: colors.primary,
          }}
        />
        {curveDepth > 0 ? (
          <View
            style={[
              styles.arc,
              {
                width: r * 2,
                height: r * 2,
                borderRadius: r,
                left: half - r,
                top: height - r * 2,
                backgroundColor: colors.primary,
              },
            ]}
          />
        ) : null}
        {/* Decorative lighter circle in the top-right corner. */}
        <View
          style={[
            styles.circle,
            {
              width: width * 0.62,
              height: width * 0.62,
              borderRadius: width * 0.31,
              right: -width * 0.2,
              top: -width * 0.12,
              backgroundColor: colors.primaryHighlight,
            },
          ]}
        />
      </View>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  arc: { position: 'absolute' },
  circle: { position: 'absolute', opacity: 0.85 },
});
