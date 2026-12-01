/**
 * Easy-to-edit configuration for your ball point pen email campaign prototype.
 * Edit COMPANY_CONFIG to update your company name, motto, or sender details.
 * Anything in [brackets] is an intentional placeholder for details you will fill in later.
 */

window.COMPANY_CONFIG = {
  companyName: "Sirius Pens",
  motto: "Four Colours. One Promise: Quality.",
  yearsMakingPens: "2+ years",
  coreValue: "Quality over anything",
  penColours: [
    { name: "Blue", hex: "#2563EB", pastel: "#DBEAFE" },
    { name: "Green", hex: "#16A34A", pastel: "#DCFCE7" },
    { name: "Red", hex: "#DC2626", pastel: "#FEE2E2" },
    { name: "Black", hex: "#1F2937", pastel: "#E5E7EB" }
  ],
  defaultSenderName: "[Your Name], Sirius Pens",
  defaultTestEmail: "[your-email@example.com]"
};

/**
 * Five audience segments with friendly icons, descriptions, and honest sample drafts.
 * Note: No invented product claims; unknown offers/prices/links remain in [brackets].
 */
window.AUDIENCES = [
  {
    id: "students",
    shortName: "Students",
    fullName: "School students (and parents)",
    icon: "🎒",
    accentBg: "#E0F2FE",
    accentText: "#0369A1",
    accentBorder: "#BAE6FD",
    mockRecipientCount: "[120]",
    description: "Dependable everyday pens for homework, notes, and school bags.",
    defaultSubject: "Ready for the new school term? Simple, reliable pens in 4 colours",
    defaultBody: `Hello [Parent/Student Name],

We know how quickly a busy school week goes — and how helpful it is to reach into a pencil case and find a pen that just works.

For the past 2+ years, we have been making simple, reliable ball point pens in four everyday colours: blue, green, red, and black. Because we are a growing company focused on quality over anything, every pen we make is built with care for neat notes, homework, and revision.

If you are stocking up for [school term / season], we would love for you to try our [pack name / pack size] at [price or special offer].

You can take a closer look here: [website or store link]

Wishing you a great week ahead,
[Your Name]
Sirius Pens
"Four Colours. One Promise: Quality."

---
If you would rather not hear from us, you can opt out anytime: [Unsubscribe link]`
  },
  {
    id: "college",
    shortName: "College",
    fullName: "College students",
    icon: "📚",
    accentBg: "#EDE9FE",
    accentText: "#6D28D9",
    accentBorder: "#DDD6FE",
    mockRecipientCount: "[185]",
    description: "Four colours for colour-coded lecture notes, journals, and exams.",
    defaultSubject: "Colour-code your semester with blue, green, red & black pens",
    defaultBody: `Hi [First Name],

Between fast lectures, lab notes, and late-night exam prep, having pens you can count on makes a small difference every single day.

We have been manufacturing ball point pens for 2+ years with one simple rule: quality over anything. Our pens come in four classic colours — blue, green, red, and black — ideal for organizing notes, highlighting key ideas, and keeping study pages clear.

We are still a young, growing maker, and we put our best effort into every batch. If you are looking to restock your desk or backpack for [semester / term], check out our [student bundle / pack details] for [price or student offer].

See our pens here: [website link]

Best of luck with your classes,
[Your Name]
Sirius Pens
"Four Colours. One Promise: Quality."

---
Don't want these updates? [Unsubscribe link]`
  },
  {
    id: "staff",
    shortName: "Staff",
    fullName: "Teachers and office staff",
    icon: "✏️",
    accentBg: "#DCFCE7",
    accentText: "#15803D",
    accentBorder: "#BBF7D0",
    mockRecipientCount: "[95]",
    description: "Practical, steady pens for marking, planning, and desk drawers.",
    defaultSubject: "A thoughtful pen for marking, planning, and everyday desk work",
    defaultBody: `Dear [Name],

Whether you are marking papers in red, signing forms in black, or planning your week in blue and green, a comfortable, dependable pen is something you reach for all day long.

At Sirius Pens, we have spent 2+ years building our own ball point pens from the ground up. As a developing manufacturer, we keep things honest and focused on quality over anything — making blue, green, red, and black pens you can trust for everyday classroom and office work.

If your staffroom or office supply drawer is ready for a refill, we offer [pack size / box option] at [price or bundle offer]. We are also happy to share [sample pack details, if available] upon request.

Learn more here: [website or contact link]

Warm regards,
[Your Name]
Sirius Pens
"Four Colours. One Promise: Quality."

---
Prefer not to receive future emails? [Unsubscribe link]`
  },
  {
    id: "everyday",
    shortName: "Everyday Users",
    fullName: "Everyday pen users",
    icon: "💌",
    accentBg: "#FCE7F3",
    accentText: "#BE185D",
    accentBorder: "#FBCFE8",
    mockRecipientCount: "[240]",
    description: "Warm, reliable pens for shopping lists, journals, and letters.",
    defaultSubject: "A little hello from a small pen maker (+ our 4 classic colours)",
    defaultBody: `Hello [First Name],

There is something quietly satisfying about picking up a good pen — whether you are jotting down a grocery list, writing a birthday card, or keeping a daily journal.

We have been making ball point pens for 2+ years now, and we still get excited hearing how people use them. We keep our range simple and honest: blue, green, red, and black pens made with quality over anything in mind.

If you would like to keep a few fresh pens around the house or in your bag, take a look at our [pack name] for [price or offer] at [website link].

Thank you for supporting a growing pen company,
[Your Name]
Sirius Pens
"Four Colours. One Promise: Quality."

---
You can leave our mailing list anytime: [Unsubscribe link]`
  },
  {
    id: "wholesale",
    shortName: "Shop Owners",
    fullName: "Supermarkets and shop owners (wholesale buyers)",
    icon: "🏪",
    accentBg: "#FEF3C7",
    accentText: "#B45309",
    accentBorder: "#FDE68A",
    mockRecipientCount: "[48]",
    description: "Honest wholesale packs in four essential colours for your shelves.",
    defaultSubject: "Introducing Sirius Pens — Wholesale Ball Point Pens (4 Colours)",
    defaultBody: `Hello [Buyer / Store Owner Name],

I am writing to introduce Sirius Pens. We are a developing ball point pen manufacturer with 2+ years of hands-on production experience, and our guiding principle is straightforward: quality over anything.

We manufacture ball point pens in the four core colours customers ask for every day:
- Blue
- Green
- Red
- Black

Because we are growing steadily, we value honest, long-term relationships with local shops and supermarkets. We would welcome the chance to tell you about our [wholesale pack / carton sizes], [wholesale pricing], and [minimum order quantity / delivery timeline].

If you would like us to send [sample details] or a [price sheet], simply reply to this email or reach us at [phone number / email].

Thank you for your time and consideration,
[Your Name]
Sirius Pens
"Four Colours. One Promise: Quality."

---
If wholesale updates are not relevant to your store, please click here: [Unsubscribe link]`
  }
];
