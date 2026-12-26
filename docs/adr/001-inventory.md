# 001 · Coordinate two apps through one inventory owner

Next.js applications run as separate processes. A module-level map in each process would allow one store to sell stock the editor had already removed. Instead a single local fixture service owns the state and checks the basket when the user submits it.

Use studio and slug together for cache keys. Read the service with no-store, validate the response before updating query state and invalidate the scoped list and detail after a write. The next server render sees the changed stock. Open baskets can still be stale and must handle rejection.

The in-memory owner is disposable. A real system needs authenticated studio membership, durable conditional writes and observable invalidation across replicas.
