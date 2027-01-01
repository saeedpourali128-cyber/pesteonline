module.exports = {
  ci: {
    collect: {
      startServerCommand: "npm run preview -- --host 127.0.0.1 --port 4173 --strictPort",
      startServerReadyPattern: "127.0.0.1:4173",
      startServerReadyTimeout: 30000,
      numberOfRuns: 2,
      url: [
        "http://127.0.0.1:4173/",
        "http://127.0.0.1:4173/shop/",
        "http://127.0.0.1:4173/shop/akbari/",
        "http://127.0.0.1:4173/en/",
        "http://127.0.0.1:4173/ar/",
        "http://127.0.0.1:4173/ru/",
        "http://127.0.0.1:4173/zh/",
        "http://127.0.0.1:4173/about/",
        "http://127.0.0.1:4173/en/about/",
        "http://127.0.0.1:4173/contact/",
        "http://127.0.0.1:4173/en/contact/",
        "http://127.0.0.1:4173/news/",
        "http://127.0.0.1:4173/en/shop/",
        "http://127.0.0.1:4173/en/shop/akbari/"
      ],
      settings: {
        formFactor: "mobile",
        throttlingMethod: "simulate",
        onlyCategories: ["performance", "accessibility", "best-practices", "seo"]
      }
    },
    assert: {
      assertions: {
        "categories:performance": ["warn", { minScore: 0.6 }],
        "categories:accessibility": ["warn", { minScore: 0.75 }],
        "categories:best-practices": ["warn", { minScore: 0.8 }],
        "categories:seo": ["warn", { minScore: 0.9 }]
      }
    },
    upload: {
      target: "filesystem",
      outputDir: "./reports/lighthouse"
    }
  }
};
