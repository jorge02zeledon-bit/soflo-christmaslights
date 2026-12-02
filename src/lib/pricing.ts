import { rates, type County, type MegaTreeSize, type RoofType, type Stories } from "@/content/rates";

export type QuoteInputs = {
  county: County;
  stories: Stories;
  roofType: RoofType;
  rooflineFrontFt: number;
  rooflineSidesFt: number;
  rooflineBackFt: number;
  peaks: number;
  bulbColor: string;
  palmsSmall: number;
  palmsMedium: number;
  palmsTall: number;
  trees: number;
  wreathsSmall: number;
  wreathsLarge: number;
  garlandFt: number;
  pathwayStakes: number;
  hedgeFt: number;
  megaTree: MegaTreeSize;
  archways: number;
  smartController: boolean;
  /** January takedown add-on. Off means the customer takes the lights down and we collect the bins. */
  takedown: boolean;
  rush: boolean;
  discountPercent: number;
  /** Owner override of the final season total, tax included. 0 means no override. */
  priceOverride: number;
};

export const defaultInputs: QuoteInputs = {
  county: "Broward",
  stories: 1,
  roofType: "barrel tile",
  rooflineFrontFt: 0,
  rooflineSidesFt: 0,
  rooflineBackFt: 0,
  peaks: 0,
  bulbColor: "Warm white",
  palmsSmall: 0,
  palmsMedium: 0,
  palmsTall: 0,
  trees: 0,
  wreathsSmall: 0,
  wreathsLarge: 0,
  garlandFt: 0,
  pathwayStakes: 0,
  hedgeFt: 0,
  megaTree: "none",
  archways: 0,
  smartController: false,
  takedown: true,
  rush: false,
  discountPercent: 0,
  priceOverride: 0,
};

export type QuoteLine = {
  label: string;
  detail: string;
  amount: number;
};

export type QuoteCategory = {
  key: "lights" | "hardware" | "labor" | "equipment" | "service" | "fees";
  title: string;
  description: string;
  lines: QuoteLine[];
  subtotal: number;
};

export type QuoteBreakdown = {
  categories: QuoteCategory[];
  subtotal: number;
  minimumAdjustment: number;
  discount: number;
  rush: number;
  taxableAmount: number;
  tax: number;
  /** The total the engine computed before any owner override. */
  computedTotal: number;
  /** Owner override minus computed total; negative when the owner charges less. 0 when no override. */
  courtesyAdjustment: number;
  total: number;
  deposit: number;
  balance: number;
  installHours: number;
  liftRequired: boolean;
  /** Total as a share of the target household income. Owner-only metric. */
  shareOfTargetIncome: number;
};

const r2 = (n: number) => Math.round(n * 100) / 100;
const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

export function computeQuote(input: QuoteInputs): QuoteBreakdown {
  const i = sanitize(input);
  const roofMult = rates.lights.roofMultiplier[i.roofType];
  const storyMult = rates.labor.storyMultiplier[i.stories];
  const rooflineFt = i.rooflineFrontFt + i.rooflineSidesFt + i.rooflineBackFt;
  const wreaths = i.wreathsSmall + i.wreathsLarge;

  /* ---------------- Lights (seasonal rental) ---------------- */
  const lights: QuoteLine[] = [];
  if (rooflineFt > 0) {
    lights.push({
      label: `C9 LED roofline, ${i.bulbColor.toLowerCase()}`,
      detail: `${rooflineFt} linear ft × ${money(rates.lights.c9PerFt)}/ft on ${i.roofType}${roofMult !== 1 ? ` (×${roofMult})` : ""}`,
      amount: rooflineFt * rates.lights.c9PerFt * roofMult,
    });
  }
  if (i.peaks > 0) lights.push({ label: "Peaks, gables & dormers", detail: `${i.peaks} × ${money(rates.lights.perPeak)} extra cuts and clips`, amount: i.peaks * rates.lights.perPeak });
  if (i.palmsSmall > 0) lights.push({ label: "Palm trunk wraps, under 15 ft", detail: `${i.palmsSmall} × ${money(rates.lights.palm.small)}`, amount: i.palmsSmall * rates.lights.palm.small });
  if (i.palmsMedium > 0) lights.push({ label: "Palm trunk wraps, 15–25 ft", detail: `${i.palmsMedium} × ${money(rates.lights.palm.medium)}`, amount: i.palmsMedium * rates.lights.palm.medium });
  if (i.palmsTall > 0) lights.push({ label: "Palm trunk wraps, over 25 ft", detail: `${i.palmsTall} × ${money(rates.lights.palm.tall)} (lift required)`, amount: i.palmsTall * rates.lights.palm.tall });
  if (i.trees > 0) lights.push({ label: "Tree canopy wraps", detail: `${i.trees} × ${money(rates.lights.treeCanopy)}`, amount: i.trees * rates.lights.treeCanopy });
  if (i.wreathsSmall > 0) lights.push({ label: "Lit wreaths, 24–36 in", detail: `${i.wreathsSmall} × ${money(rates.lights.wreath.small)}`, amount: i.wreathsSmall * rates.lights.wreath.small });
  if (i.wreathsLarge > 0) lights.push({ label: "Lit wreaths, 48 in and up", detail: `${i.wreathsLarge} × ${money(rates.lights.wreath.large)}`, amount: i.wreathsLarge * rates.lights.wreath.large });
  if (i.garlandFt > 0) lights.push({ label: "Lit garland", detail: `${i.garlandFt} ft × ${money(rates.lights.garlandPerFt)}/ft`, amount: i.garlandFt * rates.lights.garlandPerFt });
  if (i.pathwayStakes > 0) lights.push({ label: "Pathway & driveway stakes", detail: `${i.pathwayStakes} × ${money(rates.lights.pathwayStake)}`, amount: i.pathwayStakes * rates.lights.pathwayStake });
  if (i.hedgeFt > 0) lights.push({ label: "Hedge net lighting", detail: `${i.hedgeFt} ft × ${money(rates.lights.hedgePerFt)}/ft`, amount: i.hedgeFt * rates.lights.hedgePerFt });
  if (i.megaTree !== "none") lights.push({ label: `Mega tree, ${i.megaTree}`, detail: "Built from LED strands with topper and ballast", amount: rates.lights.megaTree[i.megaTree] });
  if (i.archways > 0) lights.push({ label: "Lit archways", detail: `${i.archways} × ${money(rates.lights.archway)}`, amount: i.archways * rates.lights.archway });

  /* ---------------- Hardware & controls ---------------- */
  const hardware: QuoteLine[] = [];
  if (rooflineFt > 0) hardware.push({ label: `Roof clips for ${i.roofType}`, detail: `${rooflineFt} ft × ${money(rates.hardware.clipsPerFt)}/ft, no nails or screws`, amount: rooflineFt * rates.hardware.clipsPerFt });
  hardware.push({ label: "Outdoor cords, splitters & weatherproof connections", detail: `${money(rates.hardware.cordsBase)} base + ${rooflineFt} ft × ${money(rates.hardware.cordsPerFt)}`, amount: rates.hardware.cordsBase + rooflineFt * rates.hardware.cordsPerFt });
  hardware.push(
    i.smartController
      ? { label: "Smart controller with phone app", detail: "Schedules, dimming and on/off from anywhere", amount: rates.hardware.smartController }
      : { label: "Dusk-to-dawn timer", detail: "Set once, lights handle themselves", amount: rates.hardware.timer },
  );

  /* ---------------- Installation labor ---------------- */
  const rooflineHours = (rooflineFt / rates.labor.rooflineFtPerHour + i.peaks * rates.labor.hoursPerPeak) * storyMult * roofMult;
  const groundHours =
    i.palmsSmall * rates.labor.hoursPerPalm.small +
    i.palmsMedium * rates.labor.hoursPerPalm.medium +
    i.palmsTall * rates.labor.hoursPerPalm.tall +
    i.trees * rates.labor.hoursPerTree +
    wreaths * rates.labor.hoursPerWreath +
    i.garlandFt / rates.labor.garlandFtPerHour +
    i.pathwayStakes * rates.labor.hoursPerStake +
    i.hedgeFt / rates.labor.hedgeFtPerHour +
    rates.labor.hoursPerMegaTree[i.megaTree] +
    i.archways * rates.labor.hoursPerArchway;
  const installHours = Math.max(rates.labor.minimumInstallHours, r2(rooflineHours + groundHours));
  // Older saved quotes have no takedown flag; they were priced with takedown.
  const takedown = i.takedown !== false;
  const visits = takedown ? 2 : 1;
  const visitsLabel = takedown ? "2 visits" : "1 visit";
  const takedownHours = r2(installHours * rates.labor.takedownShare);
  const labor: QuoteLine[] = [
    {
      label: "Installation, two-person insured crew",
      detail: `${installHours} crew hours × ${money(rates.labor.crewHourly)}/hr, tested after dark`,
      amount: installHours * rates.labor.crewHourly,
    },
  ];
  if (takedown) {
    labor.push({
      label: "January takedown (add-on)",
      detail: `${takedownHours} crew hours × ${money(rates.labor.crewHourly)}/hr, scheduled around you`,
      amount: takedownHours * rates.labor.crewHourly,
    });
  }

  /* ---------------- Equipment & access ---------------- */
  const liftRequired =
    (rates.equipment.liftRequiredForTallPalms && i.palmsTall > 0) ||
    i.stories >= rates.equipment.liftRequiredFromStories ||
    (rates.equipment.liftRequiredForTwoStoryTile && i.stories === 2 && i.roofType.includes("tile") && rooflineFt > 0);
  const equipment: QuoteLine[] = [
    {
      label: "Ladders, roof hooks & fall protection",
      detail: `${visitsLabel} × ${money(rates.equipment.laddersPerVisit)}${takedown ? " (install and takedown)" : ""}`,
      amount: visits * rates.equipment.laddersPerVisit,
    },
  ];
  if (liftRequired) {
    equipment.push({
      label: "Towable lift rental",
      detail: `${visitsLabel} × ${money(rates.equipment.liftPerVisit)}, needed for ${i.stories >= 3 ? "three stories" : i.palmsTall > 0 ? "palms over 25 ft" : "a two-story tile roof"}`,
      amount: visits * rates.equipment.liftPerVisit,
    });
  }

  /* ---------------- Storage & service ---------------- */
  const lightsSubtotal = sum(lights);
  const service: QuoteLine[] = [
    {
      label: "Off-season storage",
      detail: takedown ? "Labeled and stored in climate control until next season" : "You take the lights down in January; we collect the labeled bins and store them",
      amount: Math.max(rates.service.storageMinimum, lightsSubtotal * rates.service.storageShareOfLights),
    },
    {
      label: "In-season service plan",
      detail: "A dark bulb or section fixed on a service visit within 3 business days, no extra charge",
      amount: lightsSubtotal * rates.service.repairGuaranteeShareOfLights,
    },
  ];

  /* ---------------- Travel & fees ---------------- */
  const laborSubtotal = sum(labor);
  const equipmentSubtotal = sum(equipment);
  const fees: QuoteLine[] = [
    { label: `Truck, fuel & travel, ${i.county}`, detail: takedown ? "Both visits" : "Install visit", amount: rates.fees.travelByCounty[i.county] },
    {
      label: "Insurance, permits & overhead",
      detail: `${Math.round(rates.fees.insuranceShareOfLaborEquipment * 100)}% of labor and equipment`,
      amount: (laborSubtotal + equipmentSubtotal) * rates.fees.insuranceShareOfLaborEquipment,
    },
  ];

  const rawCategories: QuoteCategory[] = [
    { key: "lights", title: "Lights (seasonal rental)", description: "Commercial-grade LEDs we own, cut to your home and maintained all season.", lines: lights, subtotal: lightsSubtotal },
    { key: "hardware", title: "Hardware & controls", description: "Clips matched to your roof, weatherproof cords and the timer or controller.", lines: hardware, subtotal: sum(hardware) },
    { key: "labor", title: takedown ? "Installation & takedown labor" : "Installation labor", description: takedown ? "Insured two-person crew. Install tested after dark; takedown in January." : "Insured two-person crew, install tested after dark. January takedown not included.", lines: labor, subtotal: laborSubtotal },
    { key: "equipment", title: "Equipment & access", description: "Ladders, safety gear and, when the property needs it, a lift.", lines: equipment, subtotal: equipmentSubtotal },
    { key: "service", title: "Storage & in-season service", description: "Your lights stored for next year, and a service visit if anything goes dark.", lines: service, subtotal: sum(service) },
    { key: "fees", title: "Travel & fees", description: "Fuel, travel, insurance and permits.", lines: fees, subtotal: sum(fees) },
  ];
  const categories: QuoteCategory[] = rawCategories.map((c) => ({ ...c, subtotal: r2(c.subtotal), lines: c.lines.map((l) => ({ ...l, amount: r2(l.amount) })) }));

  const rawSubtotal = r2(categories.reduce((a, c) => a + c.subtotal, 0));
  const minimum = rates.targetHouseholdIncome * rates.minimumJobShareOfIncome;
  const minimumAdjustment = rawSubtotal > 0 && rawSubtotal < minimum ? r2(minimum - rawSubtotal) : 0;
  const subtotal = r2(rawSubtotal + minimumAdjustment);
  const discount = r2(subtotal * (i.discountPercent / 100));
  const rush = i.rush ? r2((subtotal - discount) * rates.fees.rushShare) : 0;
  const taxableAmount = r2((categories[0].subtotal + categories[1].subtotal) * (1 - i.discountPercent / 100));
  const tax = r2(taxableAmount * rates.tax.byCounty[i.county]);
  const computedTotal = r2(subtotal - discount + rush + tax);
  const courtesyAdjustment = i.priceOverride > 0 ? r2(i.priceOverride - computedTotal) : 0;
  const total = r2(computedTotal + courtesyAdjustment);
  const deposit = r2(total * rates.terms.depositShare);

  return {
    categories,
    subtotal,
    minimumAdjustment,
    discount,
    rush,
    taxableAmount,
    tax,
    computedTotal,
    courtesyAdjustment,
    total,
    deposit,
    balance: r2(total - deposit),
    installHours,
    liftRequired,
    shareOfTargetIncome: total / rates.targetHouseholdIncome,
  };
}

function sum(lines: QuoteLine[]) {
  return lines.reduce((a, l) => a + l.amount, 0);
}

function num(v: unknown, max = 100000) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.min(n, max) : 0;
}

/** Coerce anything shaped like QuoteInputs (form data, JSON) into safe values. */
export function sanitize(raw: Partial<QuoteInputs> | Record<string, unknown>): QuoteInputs {
  const x = raw as Record<string, unknown>;
  const county = (Object.keys(rates.fees.travelByCounty) as County[]).includes(x.county as County) ? (x.county as County) : defaultInputs.county;
  const roofType = (Object.keys(rates.lights.roofMultiplier) as RoofType[]).includes(x.roofType as RoofType) ? (x.roofType as RoofType) : defaultInputs.roofType;
  const megaTree = (Object.keys(rates.lights.megaTree) as MegaTreeSize[]).includes(x.megaTree as MegaTreeSize) ? (x.megaTree as MegaTreeSize) : "none";
  const storiesN = Number(x.stories);
  const stories: Stories = storiesN >= 3 ? 3 : storiesN === 2 ? 2 : 1;
  return {
    county,
    stories,
    roofType,
    rooflineFrontFt: Math.round(num(x.rooflineFrontFt, 5000)),
    rooflineSidesFt: Math.round(num(x.rooflineSidesFt, 5000)),
    rooflineBackFt: Math.round(num(x.rooflineBackFt, 5000)),
    peaks: Math.round(num(x.peaks, 100)),
    bulbColor: typeof x.bulbColor === "string" && x.bulbColor.trim() ? x.bulbColor.trim().slice(0, 40) : defaultInputs.bulbColor,
    palmsSmall: Math.round(num(x.palmsSmall, 200)),
    palmsMedium: Math.round(num(x.palmsMedium, 200)),
    palmsTall: Math.round(num(x.palmsTall, 200)),
    trees: Math.round(num(x.trees, 100)),
    wreathsSmall: Math.round(num(x.wreathsSmall, 50)),
    wreathsLarge: Math.round(num(x.wreathsLarge, 50)),
    garlandFt: Math.round(num(x.garlandFt, 2000)),
    pathwayStakes: Math.round(num(x.pathwayStakes, 500)),
    hedgeFt: Math.round(num(x.hedgeFt, 2000)),
    megaTree,
    archways: Math.round(num(x.archways, 20)),
    smartController: x.smartController === true || x.smartController === "on" || x.smartController === "true",
    // Defaults to true so quotes saved before the add-on existed keep their takedown.
    takedown: !(x.takedown === false || x.takedown === "false" || x.takedown === "off"),
    rush: x.rush === true || x.rush === "on" || x.rush === "true",
    discountPercent: Math.min(50, num(x.discountPercent, 50)),
    priceOverride: r2(num(x.priceOverride, 1_000_000)),
  };
}

export const formatMoney = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
