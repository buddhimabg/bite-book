import { registerRootComponent } from 'expo';
import App from './src/app/App';
import { showPhoneFrameIfDesktop } from './src/web/phoneFrame';

// In a desktop browser the outer page only draws a phone frame and the app runs
// inside it (see src/web/phoneFrame.web.js). Everywhere else, start the app.
if (!showPhoneFrameIfDesktop()) {
  registerRootComponent(App);
}
