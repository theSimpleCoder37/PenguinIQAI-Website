# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are Maharashtra HSC Class 11 Science students studying on their phones. They need textbook-based answers they can verify in the book, simple explanations, and chapter-wise practice papers.

## Product Purpose

PenguinIQ AI helps Class 11 Science students study from their own textbook. Success means a student can get an exam-ready answer with a checkable chapter and page source, understand difficult concepts simply, and practise a chapter in exam style.

## Positioning

Unlike a general AI chatbot, PenguinIQ AI is textbook-first: it finds the right part of the student's book first, then writes the answer from it, and shows the chapter and page source with every answer for verification.

## Operating Context

Students use a free Android app (Android 8.0 and above) for Maharashtra HSC Class 11 Science. Explanations may be in simple English or Hinglish (roman script). The website is used to learn about the app, take the app tour, follow setup steps, read FAQs, and download the app.

## Capabilities and Constraints

- Subjects covered now: Physics, Chemistry, Maths 1, Maths 2, and Biology for Class 11 Science. Class 12 is coming soon, with no date promised yet.
- The app itself is completely free with no subscription. Each student uses their own Gemini API key; Google free-tier limits may apply.
- The API key stays only on the student's phone, inside the app. It must never be entered on this website. Questions and images are sent to Google to generate answers, so an internet connection is needed.
- Android 8.0 and above only; not available on iPhone yet.
- The website download flow (including the `/download` Cloudflare Pages Function) and the interactive app tour must keep working.

## Brand Commitments

- Product name: PenguinIQ AI. Tagline voice: "Your textbook. Your AI study companion."
- Brand assets on hand: logo mark and mascot under `public/assets/brand/`.
- Voice is simple, student-friendly English with light Hinglish where natural. It is presented as made by a student, for students.

## Evidence on Hand

- Real app screenshots under `public/assets/screenshots/` (home, answer, buddy, exercise, settings, about).
- Existing website copy, setup steps, FAQ, and tutorial link in `index.html`.
- Project audit and QA records in `WEBSITE_AUDIT.md`, `REDESIGN_SUMMARY.md`, and `TEST_REPORT.md`.
- No testimonials, user counts, or press coverage are on hand; do not fabricate them.

## Product Principles

- Textbook first, answer second: every answer must be traceable to the student's own book.
- Verifiability over speed: a source the student can check beats a fast unsourced answer.
- Keep the student's key private: keys live only in the app, never on the website.
- Free and simple for students: no subscription barrier, plain language, phone-first use.
- Practice, not just reading: revision needs exam-style practice per chapter.

## Accessibility & Inclusion

- The existing site provides a skip link, visible keyboard focus, reduced-motion support, an aria-live tour region, a focus-trapped mobile menu, and at least 44px touch targets, with axe-core reporting no WCAG violations in QA. Preserve these standards in future work.
