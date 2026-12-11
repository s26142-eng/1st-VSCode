# RoadReady SA — System Specification

**Document status:** W03 implementation tested; W04 deployment successful; W05 documentation saved
**Project type:** GitHub Pages prototype for a South African pothole-reporting concept  
**Current implementation:** Static HTML, CSS, and client-side JavaScript

## 1. Purpose

RoadReady SA is a community-focused concept for helping people report and learn
about potholes on South African roads. It aims to make sharing a road hazard
simple, accessible, and safety-conscious.

The published site is a front-end demonstration. Reports are stored in the
current browser's local storage only. They are not transmitted, shared with
other visitors or routed to municipalities or emergency services. The report
form includes an illustrative South Africa map preview for draft location text;
it does not geocode typed addresses. Visitors can optionally request browser
GPS permission to add coordinates to a report; coordinates are stored only in
that browser with the report. The Department of Roads and Transport heading
and AI assistant are an independent draft concept, not a government service.
The design also includes historical, openly licensed road-damage photos with
visible attribution; they do not represent current road conditions.

## 2. Goals

- Explain the RoadReady SA concept and how community reporting could work.
- Let a visitor save a simple pothole report on the current device and browser.
- Let a visitor review and clear reports saved by that browser.
- Make the experience welcoming, mobile-friendly, and accessible.
- Clearly explain local-only storage and encourage safe use.

## 3. Users

- **Community reporter:** A person who has safely stopped and wants to describe
  a pothole.
- **Site visitor:** A person learning about the concept and its intended use.

The current prototype does not have administrator, municipal, or authenticated
user roles.

## 4. Functional requirements

### 4.1 Informational site

- **FR-01:** Show the service name, purpose, and South African community focus.
- **FR-02:** Explain the basic reporting flow: spot a hazard, share details, and
  look out for other road users.
- **FR-03:** Provide navigation links to the explanatory and report sections.
- **FR-04:** Include a safety reminder not to report while driving or near
  traffic.
- **FR-24:** Show real, historical road-damage photographs as
  illustrative examples, with photographer, source, and license attribution.
  Make clear that they are not current reports or road conditions.

### 4.2 Demo report form

- **FR-05:** Provide a required location field, limited to 120 characters.
- **FR-05A:** Show an illustrative South Africa map while the location field is
  focused or has draft text. Recognize common South African towns and provinces
  for a coarse area marker, and clearly label the preview as non-exact.
- **FR-05B:** Offer local South African town and city suggestions after at least
  three typed characters. Visitors can still enter a road or landmark that is
  not in the suggestion list. Suggestions are built in and do not use an
  external search service.
- **FR-05C:** Offer an explicit GPS action that requests the browser's
  permission, fills the location field with coordinates, and saves them only
  if the visitor submits the report. Explain the local storage behavior and
  provide feedback when permission or location lookup fails.
- **FR-06:** Require one severity selection: Small, Medium, or Large.
- **FR-07:** Provide an optional details field, limited to 300 characters.
- **FR-08:** Validate required fields before accepting a submission.
- **FR-09:** On valid submission, save the report in the current browser's local
  storage, show a confirmation, and clear the form.
- **FR-10:** Show up to five most recent saved reports, including location,
  severity, submission time, and optional details.
- **FR-11:** Keep no more than the 50 most recent reports in local storage.
- **FR-12:** Provide a confirmation step before clearing all reports saved in
  the current browser.
- **FR-13:** State prominently that reports remain on this browser and are not
  sent or shared.
- **FR-19:** Clearly label the Department of Roads and Transport presentation
  as an independent concept draft and not an official government service.
- **FR-20:** Provide an AI assistant for general road-safety and demo-use
  questions. Disclose that prompts are sent to OpenAI through a Cloudflare
  Worker, keep the API key server-side, and do not forward report records or
  GPS coordinates automatically.
- **FR-21:** Explain that the assistant is unavailable until its Worker is
  deployed and configured. Rate-limit requests and show errors without
  claiming successful replies when the provider fails.
- **FR-22:** Let visitors dictate a question with browser speech recognition
  when supported. Require the visitor to review and submit the transcript;
  offer typed input as a fallback and explain that browser speech services may
  process audio.
- **FR-23:** Let visitors request assistant text replies in South Africa's 11
  spoken official languages. Include South African Sign Language (SASL) in the
  language list but identify signed video responses as unavailable in this
  text-based draft. Voice recognition support varies by browser and language.

### 4.3 Personalized welcome

- **FR-14:** Display a welcome heading with the visitor's current local date
  and time.
- **FR-15:** Let visitors enter a name of up to 40 characters to personalize
  the greeting.
- **FR-16:** Use the name only for the current page view; do not save or
  transmit it.
- **FR-17:** Update the displayed local clock while the page is open.

### 4.4 Demo contact details

- **FR-18:** Display the supplied Mangaung call-centre number as an unverified
  demo contact, not as an official municipal channel. Do not display an email
  address until one can be verified.

### 4.5 Production capability boundary

The following are **not implemented** and must not be implied by the prototype:

- Server-side storage, synchronization across devices, or public report
  listings.
- Address geocoding, satellite imagery, or route recommendations.
- Visitor-submitted report photos or report-image uploads.
- Submission to a municipality, road agency, or emergency service.
- Report review, verification, status tracking, notifications, or accounts.
- An already deployed or government-operated AI assistant.

Any production implementation must identify and integrate an appropriate
receiving authority or service before describing reports as delivered.

## 5. Report data

The demo form collects only:

| Field | Requirement | Limit / values |
| --- | --- | --- |
| Location | Required | Text, up to 120 characters |
| Severity | Required | Small, Medium, or Large |
| Additional details | Optional | Text, up to 300 characters |

The prototype does not request a name, email address, or phone number. Precise
GPS coordinates are collected only after the visitor selects the GPS action
and grants browser permission; typed locations remain an alternative.
Submitted report fields and a submission timestamp are persisted in the
browser's local storage, with a maximum of 50 reports. This data is not
transmitted by the page; anyone with access to the same browser profile or
device may be able to view it. Visitors can clear all locally saved reports.

## 6. User experience and accessibility

- Use a South African road-sign-inspired palette of safety yellow, charcoal,
  red alert accents, and guide-sign green; do not present it as official agency
  branding.
- Use plain language, clear labels, helpful examples, and visible required-field
  indicators.
- Support keyboard navigation, visible focus, semantic headings, and screen
  reader announcements for form feedback.
- Provide voice input as an optional alternative to typing, with permission
  errors and unsupported-browser states clearly explained.
- Offer language selection for assistant replies and disclose that SASL video
  responses are not implemented.
- Provide descriptive alternative text and visible source/license credits for
  the illustrative road photographs.
- Respect reduced-motion preferences.
- Adapt the layout for mobile and desktop screens without horizontal overflow.
- Use high-contrast text and controls, and do not rely on colour alone to explain
  form meaning.

## 7. Safety, privacy, and reliability

- Remind people to report only when safely parked or away from traffic.
- Do not collect unnecessary personal data. Request precise GPS coordinates
  only after a visitor actively chooses the GPS action and grants permission.
- Explain that report data is saved locally and may be visible to others with
  access to the same browser profile or device.
- Keep the optional welcome name in page memory only; do not store or transmit
  it.
- Label unverified contact details as demo information and do not imply that
  they reach municipal services.
- Do not claim that a report has been delivered, verified, or acted upon.
- Keep the OpenAI API key in a Cloudflare Worker secret, never in page source.
- Tell visitors that assistant prompts are sent to OpenAI; discourage entering
  personal information, exact locations, or report details.
- Disclose that browser speech recognition may process audio through the
  browser's speech service. Send only the reviewed text transcript to OpenAI
  after the visitor submits the question.
- Treat the Worker rate limit as an abuse and cost safeguard, not a strict
  guarantee. Configure an OpenAI project budget and monitor usage.
- A future service that stores or forwards reports must document retention,
  access controls, consent, abuse handling, and the receiving organization.

## 8. AI assistant draft integration

The browser UI is in `index.html` and `script.js`. The API proxy is in
`worker.mjs`, with Cloudflare configuration in `wrangler.toml`. The proxy sends
only the visitor's submitted assistant conversation and selected language to
OpenAI, uses `store: false`, caps input/output, and applies a Cloudflare rate
limit of five requests per minute per client IP. Cloudflare's simple rate
limiter is approximate, so it is not a strict spending cap. Optional voice
dictation uses the browser's speech recognition and requires the visitor to
submit the resulting text before it is sent to OpenAI.

The assistant is not live until configured and deployed:

1. Use Wrangler 4.36.0 or later and authenticate to the Cloudflare account.
2. Deploy with `npx wrangler deploy` to create the Worker.
3. Set its secret with `npx wrangler secret put OPENAI_API_KEY`.
4. Copy the deployed Worker URL and set the `assistant-endpoint` meta tag in
   `index.html` to `https://<worker-host>/api/assistant`.
5. Confirm `ALLOWED_ORIGINS` in `wrangler.toml` matches the site's actual
   origin, and use an OpenAI project budget to control cost.

Do not commit API keys. The deployment origin is currently configured for the
GitHub Pages site; add a local origin only when testing locally, then remove it
before deployment. Users must be told that questions are sent to OpenAI and
should not include personal or precise location information.

## 9. Acceptance criteria

- A visitor can navigate to the how-it-works and report sections.
- Submitting the form without a location or severity is blocked by browser
  validation.
- Submitting valid details saves a report locally, displays a confirmation, and
  clears the form.
- A saved report remains visible after a page reload in the same browser.
- The list shows no more than five recent reports; storage retains no more than
  50.
- A visitor can confirm clearing all locally saved reports.
- The page clearly discloses local-only storage and that reports are not sent.
- The welcome panel displays the visitor's local date and time and updates
  while the page is open.
- Submitting a valid name personalizes the greeting; reloading the page clears
  the name.
- The displayed Mangaung number is labeled unverified and is not presented as
  an emergency or official reporting channel.
- The road-photo gallery loads its licensed example images and shows their
  photographer, source, and license attribution.
- The page is usable at narrow mobile widths and with keyboard navigation.
- The site and its assets can be served as a static GitHub Pages site.

## 10. W03 implementation and local test

The W03 browser-local reporting flow is implemented. Local browser testing
verified that a report can be saved, remains available after reloading the page,
and can be cleared after confirmation. Required location validation, the
50-report storage limit, the five-report display limit, and the mobile layout
were also checked.

## 11. W04 deployment status and current limitations

- **Status:** Deployed successfully to GitHub Pages on 3 December 2026.
- **Deployment branch:** `main`
- **Deployed revision:** `48d50a2`
- **Live site:** <https://s26142-eng.github.io/1st-VSCode/>
- **Build and deployment:** GitHub Pages workflow completed successfully.

GitHub Pages serves static files; it does not provide the report-processing
backend required for a live municipal reporting service. Reports currently
remain in each visitor's browser and are not submitted to an authority. The
page displays only a demo call-centre number, clearly marked as unverified.

## 12. W05 documentation saved

This specification is saved as `SPECIFICATION.md` in the repository root and
version-controlled on `main`. It records the prototype requirements, privacy
and safety boundaries, W03 local test results, and W04 deployment status.

## 13. Road-photo sources and licenses

The local files in `images/` are resized display copies. The gallery links to
each original and its license:

- `images/a-hole-in-road.jpg`: “A hole in road,” by Amit.pratap1988,
  [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/),
  [source page](https://commons.wikimedia.org/wiki/File:A_hole_in_road.jpg).
- `images/big-pothole-road.jpg`: “Big hol,” by Edward Middleton,
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/),
  [source page](https://commons.wikimedia.org/wiki/File:Big_hol.jpg).
- `images/road-pothole-repairs.jpg`: “Better off than on,” by Edward
  Middleton, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/),
  [source page](https://commons.wikimedia.org/wiki/File:Better_off_than_on.jpg).

These are historical examples. They are not live hazard reports or evidence
about current road conditions.
