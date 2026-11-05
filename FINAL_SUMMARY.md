<<<<<<< HEAD
## SSE Chat Streaming Backend Implementation Summary

### src/services/limits.js - Credit Deduction Logic (Complete)
- **Atomic transactions** (`BEGIN...COMMIT`) with `SELECT ... FOR UPDATE` to prevent race conditions
- `deductDynamicCredits(userId, amount)` - Deducts credits atomically, never allows negative balance
- `consumeQuota(userId, actionType)` - Middleware-compatible quota consumption
- `ACTION_COSTS`: text=15, image=35 credits
- `PLAN_BASE_QUOTA`: daily quotas per plan (free=1000, basic=5000, pro=30000, etc.)
- `getCurrentBalance(userId)` - Retrieves current user credits

### src/routes/chat.js - SSE Streaming Endpoint (Modified)
**Endpoint:** `GET /api/chat/stream`

**SSE Events Emitted:**
- `out_of_credits` - `{ ok: false, message, code: 'INSUFFICIENT_CREDITS' }`
- `cost_summary` - `{ ok: true, cost: { baseCost, imageCost, pdfCost, totalCost, remainingCredits } }`
- `balance` - `{ ok: true, balance: <number> }` (real-time updates)
- `streaming_started` - `{ ok: true }`

**SSE Headers:**
- `Content-Type: text/event-stream`
- `Cache-Control: no-cache`
- `Connection: keep-alive` (connection stays open)

**Deduction Flow:**
1. Base cost: 15 (text) or 30 (coder)
2. If image message: +25 credits
3. If PDF pages: +10 × pages credits
4. Emit `cost_summary` with full breakdown
5. Keep SSE connection open for `out_of_credits` events

**Frontend can now:**
- Listen for `out_of_credits` to update `id="page-credits-val"` sidebar balance
- Trigger cost toast notifications on `cost_summary` events
=======
## SSE Chat Streaming Backend Implementation Summary

### src/services/limits.js - Credit Deduction Logic (Complete)
- **Atomic transactions** (`BEGIN...COMMIT`) with `SELECT ... FOR UPDATE` to prevent race conditions
- `deductDynamicCredits(userId, amount)` - Deducts credits atomically, never allows negative balance
- `consumeQuota(userId, actionType)` - Middleware-compatible quota consumption
- `ACTION_COSTS`: text=15, image=35 credits
- `PLAN_BASE_QUOTA`: daily quotas per plan (free=1000, basic=5000, pro=30000, etc.)
- `getCurrentBalance(userId)` - Retrieves current user credits

### src/routes/chat.js - SSE Streaming Endpoint (Modified)
**Endpoint:** `GET /api/chat/stream`

**SSE Events Emitted:**
- `out_of_credits` - `{ ok: false, message, code: 'INSUFFICIENT_CREDITS' }`
- `cost_summary` - `{ ok: true, cost: { baseCost, imageCost, pdfCost, totalCost, remainingCredits } }`
- `balance` - `{ ok: true, balance: <number> }` (real-time updates)
- `streaming_started` - `{ ok: true }`

**SSE Headers:**
- `Content-Type: text/event-stream`
- `Cache-Control: no-cache`
- `Connection: keep-alive` (connection stays open)

**Deduction Flow:**
1. Base cost: 15 (text) or 30 (coder)
2. If image message: +25 credits
3. If PDF pages: +10 × pages credits
4. Emit `cost_summary` with full breakdown
5. Keep SSE connection open for `out_of_credits` events

**Frontend can now:**
- Listen for `out_of_credits` to update `id="page-credits-val"` sidebar balance
- Trigger cost toast notifications on `cost_summary` events
>>>>>>> 12facd91 (BACK TOTO)
- Maintain open connection for real-time balance updates during chat