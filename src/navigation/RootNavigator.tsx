import React, { useMemo } from 'react';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  Theme as NavigationTheme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAppSelector } from '../app/hooks';
import { Logo } from '../components/Logo';
import { RecipeDetailsScreen } from '../features/recipes/screens/RecipeDetailsScreen';
import { useAppTheme } from '../theme/useTheme';
import { AuthNavigator } from './AuthNavigator';
import { MainTabs } from './MainTabs';
import type { AppStackParamList } from './types';

const AppStack = createNativeStackNavigator<AppStackParamList>();

const SignedInNavigator = () => (
  <AppStack.Navigator screenOptions={{ headerShown: false }}>
    <AppStack.Screen name="Tabs" component={MainTabs} />
    <AppStack.Screen
      name="RecipeDetails"
      component={RecipeDetailsScreen}
      options={{ animation: 'slide_from_right' }}
    />
  </AppStack.Navigator>
);

const Splash = () => {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.splash, { backgroundColor: colors.primary }]}>
      <Logo size={46} color={colors.onPrimary} />
      <ActivityIndicator color={colors.onPrimary} style={styles.spinner} />
    </View>
  );
};

/**
 * Switches between the auth flow and the signed-in app. Because the two are
 * separate trees, signing out also drops the signed-in navigation history.
 */
export const RootNavigator = ({ ready }: { ready: boolean }) => {
  const theme = useAppTheme();
  const authStatus = useAppSelector(state => state.auth.status);

  const navigationTheme = useMemo<NavigationTheme>(() => {
    const base = theme.mode === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: theme.colors.primary,
        background: theme.colors.background,
        card: theme.colors.surface,
        text: theme.colors.text,
        border: theme.colors.border,
      },
    };
  }, [theme]);

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar style="light" />
      {!ready || authStatus === 'restoring' ? (
        <Splash />
      ) : authStatus === 'authenticated' ? (
        <SignedInNavigator />
      ) : (
        <AuthNavigator />
      )}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  spinner: { marginTop: 24 },
});
