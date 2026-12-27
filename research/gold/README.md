# Updating Tested Strategies

1. Add a study to studies.json, using a unique id and slug. The first study is featured. Supply an approved 16:9 WebP in this directory named after its id. Only publish aggregate results and cleared artwork.
2. Check the input period, counts, unresolved observations, costs, selection effects and denominators against the investigation. Keep the source tutorial ID in source. Only put the verified Fashearn documentary ID in video. For an unreleased film use schedule and omit video. Remove schedule when published.
3. Run node scripts/prepare-informational-release.cjs --require-business-details and node scripts/check-gold-library.cjs. Check the library, new report and end links on desktop and mobile. Compare dist-release against a clean baseline. Commit only intended source changes.
4. After deployment check the live report and sitemap, then add the published report URL to the documentary description and link Shorts to the main film.
