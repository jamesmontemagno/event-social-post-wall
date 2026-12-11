# Copilot Day host wall design handoff

This handoff is for the public host wall at `/` only. It does not implement the design or request a merge. The approved prototype is supplied separately and is the sole source of truth for layout, styling, motion, and interaction. Match it one-to-one; leave out elements from earlier wall sketches that aren't in the approved prototype.

## Acceptance criteria

- Use the wall-specific toolbar, not the full site navigation. Include the **LIVE** indicator, the link to the existing question submission site, the social posting prompt, and the animated duck divider.
- Show responsive, mixed-color question cards with matching detail dialogs. Sort newest first, show relative timestamps, and omit **NEW** badges and likes.
- Show the actual number of queued new posts with correct singular and plural labels. When the host reveals them, animate only the question grid with the color-first reveal and replay the duck animation. Do not reload the page or change promo visibility.
- Let **Promos** show or hide only the promo section. Place the fullscreen control beside it: expand enters native fullscreen, contract exits it, and browser exits such as Escape update the control. Clearly indicate when fullscreen is unavailable.

Keep the existing wall data wiring and moderation rules. The attendee submission page, staff pages, other routes, and backend, feed, and authentication integrations stay unchanged.
