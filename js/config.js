window.WeddingConfig = Object.freeze({
  groomName: "Zay Yar Phyo",
  brideName: "Su Nandar Aung",
  coupleShort: "Zay & Su",
  weddingDateISO: "2027-01-17T10:00:00+08:00",
  weddingDateDisplay: "January 17, 2027",
  weddingDayLabel: "Sunday",
  weddingTime: "10:00 AM – 13:00 PM",
  venueName: "REHAT @ DUSUN TEKALI",
  venueAddress:
    "REHAT @ DUSUN TEKALI, H.S (D) 159986, Sungai Tekali, Hulu Langat, Selangor, Malaysia",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=REHAT+%40+DUSUN+TEKALI+Sungai+Tekali+Hulu+Langat+Selangor",

  maxGuests: 5,
  messageMaxLength: 500,

  /**
   * When true, after a successful RSVP this device skips posting again
   * and Submit RSVP only continues to thank you (uses localStorage).
   * Set false while testing so every submit writes to the sheet.
   */
  rsvpLocalStorageGuard: true,

  /** Set after deploying Google Apps Script as a web app */
  apiUrl: "https://script.google.com/macros/s/AKfycbxJFsAlxh2vRmrXUi4IFzxQyGOBetiC0lFe4Yw2iIFzeCDkGBS2h1X56H5kF6zJbD_WcQ/exec",

  musicPath: "assets/audio/background.mp3",
  musicPathMy: "assets/audio/background-my.mp3",
  musicVolume: 0.5,
  musicEnabledByDefault: true,

  storageKeys: Object.freeze({
    rsvpSubmitted: "wedding_rsvp_submitted",
    guestName: "wedding_guest_name",
    musicMuted: "wedding_music_muted",
  }),

  copy: Object.freeze({
    welcomeMessage:
      "With love and joy, we invite you to celebrate this beautiful beginning with us.",
    namePrompt: "May we know your name?",
    attendancePrompt: "Will you be joining our celebration?",
    acceptLabel: "Joyfully Accept",
    declineLabel: "Regretfully Decline",
    guestCountPrompt: "How many guests will be joining us, including yourself?",
    messagePrompt: "Would you like to leave us a wish?",
    wishesHeading: "Wishes from friends & family",
    sendWishPrompt: "Send wish",
    sendWishPlaceholder: "Send a wish for the couple",
    sendWishButton: "Send Wish",
    sendWishNamePrompt: "Your name",
    wishThanks:
      "Thank you for sharing your lovely wishes!",
    wishSendEmpty: "Please write a wish before sending.",
    wishSendNameEmpty: "Please enter your name.",
    thanksAcceptTitle: "Thank You for Your RSVP!",
    thanksAcceptBody:
      "We can't wait to celebrate this special day with you.",
    thanksDeclineTitle: "Thank You for Letting Us Know",
    thanksDeclineBody:
      "We will miss celebrating with you, but we truly appreciate your wishes and support.",
  }),
});
