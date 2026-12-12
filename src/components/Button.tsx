import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { makeStyles, useAppTheme } from '../theme/useTheme';
import { touchTarget } from '../theme/tokens';
import { Icon, IconName } from './Icon';

type Variant = 'primary' | 'outline' | 'danger';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const Button = ({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  style,
  testID,
}: ButtonProps) => {
  const theme = useAppTheme();
  const styles = useStyles();
  const { colors } = theme;

  const contentColor =
    variant === 'primary'
      ? colors.onPrimary
      : variant === 'danger'
      ? colors.danger
      : colors.primary;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'outline' && styles.outline,
        variant === 'danger' && styles.danger,
        pressed && variant === 'primary' && styles.primaryPressed,
        pressed && variant !== 'primary' && styles.outlinePressed,
        (disabled || loading) && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={contentColor} />
      ) : (
        <View style={styles.content}>
          {icon ? <Icon name={icon} size={22} color={contentColor} /> : null}
          <Text style={[styles.label, { color: contentColor }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
};

const useStyles = makeStyles(({ colors, radius, spacing, fonts, fontSize }) =>
  StyleSheet.create({
    base: {
      minHeight: Math.max(touchTarget, 54),
      borderRadius: radius.lg,
      paddingHorizontal: spacing.xl,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primary: {
      backgroundColor: colors.primary,
      shadowColor: colors.shadow,
      shadowOpacity: 0.22,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 8 },
      elevation: 4,
    },
    primaryPressed: { backgroundColor: colors.primaryPressed },
    outline: {
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderColor: colors.primary,
    },
    danger: {
      backgroundColor: 'transparent',
      borderWidth: 1.5,
      borderColor: colors.danger,
    },
    outlinePressed: { opacity: 0.75 },
    disabled: { opacity: 0.6 },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    label: {
      fontFamily: fonts.serifSemiBold,
      fontSize: fontSize.lg,
    },
  }),
);
