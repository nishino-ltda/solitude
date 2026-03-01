# Developer Journal: Inbox Notifications & Accessibility 🔔♿

**Date:** 2026-03-01
**Topic:** Implementing Decentralized Notifications (LDN) and Accessibility Refinements

## Context
After establishing the core FHIR and Social capabilities, we needed a way for users to interact with incoming requests. This iteration implements the "Inbox" logic for Linked Data Notifications (LDN) and polishes the UI for accessibility, ensuring the dashboard is usable by everyone.

## 1. Decentralized Notifications (LDN)
- **Inbox Scanner**: Created `notifications.ts` utility to fetch and parse ActivityStreams notifications from the user's Pod (`/public/inbox/`).
- **Notification Types**:
    - **Follow**: Identifies incoming social follows, allowing users to follow back and dismiss the notification.
    - **Medical Access Request (Offer)**: Identifies requests from doctors/clinics to access health data, allowing users to grant WAC/ACL permissions directly from the notification.
- **UI Integration**: Added a dedicated "Notifications" tab in the dashboard sidebar, providing a centralized place to manage all incoming peer-to-peer interactions.

## 2. Accessibility (A11y) Refinements
- **Semantic HTML**: Added `role="article"` and `role="region"` where appropriate to improve screen reader navigation.
- **ARIA Labels**: 
    - Added descriptive `aria-label` to all icon-only buttons (Refresh, Approve, Source, etc.).
    - Added `aria-current` to navigation tabs in `FHIRGallery`.
    - Improved form accessibility with labels for inputs and textareas.
- **Micro-interactions**: Added loading states for asynchronous actions (Following, Posting, Granting Access) to provide clear feedback.

## 3. Summary of Results
The **Solitude** dashboard now functions as a true sovereign communication hub. Users don't just "have" data; they can respond to the social and professional network around it in a decentralized, accessible way.

## Next Steps
- Implement **Módulo 6 (Encrypted Messaging)**: Explore using the same LDN infrastructure for simple encrypted P2P messages.
- Research **OIDC Dynamic Client Registration**: To allow external apps to easily request permissions from the user's Pod.
- Performance: Optimize the "Feed Aggregation" logic for cases with 100+ followed WebIDs.
