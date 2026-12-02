(() => {
  'use strict';

  const mode = 'view';
  const distribution = 'distribution';
  if (new URLSearchParams(location.search).get(mode) !== distribution) return;

  const catalog = new URL('./', document.currentScript.src);
  catalog.searchParams.set(mode, distribution);
  const standardPages = [
    /^(?:index\.html)?$/,
    /^set(?:0[1-9]|1[0-9]|20)\.html$/,
    /^intensive\/(?:index\.html|set0[12]\.html)?$/,
    /^review\/(?:index\.html|review0[12]\.html)?$/,
    /^checkpoint\/test0[1-3]\.html$/,
  ];

  function distributionUrl(value) {
    const destination = new URL(value, document.baseURI);
    const page = destination.pathname.slice(catalog.pathname.length);
    if (destination.origin !== catalog.origin ||
        !destination.pathname.startsWith(catalog.pathname) ||
        !standardPages.some(pattern => pattern.test(page))) return null;

    if (destination.pathname.endsWith('/index.html')) {
      destination.pathname = destination.pathname.slice(0, -'index.html'.length);
    }
    destination.searchParams.set(mode, distribution);
    return destination.href;
  }

  function updateLink(link) {
    const href = link.getAttribute('href');
    if (href.startsWith('#')) return;
    const destination = link.hasAttribute('data-distribution-catalog')
      ? catalog.href
      : distributionUrl(href);
    if (!destination) {
      (link.closest('[data-platform-nav]') || link).remove();
      return;
    }

    link.href = destination;
    if (link.hasAttribute('data-distribution-catalog')) {
      link.textContent = '← Standard専用目次へ';
    }
  }

  const checkpoints = document.getElementById('distribution-checkpoints');
  if (checkpoints) checkpoints.replaceWith(checkpoints.content);

  const returnNav = document.getElementById('distribution-return');
  if (returnNav) returnNav.replaceWith(returnNav.content);

  document.querySelectorAll('a[href]').forEach(updateLink);
  document.querySelectorAll('button[data-url]').forEach(button => {
    const destination = distributionUrl(button.dataset.url);
    if (destination) button.dataset.url = destination;
    else button.remove();
  });

  // Review tests render a new catalog link after scoring.
  const result = document.querySelector('[data-distribution-result]');
  if (result) {
    new MutationObserver(() => {
      result.querySelectorAll('a[href]').forEach(updateLink);
    }).observe(result, { childList: true, subtree: true });
  }
})();
