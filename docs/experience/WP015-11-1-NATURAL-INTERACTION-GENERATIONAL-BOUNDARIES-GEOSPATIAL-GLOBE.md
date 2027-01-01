# WP015.11.1 — Natural Interaction, Generational Boundaries and MAX Geospatial Globe

**Status:** Additive product requirement and recovery clarification.  
**Parent:** WP015.11 — BEEMAX Continuous Adaptive Experience.  
**Baseline examined:** `openportalmax/max-portal1`, branch `coderabbit/implement-max-digital-globe/17ea73e4`, plus its `main` baseline and related source.  
**Change class:** Documentation/recovery only. No production mutation, migration, merge or deployment.

## 1. Interaction invariant: ordinary conversation is the interface

A user must never have to type or select a module name, command, tool name, workflow identifier, slash command or special syntax to use MAX//.

The default interaction is ordinary natural conversation, equivalent to the direct conversational exchange between a user and BEEMAX now:
- The user expresses an outcome, question, observation or intention in their own words.
- BEEMAX interprets the request using the current page, selected object, current activity, user-authorized context and relevant history.
- BEEMAX privately resolves which MAX// domain, ICV, specialist capability, provider, tool or workflow is appropriate.
- BEEMAX explains what matters in natural language, performs only authorized operations, and carries context into the next experience.
- The user can interrupt, correct, change direction, ask a follow-up or simply continue without learning the architecture.

Module and command identifiers are internal implementation details. They may appear in engineering diagnostics or explicit advanced administration, but must never be a prerequisite for ordinary users.

This applies at every interaction point: global companion, page-level contextual surfaces, game, review, globe, Academy, Arena, research, marketplace and mobile interfaces. There must be one coherent conversational identity, not multiple bots with different command vocabularies.

No command-only affordance, scripted module menu, or mandatory prompt wizard may replace natural-language interaction. Conventional buttons remain available as optional direct controls where they improve usability.

## 2. Generational integrity: do not juxtapose old and new products

MAX// has legacy implementations and newer architecture. The product must not present these as simultaneous peer interfaces or leave obsolete implementations in place beside their replacements.

### 2.1 Preserve source; do not preserve obsolete UI in the new experience

- Keep legacy repositories, branches, commits, archives, specifications and intellectual lineage intact for provenance and recovery.
- Treat legacy runtime components as historical source until each is assessed.
- Do not copy a legacy panel, page, bot, route, visual shell or navigation pattern into the new experience merely because it exists.
- Do not mount old and new BEEMAX interfaces together, add a new chat panel beside the old command panel, or leave duplicated navigation and conflicting entry points.
- Do not label an old MAX-CHESS desk, local prototype or staff inspection screen as the new customer MAX-CHESS experience.
- Reuse a legacy capability only after its ownership, behavior, dependencies, security, identity model, design, data contract and tests have been assessed and it has been deliberately adapted to the new architecture.
- Where a new component replaces an old one, provide one canonical route and one canonical user experience. Keep old source reachable through engineering provenance, not as a second customer-facing product.
- Do not destructively delete or rewrite legacy source. Use additive migration, compatibility boundaries where genuinely required, and explicit retirement records for obsolete routes.

### 2.2 Required component lineage register

For each recovered component record:
- source repository, branch, commit and exact path;
- generation (legacy, transition, current);
- original purpose and actual observed behavior;
- dependencies, identity and data contracts;
- current consumers and routes;
- security/privacy and accessibility assessment;
- decision: preserve as source, adapt, replace, retire from customer UI, or unresolved;
- destination component and migration/test evidence, if adapted or replaced.

No component may be marked as migrated because its visual appearance was copied. Functional equivalence, data/provenance integrity, authorization and end-to-end behavior must be tested.

## 3. MAX Living Digital Globe — recovery finding and required correction

A prior MAX Living Digital Globe implementation is present in the historical `openportalmax/max-portal1` source lineage:

- `apps/marketplace/src/world/Globe.tsx` — component labelled “MAX Living Digital Globe”.
- `contracts/globe.ts` — public domain/city descriptors and chess-space anchors.
- `apps/marketplace/src/world/districts.ts` — active/planned destination registry and paths.
- `apps/marketplace/src/world/WorldExperience.tsx` — route selection, destination handoff, pose/session preservation and accessible destination list.
- `apps/marketplace/src/world/WorldPlaza.tsx` — Three.js WebGL plaza, OrbitControls, clickable district hit-testing, and route callbacks.
- `apps/marketplace/src/world/worldVisit.ts` — per-tab pose and last-destination restoration.
- `docs/engineering/LIVING_DIGITAL_GLOBE.md` — MAX-LIVING-DIGITAL-GLOBE-WP001-R1 recovery/implementation notes.

**Important precision:** this recovered source is not proof of the realistic 3D Earth/globe described in the product requirement. The `Globe.tsx` sphere is an SVG grid with positioned district hotspots. `WorldPlaza.tsx` is a separate 3D local plaza with clickable destination structures; it is not a geospatial Earth globe. The source document itself describes adding an interactive globe projection while retaining the 3D plaza. Neither should be misrepresented as the finished realistic globe.

Therefore:
- Preserve this source lineage and its useful route registry, destination descriptors, privacy patterns and handoff behavior for assessment.
- Do not replace the intended realistic geospatial globe with the SVG sphere, a decorative sphere, the local plaza, or a 2D map.
- Do not present the legacy SVG/3D plaza combination as the final globe.
- Recover the actual original realistic 3D globe source, assets, branch, implementation or specification before deciding whether to adapt it. If that source cannot be recovered, record the gap and create a clearly labelled reconstruction with provenance; do not claim it is recovered original work.

## 4. Required realistic 3D geospatial globe

The globe is a first-class spatial navigation surface for MAX VIRTUAL / MAX//, not decoration.

### 4.1 Visual and spatial requirements

- Realistic three-dimensional Earth representation with a proper spherical/ellipsoidal coordinate model.
- High-quality land/ocean rendering, terrain and geographic boundaries, with appropriate lighting, atmosphere, rotation, camera orbit, zoom and responsive rendering.
- Geographic locations plotted using valid longitude/latitude coordinates and an explicit coordinate reference system.
- Support country/region/city and appropriately detailed geographic layers where data licences, quality and performance permit.
- Distinguish verified geographic data, approximate locations, simulated objects and illustrative overlays.
- Desktop and mobile interaction, keyboard and touch alternatives, reduced-motion support, accessible labels and WebGL recovery.
- Performance-aware level of detail and data loading. A renderer fallback must preserve a useful accessible destination list; it must not redefine the globe product as 2D.

### 4.2 User geospatial presence and privacy

- Users can see their own location only after clear permission/consent or an explicit location selection. If permission is not granted, the experience remains useful without it.
- Own location is private by default.
- Other users' locations are not exposed by default. Any shared presence requires explicit opt-in, an audience/scope, an appropriate precision level, expiry and immediate withdrawal.
- Apply precision minimisation: use city/region or a deliberately blurred area unless precise coordinates are necessary and explicitly authorized.
- Never expose raw coordinates, identity identifiers, location history or sensitive movement traces to other users or unrelated ICVs.
- Do not silently collect or continuously track location. Explain the purpose and allow pause, hide, revoke and delete/retention controls.
- Distinguish a user's selected home/base location from current device location and from a simulated or inferred location.
- Server-side authorization and ownership checks are mandatory; a client-supplied coordinate or marker ID is not proof of identity or permission.

### 4.3 Clickable locations and routing

- Geographic markers, regions, cities, destinations and authorized user-presence markers are selectable by click/tap and keyboard.
- Selection reveals a contextual information surface with the place, source/precision, relevant MAX// domain or experience, availability and allowed next actions.
- Selecting a place can route to the relevant authorized MAX// destination: a domain, workspace, event, community, service, research view or MAX-CHESS experience.
- Route resolution must use a versioned, allowlisted destination registry. A geographic coordinate is not itself an executable route or permission.
- BEEMAX interprets natural requests such as “show me what's happening near me”, “take me to the chess event in London”, or “open the MAX-CHESS community for this region” and resolves the appropriate globe selection and route without asking the user to name a module.
- Before navigation, BEEMAX may naturally describe the destination; preserve the user's current task and conversation context across the transition.
- If a destination is planned, unavailable, restricted or unverified, say so and do not route to a dead or misleading page.
- A location marker never grants membership, event entry, commercial authority, messaging rights or access to private user data.

## 5. BEEMAX and globe interaction

BEEMAX must be conversationally available while the user is exploring the globe:
- User can ask ordinary questions about a selected location, nearby destinations, geographic relationships or relevant MAX// activity.
- BEEMAX can explain the marker and its provenance, suggest relevant destinations, and offer to open one.
- BEEMAX may adjust the globe camera or highlight a destination only after interpreting the user's request; such view changes must not silently alter location-sharing or account settings.
- When the user opens a destination, BEEMAX carries the selected geographic context, destination ID and prior task forward where authorized.
- On return to the globe, restore the previous camera/selection and the active conversational thread where appropriate.
- The globe is not a separate chatbot product. It uses the same BEEMAX identity, conversation continuity and privacy policy as every other MAX// surface.

## 6. Acceptance tests

| ID | Requirement | Pass condition |
|---|---|---|
| NLI-01 | Natural interaction | A user can request a capability in ordinary language from any page without naming a module or command. |
| NLI-02 | Context inference | BEEMAX uses current page, selected object and authorized activity context correctly. |
| NLI-03 | Capability routing | Internal ICV/domain/tool selection is invisible to ordinary users and respects permission boundaries. |
| NLI-04 | Conversational continuity | Follow-up requests work across page/panel transitions without restating the task. |
| GEN-01 | No duplicate generations | New user-facing routes do not display obsolete and replacement interfaces side by side. |
| GEN-02 | Provenance preservation | Legacy source, commit and original behavior remain traceable after adaptation or retirement. |
| GEN-03 | Replacement qualification | Reused/replaced components pass behavior, security, identity, accessibility and route tests before old UI is retired. |
| GEO-01 | Real globe | Rendered experience is an actual geographic 3D Earth, not the SVG hotspot sphere or the local 3D plaza. |
| GEO-02 | Geographic fidelity | Test coordinates project to correct known locations and coordinate transforms are validated. |
| GEO-03 | Selectable locations | Click/tap/keyboard selection works for geographic markers and regions. |
| GEO-04 | Route resolution | A selected approved destination opens its correct route and carries authorized context. |
| GEO-05 | Own-location consent | Device location is not requested or shown until the user opts in; denial leaves the globe usable. |
| GEO-06 | Shared-presence privacy | A second actor cannot see another actor's location unless explicitly authorized; hide/revoke takes effect. |
| GEO-07 | Precision controls | Approximate and precise location modes are clearly distinguished; default sharing is minimized. |
| GEO-08 | BEEMAX guidance | Natural requests can select/highlight a place and explain or navigate without module/command syntax. |
| GEO-09 | Context restoration | Returning from a destination restores the globe's prior selection/camera and relevant BEEMAX context. |
| GEO-10 | Honest status | Planned/unavailable destinations and approximate/simulated data are visibly labelled. |
| GEO-11 | Responsive and accessible | Desktop/mobile, touch, keyboard, screen reader and reduced-motion paths pass. |
| GEO-12 | Failure recovery | WebGL loss, data failure or location denial preserve an accessible way to navigate. |

## 7. Implementation order

1. **Recover original globe:** inspect all relevant repositories, branches, commits, assets and prior work packages for the realistic 3D globe the product requirement references. Record exact provenance and compare it with the SVG globe and local 3D plaza found above.
2. **Generational inventory:** map old/new BEEMAX and MAX-CHESS components and identify canonical new user-facing routes. Keep old source archived, not duplicated in the new UI.
3. **Natural-language baseline:** remove command/module invocation as a required user-facing contract. Implement intent/context inference and internal capability routing behind BEEMAX.
4. **Globe data/identity contracts:** define geospatial coordinate, source, precision, user-consent, presence-sharing and destination-registry contracts.
5. **Globe integration:** adapt the recovered original globe or build a provenance-labelled replacement; connect BEEMAX context and allowlisted routing.
6. **End-to-end qualification:** test natural-language globe navigation, consent/privacy isolation and globe → destination → return continuity across desktop and mobile.

## 8. Release gate

The MAX// experience does not pass its intended user-experience requirement if:
- users must type module names or commands;
- old and new BEEMAX or MAX-CHESS interfaces are left side by side;
- a schematic sphere or local 3D plaza is called the realistic geospatial globe;
- the globe is merely decorative or its markers cannot route;
- location is silently collected or shared;
- BEEMAX loses context when the user moves between the globe and another page.

**Next WP:** WP015.11B — Original Globe Recovery and Unified Natural Interaction.  
**Objective:** Recover the intended realistic 3D globe and establish one coherent BEEMAX interaction model without legacy UI duplication.  
**Immediate deliverable:** A source-provenance comparison of the original globe, the legacy SVG/plaza implementation and the current MAX VIRTUAL destination architecture, followed by an implementation-ready migration map.


## 7. Expanded source-lineage audit — realistic Earth globe remains unrecovered

**Audit date:** 2027-01-01. **Scope:** the accessible historical `openportalmax/max-portal1` repository at the merged MAX Living Digital Globe lineage and its main tree, plus the current `openportalmax1/max-portal1` main tree. This is a bounded source audit, not proof that no other private repository or unindexed artifact exists.

| Candidate | Observed implementation | Disposition for the realistic geospatial globe |
|---|---|---|
| `apps/marketplace/src/world/Globe.tsx` | SVG grid/latitude-longitude-like ellipses with district hotspot labels; no Earth surface, geographic coordinate placement or geospatial data layer. | **Rejected as target.** Preserve as historical schematic and inspect its routing/privacy patterns separately. |
| `apps/marketplace/src/world/WorldPlaza.tsx` + `WorldExperience.tsx` | Three.js local plaza with destination structures, OrbitControls, click picking and route handoff; local pose/session restoration. | **Rejected as target.** This is a 3D destination plaza, not a geospatial Earth. |
| `apps/marketplace/src/components/MarketplaceWorld.tsx` | Three.js stylised island/plaza with six category structures, orbit camera and clickable navigation. | **Rejected as target.** Not a globe or geographic coordinate system. |
| `apps/pages/src/components/proof-world/WorldScene.tsx` | Three.js scene of a small fictional square world with a player and guide. Its companion panel labels it a persistent-world prototype. | **Rejected as target.** Fictional local simulation, not planetary geography. |
| `docs/engineering/LIVING_DIGITAL_GLOBE.md` | Implementation notes explicitly describe adding an interactive globe projection to the world route while retaining the plaza renderer. | **Specification/lineage evidence only.** Does not document a realistic Earth renderer. |
| `docs/architecture/MAX_GEOS.md` | Reconstructed MAX-GEOS capability target; states that no dedicated canonical GEOS implementation or real Earth-observation/GIS/terrain dataset was verified in the checked baseline. | **Domain target, not globe source.** Supports a separate MAX-GEOS data/coordinate contract. |

The accessible historical tree contains no additional globe/Earth renderer path beyond the candidates above. The current `openportalmax1/max-portal1` tree carries the same candidate lineage and MAX-GEOS reports, but this audit has not identified a distinct realistic 3D Earth implementation there. Attempts to inspect other previously referenced Planetary repositories through the available GitHub connection returned repository/tree 404 responses; those repositories are therefore **unverified**, not proven empty.

### Recovery decision

- **Status:** intended realistic 3D geospatial globe — **NOT YET RECOVERED**.
- Do not promote, merge or visually rebrand any rejected candidate as the target.
- Preserve the accessible source and its provenance. Reuse only independently qualified pieces such as allowlisted destination routing, click selection, per-tab pose restoration and self-only presence patterns.
- Continue searching canonical MAX-GEOS/Planetary repositories, historical branches, archives and original design assets for the distinct Earth implementation.
- If no original can be located after source-owner confirmation, create a new implementation as an explicitly labelled reconstruction, with its own source lineage and acceptance evidence; do not call it the recovered original.

### Minimum evidence required to close recovery

1. Exact repository/archive, branch or asset package and immutable revision/hash.
2. Source showing a true Earth/globe geometry and a geographic coordinate model (longitude/latitude plus CRS/datum).
3. Evidence of the original imagery/terrain/boundary layers and their provenance/licensing, or explicit confirmation that they were generated assets.
4. Marker placement and click/tap selection tied to real geographic coordinates, not screen-space district hotspots.
5. Route registry and handoff behavior, with authorization separate from marker selection.
6. User-location consent, precision minimisation, private-by-default presence, expiry and withdrawal behavior.
7. A reproducible build/run and desktop/mobile interaction evidence, including WebGL loss/recovery.

Until these items are recovered or deliberately reconstructed and qualified, the globe remains a release-blocking product requirement rather than a completed feature.
