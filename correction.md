Query: "Tell me best college in India for MBA"

Step 1 — Classifier Runs Silently
Three observable checks run instantly.
Missing decision variables: YES
Verdict word present: YES — "best"
Inherently personal: YES — life decision
3 of 3 → Full flow
Intent popup: FIRE
Sidebar: FIRE
Prediction: FIRE
User sees nothing. Under one second.

Step 2 — Intent Popup
Answer does not generate yet.
System shows most likely interpretation above input bar.

"I understood this as: best MBA colleges in India ranked by reputation for general career growth — correct?"
Yes ✓ — No →

User taps No.
System shows next interpretation:

"Best MBA colleges in India matched to your specific profile and goals — correct?"
Yes ✓ — No →

User taps Yes.
Data captured:
confirmed_interpretation:
best MBA colleges matched to
user profile — not generic ranking

Step 3 — Sidebar Generates
Eight assumption chips generated ranked by impact on the answer.
1. Fresher with no work experience
2. No budget constraint for fees
3. Targeting finance or consulting
4. Have cleared CAT or appearing
5. Open to any city in India
6. Corporate job not entrepreneurship
7. Full time 2 year MBA only
8. Indian domestic applicant
Sidebar opens. Chat dims behind it.

Step 4 — User Corrects Sidebar
User scans chips. Taps three wrong:

Fresher with no work experience — wrong, 3 years experience
No budget constraint — wrong, fees matter
Targeting finance or consulting — wrong, wants marketing

Hits Generate.
Data captured:
3 years work experience: TRUE
budget concern: TRUE
marketing focus: TRUE
CAT appearing: TRUE
open to any city: TRUE
full time 2 year MBA: TRUE

Step 5 — Enriched Prompt Builds Silently
Full context sent to model. User never sees this.
Query: best MBA college in India

Context:
- Profile matched recommendation needed
- 3 years work experience
- Budget is a concern
- Marketing specialisation
- Appearing for CAT
- Open to any city
- Full time 2 year MBA
- Corporate placement goal

Instruction:
Answer specifically for this profile.
Do not give generic ranking list.
All context collected — no pause needed.

Step 6 — Prediction Moment
Answer ready. Not shown yet.
One question appears for 4 seconds:

"Before you read — do you think IIMs are always the best choice for an MBA in marketing?"
Yes always — Depends on factors

User taps Yes always.
Data captured:
prediction: IIMs_always_best_for_marketing
Answer loads immediately.

Step 7 — Answer Streams Completely
No pause. No interruption. Reads like normal ChatGPT.

For your profile — 3 years experience, marketing focus, budget conscious — here is what makes sense over a generic ranking.
IIM Kozhikode and IIM Indore are the strongest value for your profile. Fees are 14 to 16 lakhs, marketing placements are solid, and with 3 years experience you are competitive for merit scholarships. The brand gap between these and older IIMs is smaller than most assume for marketing roles.
XLRI Jamshedpur is worth serious consideration specifically for marketing. FMCG companies like HUL, P&G and Marico recruit heavily here. Fees around 28 lakhs but placement packages justify it for marketing.
MDI Gurgaon offers strong marketing placements and good industry connections with lower fees than older IIMs.
IIM ABC remain strongest for brand value but at 22 to 25 lakhs fees the ROI calculation matters given your budget concern. Only worth it if CAT score crosses 99 percentile.

Answer finishes.

Gap line decision runs silently:
Prediction: IIMs always best for marketing
Answer said: newer IIMs and XLRI better
value for this specific profile
Match: NO — mismatch detected
Small muted note appears at bottom:

"Answer went a different direction than your prediction — tap to see why"

If tapped:

"IIMs are not always the best fit for marketing — XLRI and newer IIMs offer better ROI for your profile given budget concern and specialisation."

If ignored:
Nothing happens. Session ends cleanly.

If prediction had matched:
Prediction: depends on factors
Answer said: depends on profile — match
Nothing appears at bottom. Answer just ends. Clean.