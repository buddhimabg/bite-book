import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { makeStyles, useAppTheme } from '../theme/useTheme';
import { Button } from './Button';
import { Icon, IconName } from './Icon';

interface StateViewProps {
  icon: IconName;
  title: string;
  message: string;
  tone?: 'neutral' | 'danger';
  actionLabel?: string;
  actionIcon?: IconName;
  actionVariant?: 'primary' | 'outline';
  onAction?: () => void;
  testID?: string;
}

/** Shared layout for empty and error states. */
export const StateView = ({
  icon,
  title,
  message,
  tone = 'neutral',
  actionLabel,
  actionIcon,
  actionVariant = 'primary',
  onAction,
  testID,
}: StateViewProps) => {
  const { colors } = useAppTheme();
  const styles = useStyles();
  const danger = tone === 'danger';

  return (
    <View style={styles.container} testID={testID}>
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: danger ? colors.dangerSoft : colors.primarySoft },
        ]}
      >
        <Icon
          name={icon}
          size={44}
          color={danger ? colors.danger : colors.primary}
        />
      </View>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <Button
          title={actionLabel}
          icon={actionIcon}
          variant={actionVariant}
          onPress={onAction}
          style={styles.action}
        />
      ) : null}
    </View>
  );
};

const useStyles = makeStyles(({ colors, spacing, fonts, fontSize }) =>
  StyleSheet.create({
    container: {
      alignItems: 'center',
      paddingHorizontal: spacing.xxl,
      paddingVertical: spacing.xxxl,
    },
    iconCircle: {
      width: 96,
      height: 96,
      borderRadius: 48,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.xl,
    },
    title: {
      fontFamily: fonts.display,
      fontSize: fontSize.xxl,
      color: colors.text,
      textAlign: 'center',
    },
    message: {
      marginTop: spacing.xs,
      fontFamily: fonts.serif,
      fontSize: fontSize.lg,
      lineHeight: 26,
      color: colors.textMuted,
      textAlign: 'center',
    },
    action: { marginTop: spacing.xl, minWidth: 180 },
  }),
);
