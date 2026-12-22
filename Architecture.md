# LLMMETER — System Architecture

## 1. Overview

LLMMETER is a web-based LLM cost optimization platform designed to analyze AI workloads, estimate monthly LLM expenses, and identify potential cost-saving opportunities.

The application follows a Next.js full-stack architecture. The frontend handles user interaction, while server-side API routes manage AI workload parsing, lead capture, and report persistence.

The cost optimization engine uses deterministic TypeScript calculations rather than an LLM to estimate costs and savings.

AI is used only for optional plain-English workload intake.

## 2. High-Level Architecture

```text
                         USER
                           |
                           v
                    Next.js Frontend
                           |
                 +---------+---------+
                 |                   |
                 v                   v
           Workload Form         AI Intake
                 |                   |
                 |                   v
                 |               Parse API
                 |                   |
                 |                   v
                 |               OpenAI API
                 |                   |
                 |                   v
                 |           Structured Workload
                 |                   |
                 +---------+---------+
                           |
                           v
                    Zod Validation
                           |
                           v
               Cost Optimization Engine
                           |
                 +---------+---------+
                 |                   |
                 v                   v
             Cost Results       Recommendations
                 |
         +-------+-------+
         |               |
         v               v
    Savings Chart    Lead Capture
         |               |
         v               v
    Reports API       Leads API
         |               |
         +-------+-------+
                 |
                 v
              Supabase
                 |
                 v
          Public Report URL
                 |
                 v
          Public Report Page
```

## 3. Technology Architecture

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | Next.js, React | User interface and interactions |
| Language | TypeScript | Type safety |
| Styling | Tailwind CSS | Responsive styling |
| Components | shadcn/ui | Reusable UI components |
| Validation | Zod | Input and output validation |
| AI Service | OpenAI API | Plain-English workload parsing |
| Cost Engine | TypeScript | Deterministic cost calculations |
| Pricing Catalog | Local TypeScript catalog | Model pricing and tier information |
| Database | Supabase PostgreSQL | Leads, reports, pricing records, and budget tracking |
| Email | Resend | Lead confirmation emails |
| Testing | Vitest | Automated tests |
| Code Quality | ESLint, TypeScript | Static analysis and type checking |

## 4. Frontend Architecture

The frontend collects workload information and displays optimization results.

### Main Components

**app/page.tsx**
- Main application landing page.
- Provides access to the workload analyzer.

**components/workload-form.tsx**
- Collects provider and model information.
- Accepts monthly request volume and token estimates.
- Collects task type and quality requirements.
- Accepts caching and batch eligibility percentages.
- Persists workload inputs in browser local storage.
- Validates workload information.

**components/optimization-results.tsx**
- Displays calculated optimization results.
- Shows current and optimized costs.
- Displays monthly and annual savings.
- Shows model recommendations and optimization breakdown.
- Provides lead capture and report-sharing functionality.

**components/savings-chart.tsx**
- Visualizes estimated savings from optimization strategies.

**components/lead-capture.tsx**
- Collects consultation request information.
- Sends lead information to the backend API.

**components/theme-provider.tsx**
- Manages application theme functionality.

## 5. Backend Architecture

Backend functionality is implemented through Next.js API routes.

### Workload Parsing API

`app/api/parse-workload/route.ts`

Responsibilities:
- Receives plain-English workload descriptions.
- Validates incoming requests.
- Applies rate limiting and daily budget checks.
- Calls the AI parsing service.
- Returns structured workload information.
- Handles AI failures and supports manual-entry fallback.

### AI Parsing Service

`services/ai/parse-workload.ts`

Responsibilities:
- Communicates with the OpenAI API.
- Uses structured JSON output.
- Extracts workload details from natural language.
- Validates extracted information.
- Returns structured workload data.
- Does not calculate pricing or optimization results.

### Lead API

`app/api/leads/route.ts`

Responsibilities:
- Validates lead information.
- Applies rate limiting.
- Stores consultation requests in Supabase.
- Attempts to send confirmation emails through Resend.

### Reports API

`app/api/reports/route.ts`

Responsibilities:
- Validates submitted workload and optimization result data.
- Calculates monthly savings on the server.
- Calculates annual savings.
- Stores report information in Supabase.
- Generates a unique public report URL.

### Public Report API

`app/api/reports/[id]/route.ts`

Responsibilities:
- Retrieves reports using their public identifier.
- Returns report information required by the public report interface.
- Excludes private contact information from the public response.

### Public Report Page

`app/results/[id]/page.tsx`

Responsibilities:
- Displays saved optimization reports.
- Shows workload and savings information.
- Supports public report sharing.

`app/results/[id]/opengraph-image.tsx` generates a dynamic Open Graph image for report sharing.

## 6. Cost Optimization Engine

The optimization engine is implemented in:

`lib/pricing/calculate-cost.ts`

Model pricing information is maintained in:

`lib/pricing/catalog.ts`

The engine performs deterministic calculations using the local pricing catalog.

It evaluates four optimization strategies:

### A. Prompt Caching

Estimates savings on eligible repeated input tokens using cached input pricing where available.

### B. Batch Processing

Estimates savings on eligible asynchronous workload usage using the configured batch discount.

### C. Model Optimization

Evaluates lower-tier models from the same provider according to the selected quality requirement.

### D. Committed Capacity

Applies an assumed 20% discount to eligible remaining costs.

This is a Meterline calculation assumption, not a confirmed commercial offer from any provider.

### Calculation Order

The engine applies optimization strategies sequentially:

1. Prompt caching.
2. Batch processing on eligible uncached usage.
3. Eligible model downgrade.
4. Assumed committed-capacity discount.

Caching and batch discounts are not stacked on the same input tokens.

The resulting costs are estimates based on the selected model pricing, workload assumptions, and optimization eligibility.

## 7. Database Architecture

Supabase PostgreSQL provides persistent application storage.

The database schema is maintained in:

`lib/supabase/schema.sql`

### Main Tables

**model_pricing**
- Stores provider and model pricing information.
- Includes model tier and pricing source information.
- The active cost calculation engine uses the local TypeScript pricing catalog.

**reports**
- Stores workload information.
- Stores optimization results.
- Stores current and optimized monthly costs.
- Stores monthly and annual savings.
- Provides a unique public identifier.

**leads**
- Stores consultation request information.
- Can reference a saved report.

### Supporting Tables

**llm_usage_daily**
- Tracks daily AI budget reservations and actual usage.

**api_rate_limits**
- Supports database-backed API rate limiting.

Supporting PostgreSQL functions handle rate-limit checks and LLM budget reservation, settlement, and release.

## 8. Report Sharing Architecture

The report-sharing workflow is:

1. User submits a workload.
2. Cost engine calculates optimization results.
3. User selects Save & Share Report.
4. Frontend sends workload and results to the Reports API.
5. Backend validates the submitted data.
6. Backend calculates monthly and annual savings.
7. Report is stored in Supabase.
8. Supabase returns a unique public identifier.
9. Application generates a public report URL.
10. Public report page retrieves and displays the saved information.

Public reports display workload and estimated savings information without exposing personal contact details.

Dynamic Open Graph images support social sharing previews.

## 9. Security Architecture

Security measures include:

- Private API keys are handled through server-side environment variables.
- Supabase service-role access is restricted to backend code.
- Incoming data is validated using Zod.
- AI and lead endpoints use rate limiting.
- IP addresses used for rate limiting are hashed before storage.
- Public report responses exclude private contact information.
- Database access controls and Row Level Security policies are configured in the SQL schema.
- AI budget tracking uses database-backed reservations and settlement.

The AI budget mechanism is an application-level usage control. It is not a guaranteed provider-side spending limit.

Its accuracy depends on configured model prices, token estimates, and successful database operations.

## 10. Error Handling

The application handles common failures through:

- Input validation errors.
- AI parsing failures with manual-entry fallback.
- Missing pricing catalog entries.
- API request failures.
- Database operation errors.
- Email delivery failures.
- AI budget and rate-limit errors.

Email delivery failures are handled separately from lead persistence so a stored lead does not depend on successful email delivery.

## 11. Testing Strategy

Vitest is used for automated testing.

### Pricing Tests

`tests/pricing/calculate-cost.test.ts`

The 10 pricing tests cover:
- Current monthly cost calculations.
- Prompt caching savings.
- Batch processing savings.
- Combined caching and batch calculations.
- Frontier model downgrade restrictions.
- Good-enough model downgrade eligibility.
- Small-tier model downgrade restrictions.
- Prevention of overlapping discounts.
- Annual savings calculations.
- Missing pricing information.

### AI Tests

- AI budget calculations.
- Parsed workload validation.

### Code Quality Checks

The project also uses:
- TypeScript type checking.
- ESLint.

Run the checks using:

```bash
npm run typecheck
npm run lint
npm run test
```

## 12. Current Status

The core application includes:

- Workload analysis.
- Deterministic cost optimization.
- Local model pricing catalog.
- Optional AI workload intake.
- Lead capture and email integration.
- Supabase report persistence.
- Public report pages and sharing images.
- Database-backed AI budget and rate-limit controls.
- Automated tests.

Production deployment, live external API validation, complete pricing verification, and final security review remain part of release preparation.

The application should not be considered production-ready until these items have been independently validated.