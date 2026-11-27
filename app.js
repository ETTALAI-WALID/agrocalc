/* AgroCalc — user interface wiring. */
(function () {
  "use strict";
  const A = window.AgroCalc;

  const fmt = (x, d = 1) =>
    Number(x).toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d });

  const num = (form, name) => parseFloat(form.elements[name].value);

  function show(id, rows) {
    document.getElementById(id).innerHTML = rows
      .map(([label, value, strong]) =>
        `<div class="item${strong ? " main" : ""}"><span>${label}</span><b>${value}</b></div>`)
      .join("");
  }

  function showError(id, err) {
    document.getElementById(id).innerHTML = `<div class="error">⚠ ${err.message}</div>`;
  }

  // Fill select menus
  const fertSelect = document.getElementById("fertSelect");
  for (const [key, f] of Object.entries(A.FERTILIZERS)) fertSelect.add(new Option(f.name, key));
  fertSelect.add(new Option("Custom grade…", "custom"));

  const cropSelect = document.getElementById("cropSelect");
  for (const [key, c] of Object.entries(A.CROP_KC)) cropSelect.add(new Option(`${c.name} (Kc ${c.kc})`, key));

  const calculators = {
    fert(form) {
      const key = form.elements.fertilizer.value;
      document.getElementById("customGrade").hidden = key !== "custom";
      const grade = key === "custom"
        ? { n: num(form, "gn"), p: num(form, "gp"), k: num(form, "gk") }
        : A.FERTILIZERS[key];
      const r = A.fertilizer({
        target: num(form, "target"),
        nutrient: form.elements.nutrient.value,
        grade,
        area: num(form, "area"),
        bagKg: num(form, "bag"),
      });
      show("fert-result", [
        ["Product per hectare", `${fmt(r.productPerHa)} kg/ha`, true],
        ["Total product", `${fmt(r.totalProduct)} kg`],
        ["Bags needed", `${r.bags}`],
        ["Nutrients supplied", `N ${fmt(r.supplied.n)} · P₂O₅ ${fmt(r.supplied.p)} · K₂O ${fmt(r.supplied.k)} kg/ha`],
      ]);
    },
    seed(form) {
      const r = A.seedingRate({
        plantsPerM2: num(form, "plants"),
        tkw: num(form, "tkw"),
        germination: num(form, "germ"),
        emergence: num(form, "emerg"),
        area: num(form, "area"),
      });
      show("seed-result", [
        ["Seeding rate", `${fmt(r.kgPerHa)} kg/ha`, true],
        ["Seeds to sow", `${fmt(r.seedsPerM2, 0)} seeds/m²`],
        ["Total seed", `${fmt(r.totalKg)} kg`],
      ]);
    },
    irr(form) {
      const r = A.irrigation({
        et0: num(form, "et0"),
        kc: num(form, "kc"),
        rain: num(form, "rain"),
        efficiency: num(form, "eff"),
        area: num(form, "area"),
      });
      show("irr-result", [
        ["Gross irrigation", `${fmt(r.grossMm)} mm`, true],
        ["Crop ET (ETc)", `${fmt(r.etc)} mm`],
        ["Net requirement", `${fmt(r.netMm)} mm`],
        ["Water volume", `${fmt(r.m3PerHa, 0)} m³/ha · ${fmt(r.totalM3, 0)} m³ total`],
      ]);
    },
    yield(form) {
      const r = A.yieldEstimate({
        earsPerM2: num(form, "ears"),
        grainsPerEar: num(form, "grains"),
        tkw: num(form, "tkw"),
        area: num(form, "area"),
      });
      show("yield-result", [
        ["Estimated yield", `${fmt(r.tPerHa, 2)} t/ha`, true],
        ["In quintals", `${fmt(r.qxPerHa)} q/ha`],
        ["Total harvest", `${fmt(r.totalT, 1)} t`],
      ]);
    },
  };

  document.querySelectorAll("form[data-calc]").forEach((form) => {
    const name = form.dataset.calc;
    const run = () => {
      try { calculators[name](form); }
      catch (e) { showError(`${name}-result`, e); }
    };
    form.addEventListener("input", run);
    form.addEventListener("submit", (e) => e.preventDefault());
    run();
  });

  // Crop choice updates Kc
  cropSelect.addEventListener("change", () => {
    const form = cropSelect.form;
    form.elements.kc.value = A.CROP_KC[cropSelect.value].kc;
    form.dispatchEvent(new Event("input"));
  });

  // Tabs
  document.querySelectorAll(".tab").forEach((btn) =>
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab, .panel").forEach((el) => el.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
    })
  );
})();
