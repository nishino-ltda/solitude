# Developer Journal: Medical Access & LDN Notifications 🏥🔔

**Date:** 2026-03-01
**Topic:** Implementing Medical Access Control and Social LDN Notifications

## Context
Following the completion of the core FHIR and Social modules, we have now transitioned to the governance and notification layer. This iteration focuses on **User Case 3.4 & 3.5** (Medical Access) and **User Case 2.2** (Social Follow Notifications).

## 1. Decentralized Notifications (LDN)
- **ActivityStreams Support**: Added `notifyFollow` in `social.ts` to send standardized `Follow` activity notifications to the target WebID's inbox.
- **Trigger**: The `followWebID` utility now proactively sends these notifications, enabling a bidirectional social awareness without a central server.

## 2. Granular Permission Management (Module 3)
- **ACL Utilities**: Implemented `grantAccess` and `revokeAccess` in `fhir.ts`. These functions leverage the WAC/ACL protocol to define who can read the `/private/health/` container.
- **Medical Access Requests**: Created `requestMedicalAccess` to allow healthcare providers (or other users) to request access via LDN, which appears as "Pending" in the user's dashboard.

## 3. UI/UX Enhancements
- **FHIR Permissions Tab**: Added a dedicated management view in the `FHIRGallery` component. Users can now explicitly authorize doctors by their WebID.
- **Mobile Responsiveness**: Polished the layout of the `SocialFeed` and post cards to ensure a seamless experience on mobile devices.

## 4. Summary of Results
The system now supports the full "Consent & Request" lifecycle for sensitive health data, aligned with the **Solitude** vision of data sovereignty.

## Next Steps
- Implement **Módulo 5 (Frontend Polish)**: Further refine accessibility (ARIA labels).
- Integrate **Notification Handling**: Allow the dashboard to read the user's *own* inbox and display incoming access requests for approval.
- Research **Proxy-based discovery** for cases where WebIDs lack an `ldp:inbox` predicate.
