# Product Metrics

## 1. Objective

Meterline aims to help engineering teams understand and reduce their LLM expenditure.

The primary product objective is to convert visitors into users who analyze a workload, understand optimization opportunities, and take action on the results.

## 2. North Star Metric

**Monthly Successful Workload Analyses**

The number of workload analyses that successfully complete cost calculations during a calendar month.

This metric measures engagement with the core product rather than simply counting landing page visits.

Unique-user analysis should be tracked separately when reliable user identification is available.

## 3. Acquisition Metrics

| Metric | Definition |
|---|---|
| Landing page visitors | Unique visitors reaching the homepage |
| Traffic source | Channel through which visitors discover Meterline |
| Optimizer start rate | Visitors who begin entering workload details divided by landing page visitors |
| Workload completion rate | Successful workload analyses divided by optimizer starts |

## 4. Activation Metrics

| Metric | Definition |
|---|---|
| Analysis success rate | Valid workload submissions producing results divided by valid submissions |
| Report save rate | Successfully saved reports divided by completed analyses |
| Share rate | Public report visits or shares divided by saved reports |
| Repeat usage | Users returning to analyze another workload within a defined period |

Report sharing and repeat usage require suitable analytics instrumentation.

## 5. Conversion Metrics

| Metric | Definition |
|---|---|
| Lead conversion rate | Successfully saved leads divided by completed workload analyses |
| Qualified lead rate | Qualified leads divided by total saved leads |
| Consultation conversion | Qualified leads agreeing to a sales conversation divided by qualified leads contacted |
| Paid conversion rate | Paying customers divided by qualified sales prospects |

Conversion metrics should be calculated over consistent reporting periods.

## 6. Value Metrics

Meterline should measure the estimated value delivered to users:

- Estimated monthly savings.
- Estimated annual savings.
- Average optimization percentage.
- Savings by optimization strategy.
- Percentage of recommendations accepted by customers.
- Independently validated customer savings.

Estimated savings must be distinguished from actual savings confirmed through customer usage and billing data.

## 7. Reliability and Engineering Metrics

- API error rate.
- Workload validation failure rate.
- Report generation latency.
- Lead submission success rate.
- Email delivery success rate.
- Pricing catalog freshness.
- Daily LLM API expenditure.
- AI parsing rate-limit and budget utilization.

These metrics help ensure that product growth does not compromise reliability or cost controls.

## 8. Initial Experiments

The first experiments should test:

1. Whether plain-English input improves workload completion.
2. Whether showing optimization assumptions increases user trust.
3. Whether public reports encourage sharing.
4. Whether users with higher estimated savings are more likely to request a consultation.
5. Which acquisition channels produce qualified engineering leads.

Each experiment should have a defined hypothesis, measurement period, and success criterion before results are evaluated.

## 9. Measurement Status

The metrics above define the proposed product measurement framework. They should not be interpreted as achieved results.

The current application implements workload analysis, report persistence, lead capture, and AI budget controls. These capabilities provide a foundation for future measurement.

However, comprehensive visitor analytics, conversion tracking, repeat-user identification, email delivery monitoring, and customer-validated savings measurement require additional instrumentation and verification.

Actual performance metrics should only be reported after the relevant tracking has been implemented and validated.