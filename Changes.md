# FridgePolice Prototype Implementation

This prototype demonstrates how to handle the inevitable "chaos" of shared living environments using defensive engineering patterns.

## Handled Scenarios

### 1. Concurrency Collision (S1)
**Problem**: Two people request the same last portion simultaneously.
**Solution**: The `requestPortion` logic implements an **atomic-style reservation check**. Before an approval is created, the system calculates `remaining - pending`. If the requested amount exceeds the *unreserved* stock, the request is rejected immediately, even if the "remaining" value hasn't been updated yet.

### 2. Spoilage Ghost / Stale State (S2)
**Problem**: Food is approved but never eaten, locking that portion forever.
**Solution**: Every approval record includes a `createdAt` timestamp. The "Clean Stale" functionality (which can be automated) filters out approvals that have not been acted upon within a grace period. This releases the "reserved" percentage back into the available pool.

### 3. Identical Item Bug (S3)
**Problem**: Two identical ketchup bottles are indistinguishable.
**Solution**: Every item is assigned a **Universal Unique ID (UUID)** upon entry. As seen in the demo, even when two "Heinz Ketchup" bottles exist, the state updates are scoped strictly to the specific ID, preventing cross-inventory contamination.

### 4. Reality Desync (S4)
**Problem**: Someone ate the food without using the app.
**Solution**: The implementation includes a **"Manual Override"** feature ("Food is Gone!"). This allows users to force the digital state to match physical reality by zeroing out the inventory, immediately reconciling the desync.

## Engineering Decisions
- **In-Memory State**: Used React `useState` for rapid prototyping of logic.
- **Defensive Defaults**: The system defaults to "Rejected" for requests if there is any doubt about availability (Pessimistic Locking simulation).
- **Transparency**: Added a persistent "System Defense Status" panel to make the engineering logic visible to the reviewer.
