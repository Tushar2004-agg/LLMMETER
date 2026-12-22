# LLMMETER — LLM Cost Optimization Platform

LLMMETER is a web-based LLM cost optimization platform that helps teams understand their AI workloads, estimate monthly LLM expenses, and identify potential cost-saving opportunities.

Users can configure their existing LLM usage, explore optimization strategies, compare eligible models, and generate shareable optimization reports.

## Features

### 1. Workload Analyzer
- Configure an LLM provider and model.
- Enter monthly request volume.
- Specify average input and output tokens.
- Select workload task type.
- Define quality requirements.
- Configure prompt caching and batch eligibility percentages.
- Persist workload inputs in browser storage.

### 2. AI-Powered Workload Intake
- Convert plain-English workload descriptions into structured workload data.
- Validate extracted values using Zod schemas.
- Allow users to review and edit extracted information.
- Fall back to manual workload entry when AI parsing is unavailable.

AI-powered parsing requires a valid OpenAI API key. Manual workload entry and the local cost calculation engine do not require OpenAI API credits.

### 3. Cost Optimization Engine
Estimate current monthly LLM costs and calculate potential savings through:
- Prompt caching.
- Batch processing.
- Eligible same-provider model downgrades.
- An assumed committed-capacity discount.

The engine avoids applying caching and batch discounts twice to the same input tokens. Model recommendations respect the selected quality requirement.

### 4. Optimization Reports
- Current and optimized monthly costs.
- Monthly and annual savings estimates.
- Savings contribution chart.
- Model recommendations.
- Optimization breakdown and calculation assumptions.

### 5. Lead Capture
- Collect consultation requests.
- Store lead information in Supabase.
- Send confirmation emails through Resend.
- Apply API rate limiting.

Email delivery requires valid Resend credentials and account configuration.

### 6. Save and Share Reports
- Save optimization reports to Supabase.
- Generate unique public report URLs.
- Display workload and savings information publicly.
- Keep personal contact information private.
- Generate Open Graph images for social sharing.

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | Next.js 16, React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Charts | Recharts |
| Validation | Zod |
| AI Integration | OpenAI API |
| Database | Supabase |
| Email | Resend |
| Testing | Vitest |
| Code Quality | ESLint, TypeScript |

## Project Structure

```text
LLMMETER/
├── app/
│   ├── api/
│   │   ├── leads/
│   │   │   └── route.ts
│   │   ├── parse-workload/
│   │   │   └── route.ts
│   │   └── reports/
│   │       ├── route.ts
│   │       └── [id]/
│   │           └── route.ts
│   ├── results/
│   │   └── [id]/
│   │       ├── page.tsx
│   │       └── opengraph-image.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/
│   ├── lead-capture.tsx
│   ├── optimization-results.tsx
│   ├── savings-chart.tsx
│   ├── theme-provider.tsx
│   └── workload-form.tsx
├── lib/
│   ├── pricing/
│   │   ├── calculate-cost.ts
│   │   └── catalog.ts
│   ├── supabase/
│   │   ├── admin.ts
│   │   ├── client.ts
│   │   ├── schema.sql
│   │   └── server.ts
│   ├── validations/
│   │   ├── parsed-workload.ts
│   │   └── workload.ts
│   ├── ai-budget.ts
│   ├── llm-guards.ts
│   ├── middleware.ts
│   ├── client.ts
│   ├── server.ts
│   └── utils.ts
├── services/
│   ├── ai/
│   │   └── parse-workload.ts
│   ├── email/
│   │   └── send-lead-email.ts
│   └── resend.go
├── tests/
│   ├── ai/
│   │   ├── ai-budget.test.ts
│   │   └── parsed-workload.test.ts
│   └── pricing/
│       └── calculate-cost.test.ts
├── public/
├── README.md
└── package.json
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Supabase project for database-backed functionality
- OpenAI API key for AI workload parsing
- Resend API key for email functionality

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd LLMMETER
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=

OPENAI_API_KEY=
RESEND_API_KEY=

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Add the appropriate values from your service dashboards.

Never commit `.env.local` or expose server-side secrets in client-side code.

### 4. Configure Supabase

Open the Supabase SQL Editor and execute the SQL setup script located at:

```text
lib/supabase/schema.sql
```

This configures the database tables and supporting functions required by the application.

Database-backed functionality requires a properly configured Supabase project.

### 5. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript checks |
| `npm run test` | Run automated tests |
| `npm run test:watch` | Run tests in watch mode |

## Testing

Run the automated test suite:

```bash
npm run test
```

Run all code-quality checks:

```bash
npm run typecheck
npm run lint
npm run test
```

The automated tests cover:
- LLM budget calculations.
- Parsed workload validation.
- Cost calculations.
- Prompt caching.
- Batch processing.
- Model downgrade eligibility.
- Savings calculations.
- Prevention of overlapping discounts.

## Security Considerations

- API keys are stored in environment variables.
- Supabase service-role access is restricted to server-side code.
- Workload and API inputs are validated using Zod.
- Lead and AI endpoints use rate limiting.
- Public reports exclude personal contact information.
- AI usage controls use database-backed budget tracking.
- IP addresses used for rate limiting are hashed before storage.

## Important Assumptions and Limitations

- Cost estimates depend on the locally maintained model pricing catalog.
- Pricing information should be verified against official provider documentation before making purchasing decisions.
- Model quality tiers are estimates and do not guarantee equivalent output quality.
- The committed-capacity discount is an assumed commercial discount, not a confirmed provider offer.
- Batch and caching savings depend on workload eligibility and provider support.
- AI parsing requires a valid OpenAI API key and available API credits.
- Email delivery requires valid Resend credentials.
- Database-backed features depend on Supabase availability.

LLMMETER provides estimated cost comparisons and optimization suggestions. Actual costs may vary depending on provider pricing, usage patterns, and account-specific terms.

## Project Status

The core application functionality has been implemented, including workload analysis, local cost optimization, AI workload intake, lead capture, and shareable report generation.

The project has automated tests for its pricing engine, AI budget controls, and workload validation.

Production deployment, final pricing verification, and release preparation should be completed before treating the application as production-ready.

## License

This project was developed as a take-home assignment.