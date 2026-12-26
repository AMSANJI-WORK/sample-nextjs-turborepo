const r = await fetch("http://127.0.0.1:3102/reset", { method: "POST" });
if (!r.ok) throw Error("Reset failed");
console.log("Inventory reset. Refresh pages and clear any local baskets.");
