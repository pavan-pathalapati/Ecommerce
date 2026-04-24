export const planOptions = [
  {
    id: "balanced",
    name: "Balanced Bowl",
    badge: "Most flexible",
    description: "Chef-balanced bowls for everyday consistency and easy repeat ordering.",
    protein: "26-34g",
    focus: "All-round",
    baseRate: 0,
    tagline: "Balanced for consistency",
    highlights: ["Chef-built menus", "Comfortable calories", "Low-friction repeat plan"]
  },
  {
    id: "high-protein",
    name: "Muscle Masala",
    badge: "Gym favorite",
    description: "Higher-protein pairings with bolder spice and recovery-friendly portions.",
    protein: "32-40g",
    focus: "Strength",
    baseRate: 24,
    tagline: "Higher protein, same South Indian soul",
    highlights: ["Extra protein load", "Great post-workout fit", "Fast repeat behavior"]
  },
  {
    id: "low-carb",
    name: "Low-Carb Tadka",
    badge: "Lean cut",
    description: "Vegetable-heavy bowls with lower carb bases and sharper macro control.",
    protein: "28-35g",
    focus: "Cut phase",
    baseRate: 18,
    tagline: "Trimmed carbs, bold flavor",
    highlights: ["Cauli and greens", "Lighter evening meals", "Weight-loss friendly"]
  },
  {
    id: "vegetarian",
    name: "Veg Power",
    badge: "Plant-forward",
    description: "Paneer, lentils, tofu, and hearty grains for protein-rich vegetarian plans.",
    protein: "24-32g",
    focus: "Veg",
    baseRate: 8,
    tagline: "Plant-based without feeling light",
    highlights: ["Paneer-led hero items", "Budget-friendly margin", "Broad family appeal"]
  },
  {
    id: "custom-macros",
    name: "Custom Macros",
    badge: "Premium",
    description: "Personalized bowl ratios for strict fitness goals and coaching partnerships.",
    protein: "30-45g",
    focus: "Custom",
    baseRate: 32,
    tagline: "Tailored to performance goals",
    highlights: ["Coach-friendly plan", "Premium upsell path", "Macro-led packaging"]
  }
];

export const meals = [
  {
    id: "breakfast",
    name: "Breakfast",
    description: "Egg wraps, idli protein boxes, paneer upma cups.",
    price: 49,
    tag: "Quick start"
  },
  {
    id: "lunch",
    name: "Lunch",
    description: "Hero bowl slot with the strongest protein and volume.",
    price: 82,
    tag: "Core meal"
  },
  {
    id: "dinner",
    name: "Dinner",
    description: "Lighter or recovery-friendly bowls that still feel filling.",
    price: 76,
    tag: "Core meal"
  },
  {
    id: "snack",
    name: "Snack",
    description: "Mini millet cups, yogurt jars, protein laddus, roasted nuts.",
    price: 34,
    tag: "Add-on"
  }
];

export const deliveryDays = [
  { id: "mon", label: "Mon", short: "M" },
  { id: "tue", label: "Tue", short: "T" },
  { id: "wed", label: "Wed", short: "W" },
  { id: "thu", label: "Thu", short: "T" },
  { id: "fri", label: "Fri", short: "F" },
  { id: "sat", label: "Sat", short: "S" },
  { id: "sun", label: "Sun", short: "S" }
];

export const cycles = [
  {
    id: "weekly",
    name: "Weekly",
    weeks: 1,
    discount: 0,
    badge: "Most agile",
    description: "Best for launch testing and low-commitment trials."
  },
  {
    id: "monthly",
    name: "Monthly",
    weeks: 4,
    discount: 0.08,
    badge: "Best seller",
    description: "Healthy habit format with enough runway for retention."
  },
  {
    id: "quarterly",
    name: "Quarterly",
    weeks: 12,
    discount: 0.14,
    badge: "Growth mode",
    description: "Ideal for subscriptions, coach referrals, and gym tie-ups."
  }
];

export function getPlan(id) {
  return planOptions.find((plan) => plan.id === id) ?? planOptions[0];
}

export function getCycle(id) {
  return cycles.find((cycle) => cycle.id === id) ?? cycles[0];
}

export function calculatePricing(selectedPlan, selectedMeals, selectedDays, selectedCycle) {
  const plan = getPlan(selectedPlan);
  const cycle = getCycle(selectedCycle);
  const mealTotal = meals
    .filter((meal) => selectedMeals.has(meal.id))
    .reduce((sum, meal) => sum + meal.price, 0);
  const perDay = mealTotal + plan.baseRate + 58;
  const activeDays = selectedDays.size;
  const baseTotal = perDay * activeDays * cycle.weeks;
  const discountValue = baseTotal * cycle.discount;
  const total = baseTotal - discountValue;

  return {
    perDay,
    activeDays,
    total,
    discountValue
  };
}
