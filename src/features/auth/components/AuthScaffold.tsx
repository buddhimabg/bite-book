import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CurvedHeader } from '../../../components/CurvedHeader';
import { IconButton } from '../../../components/IconButton';
import { makeStyles, useAppTheme } from '../../../theme/useTheme';
import { maxContentWidth } from '../../../theme/tokens';

interface AuthScaffoldProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

/** Shared layout for Login and Register: curved header, back button and a form area. */
export const AuthScaffold = ({
  title,
  subtitle,
  children,
}: AuthScaffoldProps) => {
  const { colors } = useAppTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 24 },
        ]}
      >
        <CurvedHeader height={240 + insets.top} curveDepth={56}>
          <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
            {navigation.canGoBack() ? (
              <IconButton
                icon="arrow-left"
                accessibilityLabel="Go back"
                color={colors.onPrimary}
                backgroundColor={colors.headerTint}
                size={48}
                onPress={() => navigation.goBack()}
              />
            ) : (
              <View style={styles.backPlaceholder} />
            )}
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
        </CurvedHeader>
        <View style={styles.body}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const useStyles = makeStyles(({ colors, spacing, fonts, fontSize }) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.surface },
    scroll: { flexGrow: 1 },
    header: { paddingHorizontal: spacing.xl },
    backPlaceholder: { height: 48 },
    title: {
      marginTop: spacing.lg,
      fontFamily: fonts.display,
      fontSize: fontSize.hero,
      color: colors.onPrimary,
    },
    subtitle: {
      marginTop: spacing.xxs,
      fontFamily: fonts.serif,
      fontSize: fontSize.lg,
      color: colors.onPrimaryMuted,
    },
    body: {
      width: '100%',
      maxWidth: maxContentWidth,
      alignSelf: 'center',
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.xl,
      gap: spacing.lg,
      flexGrow: 1,
    },
  }),
);
