# Software release and acceptance standard — 5 December 2026

Applies to new releases and updates where relevant. This is documentation only; existing approved production and research baselines remain unchanged.

- Version and record the exact reproducible build, dependency and privacy checks.
- Test the complete real workflow and validate outputs, not just imports, installation or window titles.
- Desktop: test clean install and upgrade in a representative supported Windows environment with ordinary user permissions. Use Windows App Certification Kit where available.
- Microsoft Store: use private audience for eligible initial releases and Package Flights for updates, then verify the exact Store-delivered package and every essential workflow before promotion to public release.
- Web/hosted products: use isolated staging, customer-equivalent accounts, data boundaries, migration and rollback checks.
- Owner approval before general release; verify public customer installation before enabling website download links and promotion. Pause affected downloads on confirmed critical defects.
- Record evidence and incidents; no unnecessary rebuilds, unrelated changes or new expenditure.

Microsoft documentation: https://learn.microsoft.com/windows/apps/publish/package-flights and https://learn.microsoft.com/windows/apps/publish/beta-testing-and-targeted-distribution.

## Proportionate development
Release checks protect customers; they do not prevent useful development or experimentation. Distinguish actual applicable requirements and demonstrated defects from optional improvements and speculative risks. Do not invent blockers or demand unnecessary repeated testing. Reuse valid evidence, scale checks to the change, and use clean VMs and certification tooling where appropriate and available. Keep development moving within approved scope while respecting genuine legal, marketplace, security, privacy and customer acceptance requirements. No extra spending or unrelated system changes without approval.
