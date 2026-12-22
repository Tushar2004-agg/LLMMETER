\# Project Retrospective — Meterline



\## What Went Well



\- Built a complete LLM cost optimization application using Next.js and TypeScript.

\- Implemented a deterministic cost calculation engine for estimating potential savings.

\- Added workload validation, model recommendations, caching, batch processing, and committed-capacity discounts.

\- Integrated Supabase for storing reports and leads.

\- Added lead capture and email confirmation.

\- Created automated tests for pricing calculations, AI budget controls, and workload parsing.

\- Deployed the application on Vercel.

\- Improved accessibility and SEO through Lighthouse testing.



\## Challenges Faced



\- Faced a deployment issue related to the `tiktoken` WebAssembly dependency. Replacing it with `js-tiktoken` resolved the build issue.

\- Encountered Supabase connectivity issues during development.

\- Fixed accessibility issues involving form labels and text contrast.

\- Worked through deployment configuration, environment variables, and report URL handling.



\## Key Learnings



\- Learned how to structure a full-stack Next.js application.

\- Improved understanding of API routes, validation, database integration, and environment variables.

\- Learned the importance of automated testing and production deployment checks.

\- Understood how caching, batch processing, and model selection can affect LLM costs.

\- Learned that deterministic calculations are useful for making cost estimates predictable and testable.



\## AI Tool Disclosure



ChatGPT was used as a development assistant for understanding requirements, debugging errors, reviewing code, and improving implementation.



The project code, testing, configuration, and deployment were carried out as part of the development process.



\## What I Would Improve Next



\- Validate all model pricing against current official provider pricing pages.

\- Add more real-world workload benchmarks.

\- Test AI-powered workload parsing with a properly configured API key.

\- Improve recommendation comparisons across multiple workload types.

\- Gather feedback from potential customers and use it to improve the product.

