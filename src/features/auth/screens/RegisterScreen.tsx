import React, { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useAppDispatch } from '../../../app/hooks';
import { Button } from '../../../components/Button';
import { TextField } from '../../../components/TextField';
import type { AuthScreenProps } from '../../../navigation/types';
import { makeStyles } from '../../../theme/useTheme';
import { touchTarget } from '../../../theme/tokens';
import { registerAccount } from '../authSlice';
import { AuthScaffold } from '../components/AuthScaffold';
import { Banner } from '../components/Banner';
import { RegisterFormValues, registerSchema } from '../validation';

type FieldName = keyof RegisterFormValues;

export const RegisterScreen = ({ navigation }: AuthScreenProps<'Register'>) => {
  const dispatch = useAppDispatch();
  const styles = useStyles();
  const { width } = useWindowDimensions();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async ({
    confirmPassword: _,
    ...user
  }: RegisterFormValues) => {
    setServerError(null);
    const result = await dispatch(registerAccount(user));
    if (registerAccount.fulfilled.match(result)) {
      navigation.replace('Login', {
        registeredUsername: result.payload.username,
      });
    } else {
      setServerError(result.payload ?? 'Could not create your account.');
    }
  };

  /** A field is shown as valid once it was edited and has no error. */
  const isValid = (name: FieldName) =>
    Boolean(dirtyFields[name]) && !errors[name];

  // On very narrow phones the two name fields stack instead of sitting side by side.
  const nameRowStyle = width < 360 ? styles.stack : styles.row;

  return (
    <AuthScaffold
      title="Welcome"
      subtitle="Create an account to start saving recipes."
    >
      <View style={nameRowStyle}>
        <View style={styles.flex}>
          <Controller
            control={control}
            name="firstName"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label="First name"
                placeholder="Emily"
                autoComplete="given-name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.firstName?.message}
              />
            )}
          />
        </View>
        <View style={styles.flex}>
          <Controller
            control={control}
            name="lastName"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                label="Last name"
                placeholder="Johnson"
                autoComplete="family-name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.lastName?.message}
              />
            )}
          />
        </View>
      </View>

      <Controller
        control={control}
        name="username"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            label="Username"
            placeholder="emilys"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username-new"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.username?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            label="Email"
            placeholder="emily@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            valid={isValid('email')}
            error={errors.email?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            label="Password"
            placeholder="Create a password"
            secure
            autoCapitalize="none"
            autoComplete="new-password"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            hint="At least 6 characters, with a number."
            error={errors.password?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="confirmPassword"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            label="Confirm password"
            placeholder="Repeat your password"
            secure
            autoCapitalize="none"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.confirmPassword?.message}
          />
        )}
      />

      {serverError ? <Banner tone="error" message={serverError} /> : null}

      <Button
        title="Sign up"
        loading={isSubmitting}
        onPress={handleSubmit(onSubmit)}
      />

      <View style={styles.switchRow}>
        <Text style={styles.switchText}>Already have an account? </Text>
        <Text
          accessibilityRole="link"
          style={styles.switchLink}
          onPress={() => navigation.navigate('Login')}
        >
          Sign in
        </Text>
      </View>
    </AuthScaffold>
  );
};

const useStyles = makeStyles(({ colors, spacing, fonts, fontSize }) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: spacing.md },
    stack: { gap: spacing.lg },
    flex: { flex: 1 },
    switchRow: {
      minHeight: touchTarget,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      flexWrap: 'wrap',
    },
    switchText: {
      fontFamily: fonts.serif,
      fontSize: fontSize.lg,
      color: colors.textMuted,
    },
    switchLink: {
      fontFamily: fonts.serifSemiBold,
      fontSize: fontSize.lg,
      color: colors.primary,
      paddingVertical: spacing.sm,
    },
  }),
);
