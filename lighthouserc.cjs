module.exports = {
  ci: {
    collect: {
      staticDistDir: "./out",
      numberOfRuns: 2,
      url: [
        "http://localhost/",
        "http://localhost/shop/",
        "http://localhost/shop/akbari/",
        "http://localhost/en",
        "http://localhost/ar",
        "http://localhost/ru",
        "http://localhost/zh",
        "http://localhost/about",
        "http://localhost/en/about",
        "http://localhost/contact",
        "http://localhost/en/contact",
        "http://localhost/news",
        "http://localhost/en/shop",
        "http://localhost/en/shop/akbari"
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
