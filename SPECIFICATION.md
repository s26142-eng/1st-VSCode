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
it does not geocode or collect precise GPS coordinates.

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

### 4.2 Demo report form

- **FR-05:** Provide a required location field, limited to 120 characters.
- **FR-05A:** Show an illustrative South Africa map while the location field is
  focused or has draft text. Recognize common South African towns and provinces
  for a coarse area marker, and clearly label the preview as non-exact.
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
- GPS coordinates, address geocoding, satellite imagery, photos, or route
  recommendations.
- Submission to a municipality, road agency, or emergency service.
- Report review, verification, status tracking, notifications, or accounts.

Any production implementation must identify and integrate an appropriate
receiving authority or service before describing reports as delivered.

## 5. Report data

The demo form collects only:

| Field | Requirement | Limit / values |
| --- | --- | --- |
| Location | Required | Text, up to 120 characters |
| Severity | Required | Small, Medium, or Large |
| Additional details | Optional | Text, up to 300 characters |

The prototype does not request a name, email address, phone number, or precise
GPS location. Submitted report fields and a submission timestamp are persisted
in the browser's local storage, with a maximum of 50 reports. This data is not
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
- Respect reduced-motion preferences.
- Adapt the layout for mobile and desktop screens without horizontal overflow.
- Use high-contrast text and controls, and do not rely on colour alone to explain
  form meaning.

## 7. Safety, privacy, and reliability

- Remind people to report only when safely parked or away from traffic.
- Do not collect unnecessary personal or precise location data.
- Explain that report data is saved locally and may be visible to others with
  access to the same browser profile or device.
- Keep the optional welcome name in page memory only; do not store or transmit
  it.
- Label unverified contact details as demo information and do not imply that
  they reach municipal services.
- Do not claim that a report has been delivered, verified, or acted upon.
- A future service that stores or forwards reports must document retention,
  access controls, consent, abuse handling, and the receiving organization.

## 8. Acceptance criteria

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
- The page is usable at narrow mobile widths and with keyboard navigation.
- The site and its assets can be served as a static GitHub Pages site.

## 9. W03 implementation and local test

The W03 browser-local reporting flow is implemented. Local browser testing
verified that a report can be saved, remains available after reloading the page,
and can be cleared after confirmation. Required location validation, the
50-report storage limit, the five-report display limit, and the mobile layout
were also checked.

## 10. W04 deployment status and current limitations

- **Status:** Deployed successfully to GitHub Pages on 3 December 2026.
- **Deployment branch:** `main`
- **Deployed revision:** `48d50a2`
- **Live site:** <https://s26142-eng.github.io/1st-VSCode/>
- **Build and deployment:** GitHub Pages workflow completed successfully.

GitHub Pages serves static files; it does not provide the report-processing
backend required for a live municipal reporting service. Reports currently
remain in each visitor's browser and are not submitted to an authority. The
page displays only a demo call-centre number, clearly marked as unverified.

## 11. W05 documentation saved

This specification is saved as `SPECIFICATION.md` in the repository root and
version-controlled on `main`. It records the prototype requirements, privacy
and safety boundaries, W03 local test results, and W04 deployment status.
