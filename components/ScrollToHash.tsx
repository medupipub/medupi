'use client';

import { useEffect } from 'react';

// When the archive is opened with a note in the address (e.g. /tsupa#some-note),
// keep that note in view while the PDF viewers above it finish loading.
// (They change height as they load, which would otherwise push the note off screen.)
// Stops as soon as the reader scrolls themselves, or after 10 seconds.
export default function ScrollToHash() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;

    let readerHasScrolled = false;
    const stopFollowing = () => {
      readerHasScrolled = true;
    };
    window.addEventListener('wheel', stopFollowing, { passive: true });
    window.addEventListener('touchmove', stopFollowing, { passive: true });
    window.addEventListener('keydown', stopFollowing);

    const scrollToTarget = () => {
      if (!readerHasScrolled) target.scrollIntoView({ block: 'start' });
    };
    scrollToTarget();

    // Re-scroll whenever the page's height changes
    const observer = new ResizeObserver(scrollToTarget);
    observer.observe(document.body);
    const timer = window.setTimeout(() => observer.disconnect(), 10000);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener('wheel', stopFollowing);
      window.removeEventListener('touchmove', stopFollowing);
      window.removeEventListener('keydown', stopFollowing);
    };
  }, []);

  return null;
}