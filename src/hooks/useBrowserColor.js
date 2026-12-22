import { useLayoutEffect } from 'react';

/**
 * Colours what surrounds the page on a phone: the status bar and the area that
 * shows when the page is pulled past its end.
 */
export default function useBrowserColor(color) {
  useLayoutEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
    document.documentElement.style.backgroundColor = color;
    document.body.style.backgroundColor = color;
  }, [color]);
}
