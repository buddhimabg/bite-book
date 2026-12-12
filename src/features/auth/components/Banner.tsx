import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../../components/Icon';
import { makeStyles, useAppTheme } from '../../../theme/useTheme';

interface BannerProps {
  tone: 'success' | 'error';
  message: string;
}

/** Inline message for server results (wrong password, account created, ...). */
export const Banner = ({ tone, message }: BannerProps) => {
  const { colors } = useAppTheme();
  const styles = useStyles();
  const isError = tone === 'error';
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.banner,
        { backgroundColor: isError ? colors.dangerSoft : colors.primarySoft },
      ]}
    >
      <Icon
        name={isError ? 'alert-circle' : 'check'}
        size={20}
        color={isError ? colors.danger : colors.primary}
      />
      <Text
        style={[styles.text, { color: isError ? colors.danger : colors.text }]}
      >
        {message}
      </Text>
    </View>
  );
};

const useStyles = makeStyles(({ radius, spacing, fonts, fontSize }) =>
  StyleSheet.create({
    banner: {
      flexDirection: 'row',
      gap: spacing.sm,
      padding: spacing.md,
      borderRadius: radius.md,
      alignItems: 'flex-start',
    },
    text: {
      flex: 1,
      fontFamily: fonts.sans,
      fontSize: fontSize.sm,
      lineHeight: 20,
    },
  }),
);
