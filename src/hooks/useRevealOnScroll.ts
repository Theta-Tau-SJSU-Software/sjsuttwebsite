'use client';

import { useEffect } from 'react';

/**
 * Adds the `visible` class to every element matching `selector` the first time it
 * scrolls into view (pairs with `.fade-in-section` / `.stagger-fade` in globals.css).
 * Each element is observed on its own, so very tall containers still reveal reliably.
 *
 * Pass anything that changes which elements are rendered (e.g. loaded data or a selected
 * tab) in `deps` so newly rendered elements get observed too.
 */
export default function useRevealOnScroll(
  selector = '.fade-in-section, .stagger-fade',
  deps: React.DependencyList = [],
  options: IntersectionObserverInit = { threshold: 0, rootMargin: '0px 0px -40px 0px' },
) {
  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>(selector),
    ).filter((el) => !el.classList.contains('visible'));

    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, options);

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selector, ...deps]);
}
