# Live Node Package: Riley pre-65 (v3)

Maps all 8 missing pre-65 Riley scenes plus scene 65 home turn-away onto the `rc7-act2-v11a` engine pattern (identical to `anya_pre52_v3_1`).

| Scene | Node ID | Regex in `grokScene` (N1) | Invite Beat | Done Flag | Missed Flag | Finish-by Day (user, Dec 19, 2026) |
|---:|---|---|---|---|---|---:|
| 6 | `riley_wings` | `/^riley_wings(_\d+)?$/` | `riley_wings_invite` | `riley_wings_done` | `riley_wings_missed` | 7 |
| 11 | `riley_rooftop` | `/^riley_rooftop(_\d+)?$/` | `riley_rooftop_invite` | `riley_rooftop_done` | `riley_rooftop_missed` | 13 |
| 16 | `riley_wrigley` | `/^riley_wrigley(_\d+)?$/` | `riley_wrigley_invite` | `riley_wrigley_done` | `riley_wrigley_missed` | 19 |
| 23 | `riley_vip` | `/^riley_vip(_\d+)?$/` | `riley_vip_invite` | `riley_vip_done` | `riley_vip_missed` | 27 |
| 31 | `riley_helipad` | `/^riley_helipad(_\d+)?$/` | `riley_helipad_invite` | `riley_helipad_done` | `none` | never (mandatory / chained) |
| 32 | `riley_heli` | `/^riley_heli(_\d+)?$/` | `chained` | `riley_heli_done` | `none` | never (mandatory / chained) |
| 33 | `riley_landing` | `/^riley_landing(_\d+)?$/` | `chained` | `riley_landing_done` | `none` | never (mandatory / chained) |
| 34 | `riley_car` | `/^riley_car(_\d+)?$/` | `chained` | `riley_car_done` | `riley_car_missed` | none (optional, chained after mandatory 33; skipped if Alex Left at 33; no finish-by day) |
| 65 | `riley_home` / `riley_home_turnaway` | `/^riley_home(_turnaway)?(_\d+)?$/` | `riley_home_invite` | `riley_home_done` | — | none (never-accepted invite costs nothing) |

## Legacy Riley beats (removed)

User reversal, Dec 19, 2026, 2:39 PM CT: "Yeah get rid of the legacy beats". `riley_2_true`, `riley_2_bit`, `riley_2_bail` and `riley_return` are removed from `content.ts`, and `activeStory` no longer returns `riley_return` (handoff C3).

## Phone invite text

All six invite beats user-approved Dec 19, 2026: "Approve all six invite beats as written".
