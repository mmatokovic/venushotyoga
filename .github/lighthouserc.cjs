const desktop = process.env.LHCI_FORM_FACTOR === 'desktop';

module.exports = {
  ci: {
    collect: {
      startServerCommand: 'python3 .github/scripts/serve.py 4180',
      startServerReadyPattern: 'Serving HTTP',
      url: ['http://127.0.0.1:4180/', 'http://127.0.0.1:4180/en/'],
      numberOfRuns: 3,
      settings: desktop ? { preset: 'desktop' } : {},
    },
    assert: {
      assertions: {
        'document-title': 'error',
        'meta-description': 'error',
        'canonical': 'error',
        'hreflang': 'error',
        'image-alt': 'error',
        'categories:performance': ['error', { minScore: 0.85, aggregationMethod: 'median' }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['error', { minScore: 0.95 }],
        'categories:seo': ['error', { minScore: 0.95 }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: `lighthouse-reports/${desktop ? 'desktop' : 'mobile'}`,
    },
  },
};
