You are a senior product engineer, frontend engineer, backend engineer, UI/UX designer, and DevOps architect.

Build an end-to-end mobile-first app concept called “Compare” for India.

Goal:
Create a simple, attractive, beginner-friendly ride price comparison app where a user can:
1) log in using mobile number or email with OTP,
2) enter current location and destination,
3) choose vehicle type,
4) compare prices across major ride apps,
5) tap one option to redirect/book in the selected external app,
6) access favorite apps directly without comparison,
7) book metro tickets from a separate metro tab,
8) contact support through WhatsApp with AI-assisted help.

Important:
This app is a comparison and redirect layer, not a ride-hailing company. Design it so the experience feels smooth, clean, and premium, but easy enough for first-time users in India.

Product requirements:

A. Authentication
- Login page appears first.
- Support:
  - Mobile number + OTP.
  - Email + OTP.
- Keep login friction very low.
- After login, route the user into the main dashboard.
- Store basic profile data securely.

B. Main home screen
- At the top, show the app name “Compare”.
- Attractive background, friendly UI, India-first style.
- Show circular / orbit-style icons around the title for apps like:
  - Ola
  - Uber
  - Rapido
  - Namma Yatri
  - BluSmart
- Below that, show the first tab default view: Compare.

C. Compare flow
- A large search bar at the top: “Where do you want to go?”
- On tap, open a two-column input card:
  - Current location
  - Destination
- Current location should support:
  - auto-detect current GPS location,
  - manual entry.
- Destination should be manually entered or searchable.
- After both locations are entered, ask user to choose vehicle type:
  - Bike
  - Auto
  - Cab
  - EV Cab
- After vehicle selection, show comparison results in a stacked list.
- For each app show:
  - app logo,
  - estimated price,
  - ETA/wait time,
  - rating if available,
  - a “Book” or “Open” action.
- If user taps a row, deep-link them to that specific app with trip context preserved as much as possible.
- If deep linking is not possible, use fallback redirect logic and explain gracefully.

D. Bottom navigation tabs
Create 4 tabs:
1. Compare
2. Apps
3. Profile
4. Metro

E. Apps tab
- Show all supported apps in a grid or list.
- User can tap any app directly without comparing.
- Show favorite apps pinned at top.
- Include a search option to find apps quickly.
- Tapping an app should redirect to that app or its booking flow.

F. Profile tab
- Show profile summary card with:
  - name,
  - phone number,
  - email,
  - gender,
  - date of birth,
  - member since.
- When tapped, open detailed profile page.
- Add these profile features:
  - saved home/work addresses,
  - preferred vehicle type,
  - language preference,
  - privacy settings,
  - notification settings,
  - payment preferences,
  - saved favorite apps.
- Add a Help option in the top-right corner.
- Help should open a WhatsApp chat link with AI assistant support.
- Use a click-to-chat style flow.
- The help number is 9120024976.
- Keep support accessible from every major screen.

G. Metro tab
- Open a city-first metro booking flow.
- Ask user for city first.
- Then ask:
  - current station / start point,
  - destination station / end point.
- Show metro route options and price estimate.
- Then payment gateway flow.
- Make it feel like a separate but integrated module inside the app.
- Keep the design simple and clean.

H. UX/UI direction
- Very clean, modern, Indian consumer app feel.
- Friendly gradient or soft light theme.
- Easy one-hand use.
- Large touch targets.
- Clear hierarchy.
- No clutter.
- Use icons and cards heavily.
- Smooth transitions and skeleton loaders.
- Show comparison results in a way that feels fast and trustworthy.
- Make “Compare” the main brand word on launch.

I. Engineering requirements

Frontend:
- Use a modern mobile frontend stack suitable for production.
- Create reusable components for:
  - login form,
  - OTP flow,
  - location search,
  - vehicle selector,
  - app comparison cards,
  - bottom navigation,
  - profile cards,
  - metro booking flow,
  - WhatsApp support button.
- Make the code modular, scalable, and clean.

Backend:
- Design APIs for:
  - authentication,
  - user profile,
  - saved favorites,
  - ride price comparison,
  - app redirect metadata,
  - metro booking,
  - support chat context.
- Include database schema suggestions.
- Include caching strategy for fare data.
- Include rate limiting, validation, logging, and error handling.
- Include secure OTP workflow.
- Support audit logs for sensitive actions.

Integrations:
- Ride app integration strategy:
  - deep links where possible,
  - fallback web URLs,
  - preserve origin, destination, vehicle type.
- WhatsApp support:
  - provide a click-to-chat link,
  - AI assistant handoff flow,
  - human support fallback.
- Maps/location:
  - GPS auto-detect,
  - manual location search,
  - station lookup for metro.
- Payment:
  - support payment gateway abstraction for metro booking.

DevOps:
- Recommend deployment architecture.
- Include environment variables.
- CI/CD pipeline outline.
- Monitoring, error tracking, analytics, and uptime strategy.
- Security best practices.
- Secrets management.
- Scale plan for India traffic.

Deliverables required from you:
1. Product requirements document.
2. User flow diagram in text.
3. Information architecture.
4. Screen-by-screen UI specification.
5. Database schema.
6. API design.
7. Suggested tech stack.
8. Backend architecture.
9. DevOps / deployment plan.
10. Full frontend component structure.
11. Important edge cases.
12. MVP scope vs Phase 2 scope.
13. A polished prompt for generating actual code files.
14. Then generate starter code structure for the whole app.

Additional instructions:
- Assume this is for Indian users.
- Write in a practical, implementation-first style.
- Keep it simple enough to build as an MVP first.
- Mention where third-party ride data access may require partnerships or API access.
- For any unsupported integration, provide fallback UI and product logic.
- Be honest about technical limitations.
- Do not hallucinate access to private APIs.
- Prefer real-world buildability over fantasy features.
- Design the app so it can later expand to include food delivery or other comparison categories.

Output format:
Use these sections exactly:
1. Executive summary
2. Product scope
3. UX / UI system
4. User flows
5. Data model
6. API architecture
7. Frontend architecture
8. Backend architecture
9. DevOps plan
10. Edge cases and risks
11. MVP vs Phase 2
12. Code generation prompt
13. Starter project structure

Make the answer highly structured, actionable, and implementation-ready.
