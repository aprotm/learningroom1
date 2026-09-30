# ADR-0001: Hexagonal Architecture and Granular RBAC for HSA Master Admin Control Plane

**Date**: 2026-09-30  
**Status**: accepted  
**Deciders**: Platform Architect, Security Engineer, Product Lead  

## Context

The HSA Master platform is scaling into a national-standardized assessment platform. Previously, administrative functions directly updated JSON files and database records with minimal validation and coarse role-based access (`admin` vs `student`). This introduced three major risks:
1. Direct mutation of questions could inadvertently break or distort historical student attempts without an audit trail.
2. Lack of granular permissions made it impossible to assign limited roles (e.g. content editor, academic reviewer) without granting full god-mode database access.
3. Dangerous actions (such as mass re-grading or emergency break-glass) could be triggered without dual-authorization, impact analysis, or rollback snapshots.

## Decision

We adopt **Hexagonal Architecture (Ports & Adapters)** for the HSA Master Admin Control Plane:
1. **Core Domain Separation**: Pure domain entities (`AuditEvent`, `QuestionVersion`, `AdminPermission`) live in `src/core/domain/` with zero external dependencies.
2. **Ports & Adapters**: Repositories and external integrations implement interfaces in `src/core/ports/` with adapters in `src/adapters/`.
3. **Mandatory Admin Action Layer**: All administrative actions must pass through `executeAdminAction`:
   $$\text{Admin UI} \longrightarrow \text{Admin Action Layer} \longrightarrow \text{Granular RBAC + Validator} \longrightarrow \text{Domain Service} \longrightarrow \text{Append-Only Audit Log}$$
4. **Question Versioning & Immutable Attempts**: Modifying questions increments `version` and saves version history, while student attempts freeze an immutable snapshot of the question version at exam submission time.

## Alternatives Considered

### Alternative 1: Direct CRUD with Client-Side Permission Checks
- **Pros**: Fastest initial implementation speed.
- **Cons**: Vulnerable to API forgery; no centralized validation or audit logging; high risk of breaking historical attempt data.
- **Why not**: Fails the security and integrity requirements of a national-standardized exam platform.

### Alternative 2: Traditional Multi-tier MVC (Controller-Service-Repository)
- **Pros**: Common pattern in Express/NestJS ecosystems.
- **Cons**: Tightly couples domain rules with specific database APIs; difficult to test domain policies without database mocking.
- **Why not**: Hexagonal architecture provides clean boundary isolation, allowing local JSON file development, in-memory unit tests, and production Firestore/Postgres adapters to interchange seamlessly.

## Consequences

### Positive
- Strict, append-only audit trail for every administrative action.
- Granular permissions prevent unauthorized edits or publication.
- Historical attempts are immune to question mutations unless explicitly re-graded via the Batch Re-grading Engine.
- 100% testable without database or browser dependencies.

### Negative
- Slightly more initial boilerplate (domain interfaces, ports, and action wrappers).
- Admin routes must route through `executeAdminAction` rather than directly calling database helpers.
