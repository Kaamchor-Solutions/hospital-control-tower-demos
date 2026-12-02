# Hospital control tower demos

Three clickable prototypes of AI-assisted hospital operations (informed consent, discharge, and community outreach) where the AI prepares the work and a named person makes every decision. They run entirely in the browser on invented cases.

**Live demo:** https://kaamchor-solutions.github.io/hospital-control-tower-demos/ (goes live after review)

![Consent Control Tower: priority queue of synthetic cases with readiness by facility](docs/media/consent.png)

![SwasthyaMitra outreach: leadership cockpit turning field reports into a governed response](docs/media/outreach.png)

## The three demos

| Demo | Path | What it shows |
|---|---|---|
| **Consent Control Tower** | `consent.html` | Finds informed-consent gaps before a procedure, prepares an approved patient explanation in Assamese, routes it through Quality approval, checks the patient's understanding with teach-back, returns final validation to the clinician, and rebuilds the evidence trail for any case. |
| **Discharge Command Center** | `discharge.html` | Six agents clear billing, pharmacy, discharge summary, care plan, lab, and insurance (TPA) work in parallel. The treating doctor's sign-off is the only human gate. The bill reaches the patient's phone, payment releases the gate pass and the bed. |
| **SwasthyaMitra outreach** | `outreach/` | Community health workers' reports in Assamese and Bodo become reviewed community signals ("possible cluster", never an outbreak declaration), a doctor corrects the AI's reading, leadership approves a response, and every referral keeps an owner until it closes. |

Each demo has a **Start guided demo** button in the lower-right corner that walks through a five-minute story with Next and Back.

## Run it locally

Requires Node.js 20.19 or newer.

```bash
npm ci
npm run dev            # landing page, consent.html and discharge.html on http://localhost:4173
npm run outreach:dev   # the outreach demo on http://localhost:4174
```

The landing page's outreach link works only in the combined build. To build everything the way GitHub Pages serves it:

```bash
npm run build:pages    # dist/ = landing page + consent.html + discharge.html + outreach/
npx serve dist
```

All asset paths are relative (`base: './'`), so `dist/` works from any sub-path.

## Tests

```bash
npm run test:all       # unit tests for all three demos (Vitest)
npm run lint
npm run typecheck
npm run test:e2e       # Playwright + axe, consent and discharge (desktop and mobile)
npm run outreach:test:e2e
```

## What is synthetic

Everything. Patients, clinicians, staff, cases, bills, field reports, metrics, and outcomes are invented. Place names (districts and towns, mostly in Assam) are real, used only to make the scenario readable; nothing attached to them is real data.

- AI results, agent timings, transcription, and translation are fixed local fixtures. No model is called.
- There is no connection to a hospital information system, EHR, ABDM, a payment gateway, telephony, or messaging.
- The Assamese and Bodo copy is illustrative and has not been reviewed for clinical or dialect accuracy.
- Figures marked "illustrative" are not measurements. The discharge impact view cites public industry reference points beside them.
- The work receipts are append-only only within the browser session. They are not a tamper-proof audit log.

## What it does not do

- It is not a clinical decision tool and does not judge whether consent is legally valid.
- It does not store anything. Reloading the page resets every demo.
- Role views show what each person would see. They are not authentication or access control.

## What a real engagement adds

These demos show the shape of the work. A real deployment for a hospital adds:

- **Real data connections**: read-only links to the hospital's HIS/EHR, billing, pharmacy, lab, and insurance desks, so cases and clearances come from the systems staff already use.
- **Permissions**: sign-in through the hospital's identity provider, with each role (Quality, ward nursing, billing, treating doctor, outreach supervisor) seeing and approving only what it should.
- **Audit trail**: an append-only record of every AI suggestion, human approval, correction, and patient contact, kept for the hospital's retention period.
- **Approved content**: consent explanations, care plans, and outreach protocols written and signed off by the hospital's clinical and legal teams, with version control.
- **A pilot on one pathway first**, measured against the hospital's own baseline before anything wider.

## Who builds this

Built by [Kaamchor](https://bekaamchor.com/?utm_source=github&utm_medium=readme&utm_campaign=hospital-control-tower-demos),
a small team that connects the tools a business already uses to AI, with a person keeping the
final say. If this looks like a problem you have,
[book a free 30-minute call](https://bekaamchor.com/contact?utm_source=github&utm_medium=readme&utm_campaign=hospital-control-tower-demos)
or write to [hello@bekaamchor.com](mailto:hello@bekaamchor.com).
More: [demos](https://github.com/Kaamchor-Solutions/demos) ·
[all Kaamchor repos](https://github.com/Kaamchor-Solutions).

## License

[MIT](LICENSE)
