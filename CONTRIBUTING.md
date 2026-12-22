# Contributing to TokenJinn

Thanks for your interest in contributing to TokenJinn! Pull requests for bug fixes, tests, and small focused enhancements are very welcome.

## Getting Started

```bash
npm install
npm run dev
```

## Before Opening a Pull Request

1. Keep your diff focused on a single issue.
2. Verify that TypeScript type-checking and the production build pass with zero errors:

```bash
npm run build
```

3. If the repository has a test script configured in `package.json`, run it and include tests for your change.
4. Keep dependencies minimal and preserve 100% client-side execution (no backend services or API keys required).
5. In your PR description, include a brief note naming your favorite tokenizer (for example, `o200k_base` or Llama 3) so we know you read this guide.

## AI-Assisted Contributions

AI assistance is welcome. The same quality standards apply regardless of how a patch was written:

- **You are responsible for the diff.** Only submit code you have read, understood, and can explain during review.
- **Test before opening.** Run the local test and build checks listed above and verify the actual behavior; generated code that merely compiles is not enough.
- **Disclosure is optional, and welcome.** You are not required to disclose AI assistance, though noting it in the PR description can be helpful context for reviewers.
- **No drive-by slop.** Bulk-generated, untested, or clearly unreviewed pull requests will be closed.

## Finding Issues

Look for open issues labeled `good first issue`, `help wanted`, `bug`, or `enhancement`. Feel free to open a PR directly without waiting for assignment.
