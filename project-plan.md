# Build Wedding RSVP Website – Zay & Su

Create a beautiful, romantic, animated wedding RSVP website for **Zay Yar Phyo & Su Nandar Aung** using simple HTML, CSS, and Vanilla JavaScript.

## 1. Project Requirements

- Frontend: HTML5, CSS3, Vanilla JavaScript.
- Data storage: Google Sheets.
- Backend: Google Apps Script only where required for Google Sheets integration.
- Hosting: Vercel.
- Source control: GitHub.
- No React, Next.js, Vue, or other frontend frameworks.
- No unnecessary backend, database, or paid services.
- Fully responsive for mobile, tablet, and desktop.
- Prioritize mobile-first design.

First, inspect all existing project files and uploaded wedding invitation references. Reuse the existing wedding invitation design, visual assets, colors, typography, and event information wherever possible.

## 2. Wedding Information

Use the following information:

- Groom: Zay Yar Phyo
- Bride: Su Nandar Aung
- Wedding Date: January 17, 2027
- Time: 10:00 AM – 13:00 PM
- Venue: REHAT @ DUSUN TEKALI
- Address: REHAT @ DUSUN TEKALI, H.S (D) 159986, Sungai Tekali, Hulu Langat, Selangor, Malaysia.

Create a configuration file for easily updating wedding information, Google Maps URL, guest limits, and other settings without modifying the main application logic.

## 3. Design Direction

Create a premium, romantic, dreamy wedding invitation experience.

Visual theme:

- Soft blush pink, pastel pink, and elegant white backgrounds.
- Deep navy blue / dark royal blue typography.
- Delicate gold decorative accents.
- Beautiful Cupid-inspired illustrations.
- Dreamy sky with soft floating clouds.
- Romantic flowers and floral decorations at the bottom and bottom corners.
- Elegant serif typography combined with beautiful calligraphy.
- Soft shadows, subtle gradients, and translucent elements.

Use the uploaded wedding invitation images as the primary design references.

Avoid generic dashboard or traditional form designs. The website should feel like an interactive digital wedding invitation.

## 4. Multi-Step RSVP Experience

Build the RSVP experience as a full-screen, multi-step interactive journey.

Each step should have its own entrance and exit animations.

Use smooth transitions such as:

- Slide in from right.
- Slide out to left.
- Fade in and fade out.
- Slight zoom transitions.
- Floating clouds and flowers.
- Smooth animated button interactions.
- Animated background decorative elements.

Support previous and next navigation where appropriate.

Prevent users from accidentally submitting duplicate responses.

### Step 1 – Welcome / Landing Page

Display:

- Beautiful wedding illustration and decorative background.
- "Zay Yar Phyo & Su Nandar Aung"
- "January 17, 2027"
- A short romantic welcome message.

Main button:

**Submit RSVP**

Clicking the button starts the RSVP journey.

### Step 2 – Guest Name

Ask:

"May we know your name?"

Requirements:

- Elegant text input.
- Clear placeholder.
- Required validation.
- Smooth input focus animation.
- Continue button.

Store the name in temporary application state.

### Step 3 – Attendance Confirmation

Ask:

"Will you be joining our celebration?"

Display two large interactive buttons:

**Joyfully Accept**

**Regretfully Decline**

Requirements:

- Beautiful icons and animations.
- Different visual states for selected options.
- Clear selection feedback.
- Save the attendance response in application state.

If the guest accepts, continue to the guest-count step.

If the guest declines, skip guest count and continue to the personal message step.

### Step 4 – Guest Count

Only display this step when the guest accepts.

Ask:

"How many guests will be joining us, including yourself?"

Requirements:

- Elegant number selector.
- Plus and minus controls.
- Minimum of 1.
- Configurable maximum guest count.
- Prevent invalid numbers.
- Display a friendly confirmation message.

Store the guest count with the RSVP response.

### Step 5 – Personal Message

Ask:

"Would you like to leave us a message?"

Requirements:

- Beautiful multiline textarea.
- Optional message.
- Character limit configurable in settings.
- Animated character counter.
- Continue button.

Allow guests to skip this step.

### Step 6 – Send Your Wishes

Create a separate interactive wedding wishes page.

Heading:

"Send Your Wishes to the Happy Couple"

Display approved wishes submitted by guests.

Requirements:

- Retrieve wishes from Google Sheets.
- Only display wishes with approved status.
- Beautiful animated wish cards.
- Different card entrance animations.
- Smooth scrolling or carousel presentation.
- Include guest names when available.
- Add subtle floating hearts, flowers, and sparkles.
- Provide an option to submit a new wedding wish.

New wishes must be submitted for approval before appearing publicly.

Do not display pending or rejected wishes.

Provide a beautiful wish submission interface with:

- Guest name.
- Wedding wish message.
- Submit button.

After submission, show:

"Thank you for sharing your lovely wishes! Your message will appear after approval."

Avoid displaying unmoderated content.

### Step 7 – Final Thank You Page

After the RSVP is successfully submitted, show a beautiful final celebration screen.

For accepted guests:

"Thank You for Your RSVP!"

"We can't wait to celebrate this special day with you."

For declined guests:

"Thank You for Letting Us Know"

"We will miss celebrating with you, but we truly appreciate your wishes and support."

Include:

- Couple's names.
- Wedding date.
- Beautiful Cupid and floral animations.
- Floating hearts and subtle confetti.
- Google Maps direction button.
- Optional countdown to the wedding day.

Make this page feel like a memorable ending to the digital invitation.

## 5. Animation Requirements

Animations are a major part of this project.

Create a reusable animation system using CSS keyframes and Vanilla JavaScript.

Implement:

- Step enter and exit animations.
- Horizontal slide transitions.
- Fade and zoom effects.
- Animated clouds moving slowly across the background.
- Floating flowers and petals.
- Floating hearts.
- Button hover and click animations.
- Smooth guest-count number transitions.
- Animated wish cards.
- Confetti on successful RSVP submission.
- Smooth scrolling between sections.

Important:

- Use GPU-friendly CSS transforms and opacity.
- Avoid excessive animation that affects performance.
- Prevent animation overlap when users navigate quickly.
- Respect `prefers-reduced-motion`.
- Keep transitions smooth on low-end mobile devices.

## 6. Google Sheets Data Management

Use Google Sheets as the primary data storage.

Use Google Apps Script as a lightweight API only if required to securely read and write Google Sheets data from the frontend.

Do not expose Google Sheet credentials or private access tokens in frontend JavaScript.

Create two main sheets.

### Sheet 1: RSVPs

Suggested columns:

| Column       | Description                |
| ------------ | -------------------------- |
| id           | Unique RSVP identifier     |
| guest_name   | Guest's full name          |
| attendance   | accepted / declined        |
| guest_count  | Number of attending guests |
| message      | Optional personal message  |
| submitted_at | Submission timestamp       |

### Sheet 2: Wishes

Suggested columns:

| Column       | Description                   |
| ------------ | ----------------------------- |
| id           | Unique wish identifier        |
| guest_name   | Guest's name                  |
| wish_message | Wedding wish                  |
| status       | pending / approved / rejected |
| submitted_at | Submission timestamp          |
| approved_at  | Approval timestamp            |

### Google Apps Script Requirements

If using Apps Script, create a separate `google-apps-script` directory containing the API implementation and deployment instructions.

Implement:

- `doGet()` for retrieving approved wedding wishes and public configuration.
- `doPost()` for submitting RSVP responses and new wishes.
- Automatic unique IDs.
- Server-side input validation.
- Timestamp generation.
- Proper attendance validation.
- Guest-count validation.
- Wish moderation status defaulting to `pending`.
- Safe handling of missing or invalid data.
- Consistent JSON response structure.
- Appropriate error handling.

Use Google Apps Script's `LockService` when writing records to avoid simultaneous write conflicts.

Never allow the public frontend to approve or reject wishes.

Moderate wishes directly through Google Sheets by changing the status column.

The frontend must only display wishes marked `approved`.

Keep the API URL in a separate configuration file so it can be changed easily.

Document Apps Script deployment permissions and the security limitations of a public endpoint.

Do not create unnecessary Apps Script functionality if an alternative provides reliable Google Sheets integration.

## 7. Application Architecture

Keep the project simple and organized.

Suggested structure:

```
wedding-rsvp/
├── index.html
├── css/
│   ├── style.css
│   ├── animations.css
│   └── responsive.css
├── js/
│   ├── app.js
│   ├── config.js
│   ├── navigation.js
│   ├── animations.js
│   ├── rsvp.js
│   ├── wishes.js
│   └── api.js
├── assets/
│   ├── images/
│   ├── illustrations/
│   ├── flowers/
│   └── fonts/
├── google-apps-script/
│   ├── Code.gs
│   └── README.md
├── README.md
└── .gitignore
```

Keep JavaScript modular and separate UI navigation, animation, application state, and API communication.

Do not over-engineer the project.

## 8. User Experience and Data Handling

Implement:

- Temporary application state between steps.
- Form validation before navigation.
- Loading indicators during submission.
- Success and error feedback.
- Prevent duplicate RSVP submissions.
- Handle network errors gracefully.
- Preserve entered data when navigating backward.
- Disable submission buttons while requests are processing.
- Clear user-entered data after successful submission.
- Handle declined guests without requiring a guest count.
- Make wishes optional and independently submittable.

Do not submit an RSVP automatically just because someone visits the website.

Submit the RSVP only after the guest completes the journey and confirms the submission.

## 9. Vercel Deployment

Prepare the project for deployment through GitHub and Vercel.

Requirements:

1. Create a GitHub-ready project.
2. Ensure all assets use correct relative paths.
3. Configure Vercel to serve the static website.
4. Add `vercel.json` only if necessary.
5. Ensure the root `index.html` works correctly.
6. Document environment/configuration requirements.
7. Explain how to connect the GitHub repository to Vercel.
8. Explain how to configure the production Google Apps Script API URL.
9. Test the production website after deployment.

The website must work without running a Node.js server.

## 10. Documentation

Create a detailed `README.md` covering:

- Project overview.
- Features and RSVP journey.
- Project structure.
- Local development instructions.
- Google Sheets setup.
- Google Apps Script setup and deployment.
- How to approve or reject wedding wishes.
- How to configure wedding information.
- GitHub setup.
- Vercel deployment.
- Troubleshooting.

## 11. Implementation Workflow

Work in the following order:

1. Inspect existing project files and wedding reference images.
2. Create the initial project structure.
3. Implement the visual design and responsive layout.
4. Implement the complete multi-step RSVP navigation.
5. Add all entrance and exit animations.
6. Implement RSVP state management and validation.
7. Implement Google Sheets integration.
8. Implement approved wedding wishes and moderation.
9. Implement the final thank-you experience.
10. Test the entire experience on mobile and desktop.
11. Prepare GitHub and Vercel deployment documentation.

Do not skip steps or create placeholder functionality while claiming features are complete.

Before finishing:

- Test every RSVP step.
- Test accepted and declined journeys.
- Test guest-count validation.
- Test wish submission and approval visibility.
- Test network and API error states.
- Verify all wedding details.
- Check mobile responsiveness and animation performance.

**Final goal:** Deliver a complete, production-ready, romantic digital wedding invitation and RSVP website for Zay & Su, with an animated multi-step guest experience, Google Sheets data management, moderated wedding wishes, and straightforward GitHub-to-Vercel deployment.