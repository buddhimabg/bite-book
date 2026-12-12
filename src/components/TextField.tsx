import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { makeStyles, useAppTheme } from '../theme/useTheme';
import { touchTarget } from '../theme/tokens';
import { Icon, IconName } from './Icon';

export type TextInputHandle = React.ComponentRef<typeof TextInput>;

interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  icon?: IconName;
  error?: string;
  hint?: string;
  /** Shows a check mark once the value has passed validation. */
  valid?: boolean;
  secure?: boolean;
  ref?: React.Ref<TextInputHandle>;
}

export const TextField = ({
  label,
  icon,
  error,
  hint,
  valid = false,
  secure = false,
  onFocus,
  onBlur,
  ref,
  ...inputProps
}: TextFieldProps) => {
  const { colors } = useAppTheme();
  const styles = useStyles();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);

  const hasError = Boolean(error);
  const accent = hasError
    ? colors.danger
    : focused || valid
    ? colors.primary
    : colors.textMuted;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.field,
          (focused || valid) && styles.fieldActive,
          hasError && styles.fieldError,
        ]}
      >
        {icon ? <Icon name={icon} size={22} color={accent} /> : null}
        <TextInput
          ref={ref}
          {...inputProps}
          accessibilityLabel={label}
          secureTextEntry={secure && hidden}
          placeholderTextColor={colors.textSubtle}
          selectionColor={colors.primary}
          style={styles.input}
          onFocus={event => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={event => {
            setFocused(false);
            onBlur?.(event);
          }}
        />
        {secure ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden(h => !h)}
            style={styles.trailing}
          >
            <Icon
              name={hidden ? 'eye' : 'eye-off'}
              size={22}
              color={colors.textMuted}
            />
          </Pressable>
        ) : valid && !hasError ? (
          <View style={styles.trailing}>
            <Icon name="check" size={22} color={colors.primary} />
          </View>
        ) : null}
      </View>
      {hasError ? (
        <View style={styles.messageRow} accessibilityLiveRegion="polite">
          <Icon name="alert-circle" size={16} color={colors.danger} />
          <Text style={styles.error}>{error}</Text>
        </View>
      ) : hint ? (
        <Text style={styles.hint}>{hint}</Text>
      ) : null}
    </View>
  );
};

const useStyles = makeStyles(({ colors, radius, spacing, fonts, fontSize }) =>
  StyleSheet.create({
    wrapper: { gap: spacing.xs },
    label: {
      fontFamily: fonts.sansSemiBold,
      fontSize: fontSize.sm,
      color: colors.text,
    },
    field: {
      minHeight: Math.max(touchTarget, 54),
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      borderRadius: radius.md,
      borderWidth: 1.5,
      borderColor: 'transparent',
      backgroundColor: colors.input,
    },
    fieldActive: { borderColor: colors.primary },
    fieldError: {
      borderColor: colors.danger,
      backgroundColor: colors.dangerSoft,
    },
    input: {
      flex: 1,
      paddingVertical: spacing.sm,
      fontFamily: fonts.serif,
      fontSize: fontSize.lg,
      color: colors.text,
    },
    trailing: {
      width: touchTarget,
      height: touchTarget,
      marginRight: -spacing.sm,
      alignItems: 'center',
      justifyContent: 'center',
    },
    messageRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    error: {
      flex: 1,
      fontFamily: fonts.sans,
      fontSize: fontSize.sm,
      color: colors.danger,
    },
    hint: {
      fontFamily: fonts.sans,
      fontSize: fontSize.sm,
      color: colors.textMuted,
    },
  }),
);
