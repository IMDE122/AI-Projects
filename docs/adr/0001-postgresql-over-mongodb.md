# ADR-0001: PostgreSQL over MongoDB for Primary Datastore

**Date**: 2026-11-24
**Status**: accepted
**Deciders**: Chief Architect, Lead Developer

## Context

Our application requires a primary datastore for user data, transactions, and relational entities. The team evaluated PostgreSQL and MongoDB for this role. Key requirements include: ACID transactions for financial data, complex queries with joins, mature ecosystem, and team familiarity with SQL.

## Decision

Use PostgreSQL as the primary datastore for all relational and transactional data. MongoDB may be used only for specific non-relational use cases (e.g., analytics events, logs) where its document model provides clear advantage.

## Alternatives Considered

### Alternative 1: MongoDB as Primary
- **Pros**: Flexible schema, horizontal scaling, JSON-native
- **Cons**: No ACID transactions across documents (pre-4.0), eventual consistency by default, complex queries require aggregation pipeline, team less experienced
- **Why not**: Financial data requires strong consistency and ACID; relational model fits our domain better

### Alternative 2: PostgreSQL with JSONB
- **Pros**: ACID transactions, mature SQL ecosystem, JSONB for semi-structured data, team expertise
- **Cons**: Vertical scaling limits (mitigated by read replicas), more rigid schema for core tables
- **Why not**: Actually chosen — JSONB gives us document flexibility where needed

## Consequences

### Positive
- Strong ACID guarantees for transactions and user data
- Rich SQL query capabilities for reporting and analytics
- Mature tooling, monitoring, and operational practices
- Team can leverage existing SQL expertise
- JSONB columns allow document-style storage when needed

### Negative
- Schema migrations required for structural changes
- Horizontal scaling more complex than MongoDB sharding
- Need to define schema upfront for core tables

### Risks
- **Risk**: Migration complexity as schema evolves
- **Mitigation**: Use versioned migration tool (e.g., golang-migrate, Flyway), test migrations in staging

---

*Recorded via IMDE Ecosystem using ECC skill: ecc-architecture-decision-records*
