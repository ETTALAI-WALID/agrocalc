// Run with: node test.js
const assert = require("assert");
const A = require("./calc.js");

const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≠ ${b}`);

// Fertilizer: 120 kg N/ha with urea (46% N) → 260.87 kg/ha
let r = A.fertilizer({ target: 120, nutrient: "n", grade: A.FERTILIZERS.urea, area: 10, bagKg: 50 });
close(r.productPerHa, 260.8695652);
assert.strictEqual(r.bags, 53);

// DAP for 92 kg P2O5 → 200 kg/ha, also supplies 36 kg N
r = A.fertilizer({ target: 92, nutrient: "p", grade: A.FERTILIZERS.dap, area: 1 });
close(r.productPerHa, 200);
close(r.supplied.n, 36);

// Seeding: 250 plants/m², TKW 45 g, 95% germ, 85% emergence
r = A.seedingRate({ plantsPerM2: 250, tkw: 45, germination: 95, emergence: 85, area: 1 });
close(r.kgPerHa, (250 / (0.95 * 0.85)) * 45 / 100);

// Irrigation: ET0 35 mm, Kc 1.15, rain 5 mm, 85% efficiency
r = A.irrigation({ et0: 35, kc: 1.15, rain: 5, efficiency: 85, area: 2 });
close(r.etc, 40.25);
close(r.netMm, 35.25);
close(r.m3PerHa, (35.25 / 0.85) * 10);

// Rain larger than demand → no irrigation
r = A.irrigation({ et0: 10, kc: 1, rain: 30, efficiency: 80, area: 1 });
close(r.grossMm, 0);

// Yield: 550 ears × 40 grains × 42 g → 9.24 t/ha
r = A.yieldEstimate({ earsPerM2: 550, grainsPerEar: 40, tkw: 42, area: 1 });
close(r.tPerHa, 9.24);

// Errors
assert.throws(() => A.fertilizer({ target: 50, nutrient: "k", grade: A.FERTILIZERS.urea, area: 1 }));
assert.throws(() => A.seedingRate({ plantsPerM2: 100, tkw: 40, germination: 0, emergence: 80, area: 1 }));

console.log("✅ All tests passed");
