import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { makeStyles, useAppTheme } from '../theme/useTheme';
import { touchTarget } from '../theme/tokens';
import { Icon } from './Icon';

interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const Checkbox = ({ label, checked, onChange }: CheckboxProps) => {
  const { colors } = useAppTheme();
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      onPress={() => onChange(!checked)}
      style={styles.row}
    >
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked ? (
          <Icon name="check" size={18} color={colors.onPrimary} />
        ) : null}
      </View>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
};

const useStyles = makeStyles(({ colors, spacing, fonts, fontSize }) =>
  StyleSheet.create({
    row: {
      minHeight: touchTarget,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      alignSelf: 'flex-start',
    },
    box: {
      width: 24,
      height: 24,
      borderRadius: 7,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    boxChecked: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    label: {
      fontFamily: fonts.serif,
      fontSize: fontSize.lg,
      color: colors.textMuted,
    },
  }),
);
