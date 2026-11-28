# Ecotone CMS image roles (design-system note)

**Principle:** Editors upload a **high-quality master**. The delivery pipeline
(`lib/ecotoneImage`) chooses the appropriate Sanity CDN derivative via `srcset`.
Do **not** pre-compress images into small pixel dimensions just to reduce upload size.

## Roles

| Role | Typical use | Recommended master | Studio warning | Studio error |
|------|-------------|--------------------|----------------|--------------|
| **hero** | Full-bleed heroes | **3200–3840px** wide | width &lt; 3200 | width &lt; 1600 |
| **editorial** | Section / pair / Detail content media | **2400–2800px** wide | width &lt; 2000 | width &lt; 1200 |
| **detailPanel** | Experience Detail Overview/Day sticky panels (~½ shell) | **2000–2400px** wide | width &lt; 2000 | width &lt; 1200 |
| **portrait** | People / headshots | Short side **≥1200px** (range ~1200–2000 on relevant dim) | short side &lt; 1000 | short side &lt; 700 |
| **card** | Listing / promo cards | **1200–1600px** wide | width &lt; 1200 | width &lt; 800 |

Warnings are publishable. Errors block publish for that field.

Validation implementation (Studio): `sanity/lib/ecotoneImageRoleValidation.js`  
Delivery roles (site): `lib/ecotoneImage/roles.ts`

### Experience Detail layout notes

- **Page hero** → `hero` ladder + Detail `sizes` `(max-width: 1024px) 100vw, calc(50vw - 16px)` (right column, not full-bleed).
- **Overview / Day sticky panel** → `detailPanel` with `(max-width: 900px) 100vw, (max-width: 1720px) 50vw, 860px`.
- **Content blocks** (single / carousel / grid dominant) → `editorial` ladder + `(max-width: 900px) calc(100vw - 48px), (max-width: 1720px) 48vw, 800px`.
- **Grid supporting / 2-up half** → same master guidance as editorial; delivery uses `(max-width: 900px) calc(100vw - 48px), (max-width: 1720px) 24vw, 400px`.

One strong master can serve full and half slots — do not upload separate files merely for grid vs single.
