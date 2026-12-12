interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

/** The React Native tsconfig has no DOM types, so declare the one browser API used. */
declare const window: { confirm(message: string): boolean };

/** Web version: react-native-web's Alert does nothing, so use the browser dialog. */
export const confirmAction = ({
  title,
  message,
  onConfirm,
}: ConfirmOptions) => {
  if (window.confirm(`${title}\n\n${message}`)) {
    onConfirm();
  }
};
