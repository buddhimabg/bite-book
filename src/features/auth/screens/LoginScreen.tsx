import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useAppDispatch } from '../../../app/hooks';
import { Button } from '../../../components/Button';
import { Checkbox } from '../../../components/Checkbox';
import { Logo } from '../../../components/Logo';
import { TextField, TextInputHandle } from '../../../components/TextField';
import type { AuthScreenProps } from '../../../navigation/types';
import { makeStyles, useAppTheme } from '../../../theme/useTheme';
import { touchTarget } from '../../../theme/tokens';
import { signIn } from '../authSlice';
import { AuthScaffold } from '../components/AuthScaffold';
import { Banner } from '../components/Banner';
import { LoginFormValues, loginSchema } from '../validation';

export const LoginScreen = ({
  navigation,
  route,
}: AuthScreenProps<'Login'>) => {
  const dispatch = useAppDispatch();
  const { colors } = useAppTheme();
  const styles = useStyles();
  const passwordRef = useRef<TextInputHandle>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const registeredUsername = route.params?.registeredUsername;

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { username: '', password: '', rememberMe: true },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    const result = await dispatch(signIn(values));
    // On success the root navigator swaps to the signed-in app by itself.
    if (signIn.rejected.match(result)) {
      setServerError(result.payload ?? 'Could not sign in. Please try again.');
    }
  };

  return (
    <AuthScaffold
      title="Welcome back"
      subtitle="Sign in to see your saved recipes."
    >
      {registeredUsername ? (
        <Banner
          tone="success"
          message={`Account created for @${registeredUsername}. DummyJSON only simulates sign-up, so sign in with a demo account such as emilys / emilyspass.`}
        />
      ) : null}

      <Controller
        control={control}
        name="username"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            testID="login-username"
            label="Username"
            icon="user"
            placeholder="emilys"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            returnKeyType="next"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            onSubmitEditing={() => passwordRef.current?.focus()}
            error={errors.username?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            ref={passwordRef}
            testID="login-password"
            label="Password"
            icon="lock"
            placeholder="Your password"
            secure
            autoCapitalize="none"
            autoComplete="password"
            returnKeyType="go"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            onSubmitEditing={() => handleSubmit(onSubmit)()}
            error={errors.password?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="rememberMe"
        render={({ field: { onChange, value } }) => (
          <Checkbox label="Remember me" checked={value} onChange={onChange} />
        )}
      />

      {serverError ? <Banner tone="error" message={serverError} /> : null}

      <Button
        testID="login-submit"
        title="Sign in"
        loading={isSubmitting}
        onPress={handleSubmit(onSubmit)}
      />

      <View style={styles.switchRow}>
        <Text style={styles.switchText}>New to BiteBook? </Text>
        <Text
          accessibilityRole="link"
          style={styles.switchLink}
          onPress={() => navigation.navigate('Register')}
        >
          Create an account
        </Text>
      </View>

      <View style={styles.footer}>
        <Logo size={34} color={colors.primary} />
      </View>
    </AuthScaffold>
  );
};

const useStyles = makeStyles(({ colors, spacing, fonts, fontSize }) =>
  StyleSheet.create({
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
    footer: {
      flexGrow: 1,
      justifyContent: 'flex-end',
      alignItems: 'center',
      paddingTop: spacing.xl,
    },
  }),
);
