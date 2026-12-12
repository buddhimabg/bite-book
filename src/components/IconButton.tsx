import React from 'react';
import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { touchTarget } from '../theme/tokens';
import { Icon, IconName } from './Icon';

interface IconButtonProps {
  icon: IconName;
  onPress: () => void;
  accessibilityLabel: string;
  color: string;
  backgroundColor?: string;
  size?: number;
  iconSize?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Square/round icon button that is never smaller than the 48dp touch target. */
export const IconButton = ({
  icon,
  onPress,
  accessibilityLabel,
  color,
  backgroundColor = 'transparent',
  size = touchTarget,
  iconSize = 22,
  radius = 14,
  style,
  testID,
}: IconButtonProps) => (
  <Pressable
    testID={testID}
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel}
    hitSlop={Math.max(0, (touchTarget - size) / 2)}
    onPress={onPress}
    style={({ pressed }) => [
      styles.base,
      {
        width: size,
        height: size,
        borderRadius: radius,
        backgroundColor,
      },
      pressed && styles.pressed,
      style,
    ]}
  >
    <Icon name={icon} size={iconSize} color={color} />
  </Pressable>
);

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
});
