import { useFonts } from 'expo-font';
import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { restoreSession } from '../features/auth/authSlice';
import { RootNavigator } from '../navigation/RootNavigator';
import { hydratePersistedState } from './persistence';
import { store } from './store';

// Each font is registered under its file name, the same name the theme uses.
const appFonts = {
  'Fraunces-Light': require('../assets/fonts/Fraunces-Light.ttf'),
  'Fraunces-SemiBold': require('../assets/fonts/Fraunces-SemiBold.ttf'),
  'Fraunces-ExtraBold': require('../assets/fonts/Fraunces-ExtraBold.ttf'),
  'Inter-Regular': require('../assets/fonts/Inter-Regular.ttf'),
  'Inter-Medium': require('../assets/fonts/Inter-Medium.ttf'),
  'Inter-SemiBold': require('../assets/fonts/Inter-SemiBold.ttf'),
  'RubikDirt-Regular': require('../assets/fonts/RubikDirt-Regular.ttf'),
};

const App = () => {
  const [stateReady, setStateReady] = useState(false);
  // If a font fails to load, carry on with the system font rather than hang.
  const [fontsLoaded, fontError] = useFonts(appFonts);
  const ready = stateReady && (fontsLoaded || fontError != null);

  useEffect(() => {
    // Load favourites/theme from storage and check the saved session in parallel.
    Promise.allSettled([
      store.dispatch(hydratePersistedState()),
      store.dispatch(restoreSession()),
    ]).then(() => setStateReady(true));
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <Provider store={store}>
        <SafeAreaProvider>
          <RootNavigator ready={ready} />
        </SafeAreaProvider>
      </Provider>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({ root: { flex: 1 } });

export default App;
