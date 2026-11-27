/*
 * AgroCalc — core agronomy formulas.
 * Plain JavaScript, no dependencies. Works in the browser (window.AgroCalc)
 * and in Node.js (module.exports) so the formulas can be tested.
 */
(function (root) {
  "use strict";

  // FAO-56 mid-season crop coefficients (Kc mid), typical values.
  const CROP_KC = {
    wheat: { name: "Wheat", kc: 1.15 },
    maize: { name: "Maize (grain)", kc: 1.2 },
    barley: { name: "Barley", kc: 1.15 },
    potato: { name: "Potato", kc: 1.15 },
    tomato: { name: "Tomato", kc: 1.15 },
    sugarbeet: { name: "Sugar beet", kc: 1.2 },
    sunflower: { name: "Sunflower", kc: 1.1 },
    alfalfa: { name: "Alfalfa", kc: 0.95 },
    olive: { name: "Olive", kc: 0.7 },
    citrus: { name: "Citrus", kc: 0.65 },
  };

  // Common fertilizers: grade as % N - % P2O5 - % K2O.
  const FERTILIZERS = {
    urea: { name: "Urea 46-0-0", n: 46, p: 0, k: 0 },
    an: { name: "Ammonium nitrate 33.5-0-0", n: 33.5, p: 0, k: 0 },
    can: { name: "CAN 27-0-0", n: 27, p: 0, k: 0 },
    dap: { name: "DAP 18-46-0", n: 18, p: 46, k: 0 },
    map: { name: "MAP 11-52-0", n: 11, p: 52, k: 0 },
    tsp: { name: "Triple superphosphate 0-46-0", n: 0, p: 46, k: 0 },
    mop: { name: "Potassium chloride (MOP) 0-0-60", n: 0, p: 0, k: 60 },
    sop: { name: "Potassium sulfate (SOP) 0-0-50", n: 0, p: 0, k: 50 },
    npk15: { name: "NPK 15-15-15", n: 15, p: 15, k: 15 },
    npk20: { name: "NPK 20-10-10", n: 20, p: 10, k: 10 },
  };

  function assertPositive(values) {
    for (const [key, v] of Object.entries(values)) {
      if (typeof v !== "number" || !isFinite(v) || v < 0) {
        throw new Error(`"${key}" must be a number ≥ 0`);
      }
    }
  }

  /**
   * Fertilizer needed to supply a target nutrient rate.
   * @param {object} p
   * @param {number} p.target   Target nutrient rate, kg/ha (of N, P2O5 or K2O)
   * @param {string} p.nutrient "n" | "p" | "k"
   * @param {{n:number,p:number,k:number}} p.grade Fertilizer grade in %
   * @param {number} p.area     Field area, ha
   * @param {number} [p.bagKg=50] Bag size, kg
   */
  function fertilizer({ target, nutrient, grade, area, bagKg = 50 }) {
    assertPositive({ target, area, bagKg });
    const pct = grade[nutrient];
    if (!pct) throw new Error("This fertilizer contains none of the chosen nutrient");
    const productPerHa = (target * 100) / pct; // kg product / ha
    const totalProduct = productPerHa * area;
    return {
      productPerHa,
      totalProduct,
      bags: bagKg > 0 ? Math.ceil(totalProduct / bagKg) : 0,
      supplied: {
        n: (productPerHa * grade.n) / 100,
        p: (productPerHa * grade.p) / 100,
        k: (productPerHa * grade.k) / 100,
      },
    };
  }

  /**
   * Seeding rate from a target plant stand.
   * kg/ha = seeds per m² × TKW (g) / 100
   * @param {number} p.plantsPerM2   Target established plants per m²
   * @param {number} p.tkw           Thousand-kernel weight, g
   * @param {number} p.germination   Germination, %
   * @param {number} p.emergence     Expected field emergence/survival, %
   * @param {number} p.area          Area, ha
   */
  function seedingRate({ plantsPerM2, tkw, germination, emergence, area }) {
    assertPositive({ plantsPerM2, tkw, germination, emergence, area });
    if (germination === 0 || emergence === 0) {
      throw new Error("Germination and emergence must be above 0%");
    }
    const seedsPerM2 = plantsPerM2 / ((germination / 100) * (emergence / 100));
    const kgPerHa = (seedsPerM2 * tkw) / 100;
    return { seedsPerM2, kgPerHa, totalKg: kgPerHa * area };
  }

  /**
   * Irrigation requirement (FAO-56 single crop coefficient approach).
   * ETc = ET0 × Kc ; net = max(0, ETc − effective rain) ; gross = net / efficiency
   * 1 mm over 1 ha = 10 m³
   * @param {number} p.et0        Reference evapotranspiration, mm (for the period)
   * @param {number} p.kc         Crop coefficient
   * @param {number} p.rain       Effective rainfall, mm (same period)
   * @param {number} p.efficiency Irrigation system efficiency, %
   * @param {number} p.area       Area, ha
   */
  function irrigation({ et0, kc, rain, efficiency, area }) {
    assertPositive({ et0, kc, rain, efficiency, area });
    if (efficiency === 0 || efficiency > 100) {
      throw new Error("Efficiency must be between 1 and 100%");
    }
    const etc = et0 * kc;
    const netMm = Math.max(0, etc - rain);
    const grossMm = netMm / (efficiency / 100);
    const m3PerHa = grossMm * 10;
    return { etc, netMm, grossMm, m3PerHa, totalM3: m3PerHa * area };
  }

  /**
   * Cereal yield estimate from yield components.
   * t/ha = ears/m² × grains/ear × TKW (g) / 100 000
   * @param {number} p.earsPerM2
   * @param {number} p.grainsPerEar
   * @param {number} p.tkw     Thousand-kernel weight, g
   * @param {number} p.area    Area, ha
   */
  function yieldEstimate({ earsPerM2, grainsPerEar, tkw, area }) {
    assertPositive({ earsPerM2, grainsPerEar, tkw, area });
    const tPerHa = (earsPerM2 * grainsPerEar * tkw) / 100000;
    return { tPerHa, qxPerHa: tPerHa * 10, totalT: tPerHa * area };
  }

  const AgroCalc = { CROP_KC, FERTILIZERS, fertilizer, seedingRate, irrigation, yieldEstimate };

  if (typeof module !== "undefined" && module.exports) module.exports = AgroCalc;
  else root.AgroCalc = AgroCalc;
})(typeof window !== "undefined" ? window : globalThis);
