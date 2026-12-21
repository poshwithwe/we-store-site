/* ============================================================
   WE WEBSITE SETTINGS — edit this file, no coding needed.
   ============================================================ */
window.WE_CONFIG = {
  // Where enquiries are shown/sent
  email: "info@poshwithwe.com",
  whatsapp: "918146405471",           // country code + number, no "+" or spaces
  phoneDisplay: "+91 81464 05471",

  // ZOHO CRM (active): every website form creates a Lead in Zoho CRM
  // via the "WE Website Enquiries" webform (Setup → Webforms). Don't change
  // these values unless you recreate the webform.
  zohoWebform: {
    url: "https://crm.zoho.in/crm/WebToLeadForm",
    xnQsjsdp: "96b3e7c8b368877a04b23c46fb595da7d572c71c80e878b71eb8e2f7deb86bec",
    xmIwtLD: "ac673e182e1f9f0b62db9ea9da3e034511a1cc0856a0998f4cd85dde5b7b8f45c7635e77845cb71d0d1ab182f5078afe",
    actionType: "TGVhZHM="
  },

  // WE PORTAL (active): every form is also saved in the portal admin
  // (portal.poshwithwe.com/admin → Website enquiries). Public key only — safe here.
  enquiryUrl: "https://cisulvyhcxtkylsnyjlk.supabase.co/functions/v1/enquiry",
  // E-learning progress, certificates (public verification) and coupons
  learningUrl: "https://cisulvyhcxtkylsnyjlk.supabase.co/functions/v1/learning",
  corporateUrl: "https://cisulvyhcxtkylsnyjlk.supabase.co/functions/v1/corporate",
  enquiryKey: "sb_publishable_aWYCNvmRrM5eWjgvtDIPRg_l1Y_FCKp",

  // ONLINE PAYMENT (Cashfree, Step 4.1). "off" = customers do not see "Pay online".
  // While testing, open checkout.html?cftest=1 to see it. Keys are only in Supabase secrets.
  onlinePayment: "off",

  // (Optional, not used) Google Sheets backend URL
  // Paste your Google Apps Script web-app URL here (see backend/BACKEND_SETUP.md).
  // When set: every form is saved to your Google Sheet, admin.html works,
  // and the requirement board shows listings you publish from the admin panel.
  backendUrl: "",

  // FORM DELIVERY (only used if backendUrl is empty)
  // Leave empty ("") and every form ends by opening a ready-filled Email / WhatsApp
  // message for the visitor to send. Paste an endpoint URL to receive submissions
  // automatically (see SETUP_GUIDE.md): Formspree, Web3Forms, Zoho Flow webhook,
  // or a Google Apps Script web-app that writes to Google Sheets.
  formEndpoint: "",
  // "cors"    = endpoint returns a normal response (Formspree, Web3Forms, Zoho Flow)
  // "no-cors" = Google Apps Script web-app (response can't be read; treated as sent)
  endpointMode: "cors",
  // Optional extra fields sent with every submission (e.g. Web3Forms access_key)
  extraFields: {},

  // PAYMENT PORTAL (pay.html)
  // Optional online payment link (Razorpay / Zoho Payments / Instamojo payment page).
  // Leave "" to show only the BharatQR code.
  paymentLink: "",
  // Optional bank-transfer details; leave account "" to hide.
  bankDetails: { name: "", account: "", ifsc: "", bank: "" },

  // VISITOR COUNTER + ANALYTICS (admin: analytics.html)
  // Uses a free public counter service (countapi.mileshilliard.com) — no sign-up.
  // showCounterFrom: footer shows "N visitors" only once the total reaches this number
  // (0 = always show). For deeper analytics you can also add Google Analytics 4 (gaId).
  analytics: { enabled: true, prefix: "poshwithwe-store-", showCounterFrom: 0 },
  gaId: "",   // e.g. "G-XXXXXXXXXX" (optional)

  // Live Zoho booking calendar for the free 30-minute consultation
  bookingUrl: "https://calendar.zoho.in/zc/view/slot-booking/0802123e1e65614e389df6dc73e62e210000953c5adafc0b7cf39cf9249442b31e314a2f2cc55be4f38c16bc23f530a4918c53023fbc2cca56956e7ef0845dbf28b0",

  // Consultation pop-up: shown once per visit after this many seconds (0 = off)
  popupDelaySeconds: 15,

  currency: "₹"
};
