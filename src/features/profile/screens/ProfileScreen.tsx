import React from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import { Button } from '../../../components/Button';
import { CurvedHeader } from '../../../components/CurvedHeader';
import { Icon, IconName } from '../../../components/Icon';
import type { TabScreenProps } from '../../../navigation/types';
import { themeToggled } from '../../../theme/themeSlice';
import { makeStyles, useAppTheme } from '../../../theme/useTheme';
import { maxContentWidth, touchTarget } from '../../../theme/tokens';
import { confirmAction } from '../../../utils/confirm';
import { initials } from '../../../utils/initials';
import { signOut } from '../../auth/authSlice';
import {
  selectFavourites,
  selectMostSavedCategory,
} from '../../favourites/favouritesSlice';
import { MEALDB_WEBSITE } from '../../recipes/api/config';

export const ProfileScreen = ({ navigation }: TabScreenProps<'Profile'>) => {
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const user = useAppSelector(state => state.auth.user);
  const savedCount = useAppSelector(selectFavourites).length;
  const topCategory = useAppSelector(selectMostSavedCategory);

  const avatarSize = Math.min(width * 0.3, 128);
  const headerHeight = insets.top + 190;

  const confirmLogout = () =>
    confirmAction({
      title: 'Log out?',
      message: 'You will need to sign in again to see your profile.',
      confirmLabel: 'Log out',
      onConfirm: () => dispatch(signOut()),
    });

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={{ paddingBottom: theme.spacing.xl }}
    >
      <CurvedHeader height={headerHeight} curveDepth={44}>
        <Text
          style={[styles.title, { paddingTop: insets.top + 40 }]}
          accessibilityRole="header"
        >
          Profile
        </Text>
      </CurvedHeader>

      <View style={[styles.avatarWrap, { marginTop: -avatarSize * 0.55 }]}>
        <View
          style={[
            styles.avatar,
            {
              width: avatarSize,
              height: avatarSize,
              borderRadius: avatarSize / 2,
            },
          ]}
        >
          <Text style={[styles.avatarText, { fontSize: avatarSize * 0.36 }]}>
            {initials(user?.firstName, user?.lastName, user?.username)}
          </Text>
        </View>
        <Text style={styles.name}>
          {user ? `${user.firstName} ${user.lastName}` : 'Guest'}
        </Text>
        {user ? (
          <Text style={styles.handle} numberOfLines={2}>
            @{user.username} · {user.email}
          </Text>
        ) : null}
      </View>

      <View style={styles.content}>
        <View style={styles.stats}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{savedCount}</Text>
            <Text style={styles.statLabel}>Saved recipes</Text>
          </View>
          <View style={styles.statCard}>
            <Text
              style={styles.statValue}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {topCategory ?? '—'}
            </Text>
            <Text style={styles.statLabel}>Most saved category</Text>
          </View>
        </View>

        <View style={styles.menu}>
          <MenuRow icon="moon" label="Dark mode">
            <Switch
              accessibilityLabel="Dark mode"
              value={theme.mode === 'dark'}
              onValueChange={() => {
                dispatch(themeToggled());
              }}
              trackColor={{
                false: theme.colors.border,
                true: theme.colors.primary,
              }}
              thumbColor={theme.colors.surface}
            />
          </MenuRow>
          <View style={styles.divider} />
          <MenuRow
            icon="heart"
            label="My favourites"
            onPress={() => navigation.navigate('Favourites')}
          />
          <View style={styles.divider} />
          <MenuRow
            icon="book-open"
            label="Recipes by TheMealDB"
            onPress={() => Linking.openURL(MEALDB_WEBSITE)}
          />
        </View>

        <Button
          title="Log out"
          icon="log-out"
          variant="danger"
          onPress={confirmLogout}
        />
      </View>
    </ScrollView>
  );
};

interface MenuRowProps {
  icon: IconName;
  label: string;
  onPress?: () => void;
  children?: React.ReactNode;
}

const MenuRow = ({ icon, label, onPress, children }: MenuRowProps) => {
  const { colors } = useAppTheme();
  const styles = useStyles();
  const content = (
    <>
      <View style={styles.menuIcon}>
        <Icon name={icon} size={22} color={colors.primary} />
      </View>
      <Text style={styles.menuLabel}>{label}</Text>
      {children ?? (
        <Icon name="chevron-right" size={22} color={colors.textMuted} />
      )}
    </>
  );
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  ) : (
    <View style={styles.menuRow}>{content}</View>
  );
};

const useStyles = makeStyles(({ colors, radius, spacing, fonts, fontSize }) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    title: {
      paddingHorizontal: spacing.lg,
      fontFamily: fonts.display,
      fontSize: fontSize.hero - 4,
      color: colors.onPrimary,
    },
    avatarWrap: { alignItems: 'center', paddingHorizontal: spacing.lg },
    avatar: {
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: colors.shadow,
      shadowOpacity: 0.15,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      elevation: 6,
    },
    avatarText: { fontFamily: fonts.display, color: colors.primary },
    name: {
      marginTop: spacing.md,
      fontFamily: fonts.display,
      fontSize: fontSize.xxl,
      color: colors.text,
      textAlign: 'center',
    },
    handle: {
      marginTop: spacing.xxs,
      fontFamily: fonts.sans,
      fontSize: fontSize.sm,
      color: colors.textMuted,
      textAlign: 'center',
    },
    content: {
      width: '100%',
      maxWidth: maxContentWidth,
      alignSelf: 'center',
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.xl,
      gap: spacing.lg,
    },
    stats: { flexDirection: 'row', gap: spacing.md },
    statCard: {
      flex: 1,
      padding: spacing.md,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
    },
    statValue: {
      fontFamily: fonts.display,
      fontSize: fontSize.xxl,
      color: colors.primary,
    },
    statLabel: {
      fontFamily: fonts.sans,
      fontSize: fontSize.sm,
      color: colors.textMuted,
    },
    menu: {
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      overflow: 'hidden',
    },
    menuRow: {
      minHeight: touchTarget + 16,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.md,
    },
    pressed: { backgroundColor: colors.input },
    menuIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    menuLabel: {
      flex: 1,
      fontFamily: fonts.serif,
      fontSize: fontSize.lg,
      color: colors.text,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      marginLeft: 72,
      backgroundColor: colors.border,
    },
  }),
);
