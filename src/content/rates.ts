/**
 * Every number the quote engine uses. Edit here, nothing else.
 *
 * Calibration: the business targets households earning around
 * `targetHouseholdIncome`. A job is only worth both sides' time when it is at
 * least `minimumJobShareOfIncome` of that income (1% = $1,625), so every
 * quote is floored at that amount. A typical single-story install lands
 * around 1.5–2% and a large two-story display around 3–4%.
 *
 * All prices are per season and include the seasonal rental of the lights;
 * the customer never owns the product.
 */
export const rates = {
  targetHouseholdIncome: 162_500,
  minimumJobShareOfIncome: 0.01,

  lights: {
    /** Commercial C9 LED roofline, per linear foot per season. */
    c9PerFt: 6.0,
    /** Extra per roof peak, gable or dormer (extra cuts, clips and ladder moves). */
    perPeak: 18,
    /** Roof type multipliers applied to the roofline rental and labor. */
    roofMultiplier: {
      shingle: 1.0,
      "barrel tile": 1.15,
      "flat tile": 1.1,
      metal: 1.1,
      flat: 1.05,
    },
    /** Spiral trunk wraps, per palm, by height. */
    palm: { small: 95, medium: 140, tall: 210 },
    /** Canopy and branch wraps on oaks, ficus, mahogany. */
    treeCanopy: 185,
    /** Pre-lit wreaths. Small = 24–36 in, large = 48 in and up. */
    wreath: { small: 95, large: 185 },
    /** Lit garland on columns, railings, doorways, per linear foot. */
    garlandPerFt: 9.5,
    /** Pathway and driveway stakes, each. */
    pathwayStake: 9,
    /** Net lights on hedges, per linear foot of hedge. */
    hedgePerFt: 8,
    /** Mega trees built from light strands, by height. */
    megaTree: { none: 0, "12 ft": 650, "16 ft": 950, "20 ft": 1350 },
    /** Lit archway over a driveway or walkway, each. */
    archway: 275,
  },

  hardware: {
    /** Roof clips matched to the roof type, per linear foot. */
    clipsPerFt: 0.85,
    /** Outdoor cords, splitters and weatherproof connections. */
    cordsBase: 45,
    cordsPerFt: 0.2,
    /** Dusk-to-dawn timer, or app-controlled smart controller. */
    timer: 35,
    smartController: 145,
  },

  labor: {
    /** Two-person crew, per crew hour. */
    crewHourly: 85,
    minimumInstallHours: 2,
    /** Linear feet of roofline a crew installs per hour on a single story. */
    rooflineFtPerHour: 45,
    hoursPerPeak: 0.2,
    hoursPerPalm: { small: 0.5, medium: 0.75, tall: 1.25 },
    hoursPerTree: 1,
    hoursPerWreath: 0.25,
    garlandFtPerHour: 30,
    hoursPerStake: 0.05,
    hedgeFtPerHour: 40,
    hoursPerMegaTree: { none: 0, "12 ft": 3, "16 ft": 4, "20 ft": 5 },
    hoursPerArchway: 1,
    /** Multiplier on all roofline hours by number of stories. */
    storyMultiplier: { 1: 1.0, 2: 1.35, 3: 1.7 },
    /** Takedown in January, as a share of install hours. */
    takedownShare: 0.5,
  },

  equipment: {
    /** Ladders, roof hooks, harnesses and fall protection, per visit (install + takedown = 2 visits). */
    laddersPerVisit: 65,
    /** Towable lift rental, per visit, when the job needs one. */
    liftPerVisit: 395,
    /** Height above which a palm needs a lift. */
    liftRequiredForTallPalms: true,
    /** Two-story tile roofs need a lift; shingle two-story is done from ladders. */
    liftRequiredForTwoStoryTile: true,
    liftRequiredFromStories: 3,
  },

  service: {
    /** Labeled, climate-controlled storage until next season, as a share of the lights rental. */
    storageShareOfLights: 0.06,
    storageMinimum: 45,
    /** Free-repair guarantee all season, as a share of the lights rental. */
    repairGuaranteeShareOfLights: 0.08,
  },

  fees: {
    /** Truck, fuel and travel by county. */
    travelByCounty: { "Miami-Dade": 65, Broward: 45, "Palm Beach": 65 },
    /** Insurance, permits and overhead, as a share of labor + equipment. */
    insuranceShareOfLaborEquipment: 0.04,
    /** Rush fee when install is needed within 7 days, as a share of the subtotal. */
    rushShare: 0.15,
  },

  tax: {
    /**
     * Florida charges sales tax on rentals of tangible property (the lights
     * and hardware), generally not on installation labor. Rates are state 6%
     * plus the county surtax. Confirm with your accountant.
     */
    byCounty: { "Miami-Dade": 0.07, Broward: 0.07, "Palm Beach": 0.07 },
  },

  terms: {
    depositShare: 0.5,
    quoteValidDays: 14,
  },
} as const;

export type RoofType = keyof typeof rates.lights.roofMultiplier;
export type County = keyof typeof rates.fees.travelByCounty;
export type MegaTreeSize = keyof typeof rates.lights.megaTree;
export type Stories = 1 | 2 | 3;
