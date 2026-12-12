import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Icon } from '../../../components/Icon';
import { makeStyles, useAppTheme } from '../../../theme/useTheme';
import { touchTarget } from '../../../theme/tokens';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
}

export const SearchBar = ({ value, onChangeText }: SearchBarProps) => {
  const { colors } = useAppTheme();
  const styles = useStyles();

  return (
    <View style={styles.bar}>
      <Icon name="search" size={24} color={colors.primary} />
      <TextInput
        testID="search-input"
        value={value}
        onChangeText={onChangeText}
        placeholder="Search recipes..."
        placeholderTextColor={colors.textSubtle}
        accessibilityLabel="Search recipes"
        returnKeyType="search"
        autoCorrect={false}
        selectionColor={colors.primary}
        style={styles.input}
      />
      {value.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChangeText('')}
          style={styles.clear}
        >
          <Icon name="x" size={22} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
};

const useStyles = makeStyles(({ colors, radius, spacing, fonts, fontSize }) =>
  StyleSheet.create({
    bar: {
      minHeight: 56,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingLeft: spacing.lg,
      paddingRight: spacing.xs,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      shadowColor: colors.shadow,
      shadowOpacity: 0.1,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 6 },
      elevation: 6,
    },
    input: {
      flex: 1,
      paddingVertical: spacing.sm,
      fontFamily: fonts.serif,
      fontSize: fontSize.lg,
      color: colors.text,
    },
    clear: {
      width: touchTarget,
      height: touchTarget,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
);
