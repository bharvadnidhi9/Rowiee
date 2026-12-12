# ADR-0004: Agent orchestration

- Status: Accepted
- Date: 2026-12-12

## Context

The product brief mentions six logical agents and LangGraph. Introducing a graph framework and autonomous loops early would make Phase 0–3 harder to test and reason about.

## Decision

Implement a deterministic orchestrator over typed services. Each logical agent is a module with typed inputs and outputs, invoked explicitly by the orchestrator. LangGraph is deferred until a workflow genuinely needs persisted multi-step state (candidates: curriculum generation, daily learning cycle).

## Consequences

Flows are predictable, cheap to test, and easy to trace in logs. Advanced stateful behaviour requires a later, deliberate migration rather than being smuggled into V1.
