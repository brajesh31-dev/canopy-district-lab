# Methodology and limitations

The app is an educational scenario comparison. The initial 12 records are fictional and are not Earth observations. Input from a local CSV is user supplied; confirm its provenance independently.

For each district define bounded values (H=mathrm{clip}_{0,100}(100(T-20)/30)), (C=100-mathrm{canopy}), (I=mathrm{impervious}), and (R=mathrm{clip}_{0,100}(mathrm{residents}/10)). The numerical temperature range and population cap are teaching assumptions, not climatological thresholds. Score (S=(w_H H+w_C C+w_I I+w_R R)/(w_H+w_C+w_I+w_R)). One or more positive weights are required. Scores are rounded to 0.01 points.

| Intervention | Illustrative cost | Hypothetical feature adjustment |
| --- | ---: | --- |
| Street canopy | 30 | canopy +15 |
| Reflective roofs | 20 | heat index −10 |
| Rain gardens | 25 | canopy +5, impervious −18 |

All modified feature values are clipped to the index interval. The original measurement is never overwritten. The scenario score is compared with the current weights' baseline. The global result is an unweighted mean across district scores; it does not represent a measured citywide temperature, cost, population risk or health impact.

A suggested plan calculates the baseline-to-scenario index reduction per credit for each candidate, then chooses candidates in descending ratio order, using stable deterministic ties, skipping a district already assigned or a cost that exceeds the budget. This is a greedy educational heuristic, not an optimization guarantee. Budget changes do not silently discard existing selections.

The app does not predict weather or health outcomes, provide real-world policy advice, or automatically download NASA data. The official [challenge brief](https://www.spaceappschallenge.org/2025/challenges/data-pathways-to-healthy-cities-and-human-settlements/) motivated the educational goal.
