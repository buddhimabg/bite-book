/**
 * WEB PREVIEW ONLY. On a laptop/desktop browser, show the app inside a
 * phone-sized frame instead of stretching it across the whole window.
 *
 * The frame is an <iframe> that loads this same page again. Inside the iframe
 * the window *is* the phone screen, so useWindowDimensions, safe areas and the
 * grid behave exactly as on a phone. On a real phone (narrow window) there is
 * no frame and the app fills the screen.
 *
 * Returns true when the frame was shown, so the caller skips starting the app
 * in the outer page.
 */
const PHONE_WIDTH = 393;
const PHONE_HEIGHT = 852;
const BEZEL = 12;

export const showPhoneFrameIfDesktop = () => {
  const insideFrame = window.self !== window.top;
  if (insideFrame || window.innerWidth <= 500) {
    return false;
  }

  document.title = 'BiteBook (web preview)';
  const style = document.createElement('style');
  style.textContent = `
    html, body { height: 100%; margin: 0; overflow: hidden; }
    body {
      display: flex; align-items: center; justify-content: center;
      background: radial-gradient(circle at 30% 20%, #f3f6ef, #d9e2d2);
    }
    #root { display: none !important; }
    .phone {
      position: relative; flex-shrink: 0;
      width: ${PHONE_WIDTH}px; height: ${PHONE_HEIGHT}px; padding: ${BEZEL}px;
      border-radius: 56px; background: #111;
      box-shadow: 0 30px 80px rgba(30, 50, 20, 0.35), inset 0 0 0 2px #333;
    }
    .phone iframe {
      display: block; width: 100%; height: 100%; border: 0;
      border-radius: 44px; background: #fff;
    }
    .phone::after {
      content: ''; position: absolute; top: 22px; left: 50%;
      width: 110px; height: 30px; margin-left: -55px;
      border-radius: 20px; background: #111; pointer-events: none;
    }
  `;
  document.head.appendChild(style);

  const phone = document.createElement('div');
  phone.className = 'phone';
  const frame = document.createElement('iframe');
  frame.title = 'BiteBook';
  frame.src = window.location.href;
  phone.appendChild(frame);
  document.body.appendChild(phone);

  // Shrink the whole phone (not the app inside it) to fit shorter screens.
  const fit = () => {
    const outerW = PHONE_WIDTH + BEZEL * 2;
    const outerH = PHONE_HEIGHT + BEZEL * 2;
    const scale = Math.min(
      1,
      (window.innerHeight - 32) / outerH,
      (window.innerWidth - 32) / outerW,
    );
    phone.style.transform = `scale(${scale})`;
  };
  window.addEventListener('resize', fit);
  fit();
  return true;
};
