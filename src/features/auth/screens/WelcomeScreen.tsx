import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../../../components/Button';
import { CurvedHeader } from '../../../components/CurvedHeader';
import { Logo } from '../../../components/Logo';
import type { AuthScreenProps } from '../../../navigation/types';
import { makeStyles, useAppTheme } from '../../../theme/useTheme';
import { maxContentWidth } from '../../../theme/tokens';

const CURVE_DEPTH = 52;

export const WelcomeScreen = ({ navigation }: AuthScreenProps<'Welcome'>) => {
  const { colors, spacing } = useAppTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  // Scale the header with the screen so it fits small phones and tablets alike.
  const headerHeight = Math.max(340, Math.min(height * 0.5, 520));
  const logoSize = Math.min(width * 0.145, 68);

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[
        styles.scroll,
        { paddingBottom: insets.bottom + 24 },
      ]}
      bounces={false}
    >
      <CurvedHeader height={headerHeight} curveDepth={CURVE_DEPTH}>
        <View
          style={[styles.hero, { paddingTop: insets.top + spacing.lg }]}
        >
          <Logo size={logoSize} color={colors.onPrimary} />
          <Text style={styles.tagline}>
            YOUR FAVOURITE RECIPES IN ONE PLACE
          </Text>
        </View>
      </CurvedHeader>

      <View style={styles.body}>
        <Text style={styles.title} accessibilityRole="header">
          Get started
        </Text>
        <Text style={styles.message}>
          Discover recipes from around the world and save the ones you love.
        </Text>
        <Button title="Sign in" onPress={() => navigation.navigate('Login')} />
        <Button
          title="Create an account"
          variant="outline"
          onPress={() => navigation.navigate('Register')}
        />
      </View>
    </ScrollView>
  );
};

const useStyles = makeStyles(({ colors, spacing, fonts, fontSize }) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.surface },
    scroll: { flexGrow: 1 },
    hero: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.xl,
    },
    tagline: {
      marginTop: spacing.md,
      fontFamily: fonts.sansMedium,
      fontSize: fontSize.sm,
      letterSpacing: 2.5,
      color: colors.onPrimary,
      textAlign: 'center',
    },
    body: {
      flex: 1,
      justifyContent: 'center',
      paddingVertical: spacing.lg,
      width: '100%',
      maxWidth: maxContentWidth,
      alignSelf: 'center',
      paddingHorizontal: spacing.xl,
      gap: spacing.md,
    },
    title: {
      fontFamily: fonts.display,
      fontSize: fontSize.display,
      color: colors.text,
      textAlign: 'center',
    },
    message: {
      fontFamily: fonts.serif,
      fontSize: fontSize.lg,
      lineHeight: 26,
      color: colors.textMuted,
      textAlign: 'center',
      marginBottom: spacing.md,
    },
  }),
);
