import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { makeStyles } from '../../../theme/useTheme';
import { touchTarget } from '../../../theme/tokens';

interface CategoryChipsProps {
  categories: string[];
  /** null = "All". */
  selected: string | null;
  onSelect: (category: string | null) => void;
}

export const CategoryChips = ({
  categories,
  selected,
  onSelect,
}: CategoryChipsProps) => {
  const styles = useStyles();
  const chips: (string | null)[] = [null, ...categories];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      accessibilityRole="tablist"
    >
      {chips.map(category => {
        const active = category === selected;
        const label = category ?? 'All';
        return (
          <Pressable
            key={label}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${label} recipes`}
            onPress={() => onSelect(category)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.label, active && styles.labelActive]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

const useStyles = makeStyles(({ colors, radius, spacing, fonts, fontSize }) =>
  StyleSheet.create({
    row: { gap: spacing.xs, paddingHorizontal: spacing.lg },
    chip: {
      minHeight: touchTarget,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.pill,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    chipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    label: {
      fontFamily: fonts.sans,
      fontSize: fontSize.md,
      color: colors.text,
    },
    labelActive: { fontFamily: fonts.sansSemiBold, color: colors.onPrimary },
  }),
);
