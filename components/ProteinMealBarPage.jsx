"use client";

import { useMemo, useState } from "react";
import {
  calculatePricing,
  cycles,
  deliveryDays,
  getCycle,
  getPlan,
  meals,
  planOptions
} from "../lib/planData";

const defaultMealSelection = ["lunch", "dinner"];
const defaultDaySelection = ["mon", "tue", "wed", "thu", "fri"];

const initialFormState = {
  name: "",
  email: "",
  phone: "",
  city: "Tirupati",
  notes: ""
};

function buildSelectionSummary(selectedPlan, selectedMeals, selectedDays, selectedCycle) {
  const plan = getPlan(selectedPlan);
  const cycle = getCycle(selectedCycle);
  const pricing = calculatePricing(selectedPlan, selectedMeals, selectedDays, selectedCycle);

  return {
    plan: plan.name,
    meals: meals.filter((meal) => selectedMeals.has(meal.id)).map((meal) => meal.name),
    days: deliveryDays.filter((day) => selectedDays.has(day.id)).map((day) => day.label),
    cycle: cycle.name,
    perDay: pricing.perDay,
    total: pricing.total
  };
}

export default function ProteinMealBarPage() {
  const [selectedPlan, setSelectedPlan] = useState("balanced");
  const [selectedMeals, setSelectedMeals] = useState(new Set(defaultMealSelection));
  const [selectedDays, setSelectedDays] = useState(new Set(defaultDaySelection));
  const [selectedCycle, setSelectedCycle] = useState("monthly");
  const [feedback, setFeedback] = useState("Select at least two meals, with lunch or dinner included.");
  const [formState, setFormState] = useState(initialFormState);
  const [submitState, setSubmitState] = useState({
    status: "idle",
    message: "Founder-list spots are tied to the plan summary on the right."
  });

  const pricing = useMemo(
    () => calculatePricing(selectedPlan, selectedMeals, selectedDays, selectedCycle),
    [selectedPlan, selectedMeals, selectedDays, selectedCycle]
  );

  const selectedPlanData = useMemo(() => getPlan(selectedPlan), [selectedPlan]);
  const selectedCycleData = useMemo(() => getCycle(selectedCycle), [selectedCycle]);
  const selectedMealData = useMemo(
    () => meals.filter((meal) => selectedMeals.has(meal.id)),
    [selectedMeals]
  );

  const selectedDayData = useMemo(
    () => deliveryDays.filter((day) => selectedDays.has(day.id)),
    [selectedDays]
  );

  function handleMealToggle(mealId) {
    const nextSelection = new Set(selectedMeals);

    if (nextSelection.has(mealId)) {
      nextSelection.delete(mealId);
    } else {
      nextSelection.add(mealId);
    }

    const validCount = nextSelection.size >= 2;
    const hasCoreMeal = nextSelection.has("lunch") || nextSelection.has("dinner");

    if (!validCount || !hasCoreMeal) {
      setFeedback("Select at least two meals and keep lunch or dinner active.");
      return;
    }

    setSelectedMeals(nextSelection);
    setFeedback("Meal rhythm updated.");
  }

  function handleDayToggle(dayId) {
    const nextSelection = new Set(selectedDays);

    if (nextSelection.has(dayId)) {
      if (nextSelection.size === 5) {
        setFeedback("Keep at least five delivery days active.");
        return;
      }

      nextSelection.delete(dayId);
    } else {
      nextSelection.add(dayId);
    }

    setSelectedDays(nextSelection);
    setFeedback("Delivery days updated.");
  }

  function handleFieldChange(event) {
    const { name, value } = event.target;

    setFormState((current) => ({
      ...current,
      [name]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitState({
      status: "loading",
      message: "Saving your founder-list entry..."
    });

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...formState,
          selection: buildSelectionSummary(
            selectedPlan,
            selectedMeals,
            selectedDays,
            selectedCycle
          )
        })
      });

      const result = await response.json();

      if (!response.ok) {
        setSubmitState({
          status: "error",
          message: result.error ?? "Something went wrong while saving your entry."
        });
        return;
      }

      setSubmitState({
        status: "success",
        message: result.message
      });

      setFormState(initialFormState);
    } catch (error) {
      setSubmitState({
        status: "error",
        message: "The form could not reach the waitlist endpoint."
      });
    }
  }

  return (
    <div className="page-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Protein Meal Bar home">
          <span className="brand__mark">PB</span>
          <span className="brand__wording">
            <strong>Protein Meal Bar</strong>
            <small>South Indian bowls built for busy schedules</small>
          </span>
        </a>

        <nav className="site-nav" aria-label="Main navigation">
          <a href="#plans">Plans</a>
          <a href="#menu">Menu</a>
          <a href="#story">Why Us</a>
          <a href="#waitlist">Waitlist</a>
        </nav>

        <a className="button button--ghost" href="#plans">
          Build Plan
        </a>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero__copy">
            <p className="eyebrow">Cloud kitchen concept for Tirupati</p>
            <h1>South Indian fire. Clean protein. A meal plan that bends to your week.</h1>
            <p className="hero__lede">
              This upgraded prototype now lives in a Next.js structure and includes a working
              waitlist flow. Customers can configure a plan, review live pricing, and submit
              their interest with the exact package they want.
            </p>

            <div className="hero__actions">
              <a className="button button--primary" href="#plans">
                Customize your plan
              </a>
              <a className="button button--secondary" href="#waitlist">
                Join founder waitlist
              </a>
            </div>

            <ul className="hero__bullets">
              <li>28g+ protein in every core bowl</li>
              <li>Fast assembly model for delivery-first operations</li>
              <li>Built for gym-goers, professionals, students, and weight-loss customers</li>
            </ul>
          </div>

          <div className="hero__visual">
            <article className="hero-card">
              <div className="hero-card__topline">
                <span className="chip chip--soft">Launch concept</span>
                <span className="chip chip--warm">From Rs 189/day</span>
              </div>

              <div className="hero-card__art" aria-hidden="true">
                <svg viewBox="0 0 420 320" role="img">
                  <defs>
                    <linearGradient id="bowlBase" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="100%" stopColor="#f0d6b0" />
                    </linearGradient>
                    <linearGradient id="bowlRim" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#1c6d4a" />
                      <stop offset="100%" stopColor="#2f8a5f" />
                    </linearGradient>
                  </defs>
                  <ellipse cx="210" cy="200" rx="148" ry="32" fill="#dbc59e" opacity="0.35" />
                  <ellipse cx="210" cy="160" rx="140" ry="68" fill="#f4b03e" />
                  <circle cx="135" cy="135" r="38" fill="#79b465" />
                  <circle cx="186" cy="120" r="34" fill="#f7dd78" />
                  <circle cx="240" cy="118" r="36" fill="#d6633b" />
                  <circle cx="286" cy="138" r="34" fill="#8ec5a5" />
                  <circle cx="171" cy="166" r="28" fill="#f3f0e7" />
                  <circle cx="245" cy="166" r="26" fill="#9d4428" />
                  <path d="M82 168c0 64 56 112 128 112s128-48 128-112" fill="url(#bowlBase)" />
                  <path
                    d="M72 164c8-18 62-32 138-32s130 14 138 32"
                    fill="none"
                    stroke="url(#bowlRim)"
                    strokeWidth="16"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div className="hero-card__details">
                <div>
                  <strong>Muscle Masala Bowl</strong>
                  <p>Millet, pepper chicken, sauteed veg, podi yogurt, Andhra heat.</p>
                </div>
                <div className="macro-row">
                  <span>32g protein</span>
                  <span>488 kcal</span>
                  <span>High repeat potential</span>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section className="stats-strip" aria-label="Business highlights">
          <article>
            <strong>5</strong>
            <span>plan styles</span>
          </article>
          <article>
            <strong>Under 2 min</strong>
            <span>target assembly time</span>
          </article>
          <article>
            <strong>Rs 1.5L - 2L</strong>
            <span>starter investment range</span>
          </article>
          <article>
            <strong>Subscriptions</strong>
            <span>designed into the model from day one</span>
          </article>
        </section>

        <section className="planner" id="plans">
          <div className="section-heading">
            <p className="eyebrow">Plan builder</p>
            <h2>Customize Your Perfect Protein Plan</h2>
            <p>
              The interaction flow is still inspired by Calo, but the content, pricing, and
              brand language are rebuilt around the Tirupati cloud-kitchen concept from the
              shared discussion.
            </p>
          </div>

          <div className="planner__layout">
            <div className="planner__controls">
              <section className="builder-step" aria-labelledby="plan-style-heading">
                <div className="builder-step__head">
                  <span>01</span>
                  <div>
                    <h3 id="plan-style-heading">Choose your bowl style</h3>
                    <p>Each plan changes the flavor direction, macro focus, and per-day rate.</p>
                  </div>
                </div>
                <div className="plan-grid">
                  {planOptions.map((plan) => {
                    const previewPrice =
                      58 +
                      meals
                        .filter((meal) => defaultMealSelection.includes(meal.id))
                        .reduce((sum, meal) => sum + meal.price, 0) +
                      plan.baseRate;
                    const isSelected = selectedPlan === plan.id;

                    return (
                      <button
                        key={plan.id}
                        className={`option-card ${isSelected ? "is-selected" : ""}`}
                        type="button"
                        onClick={() => {
                          setSelectedPlan(plan.id);
                          setFeedback("Plan style updated.");
                        }}
                        aria-pressed={isSelected}
                      >
                        <span className="option-card__badge">{plan.badge}</span>
                        <h4>{plan.name}</h4>
                        <p>{plan.description}</p>
                        <div className="option-card__metrics">
                          <span>{plan.protein}</span>
                          <span>{plan.focus}</span>
                        </div>
                        <div className="option-card__price">
                          From Rs {previewPrice.toLocaleString("en-IN")}/day
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="builder-step" aria-labelledby="meal-rhythm-heading">
                <div className="builder-step__head">
                  <span>02</span>
                  <div>
                    <h3 id="meal-rhythm-heading">Choose your daily meal rhythm</h3>
                    <p>Select at least two meals, with lunch or dinner included.</p>
                  </div>
                </div>
                <div className="meal-grid">
                  {meals.map((meal) => {
                    const isSelected = selectedMeals.has(meal.id);

                    return (
                      <button
                        key={meal.id}
                        className={`toggle-card ${isSelected ? "is-selected" : ""}`}
                        type="button"
                        onClick={() => handleMealToggle(meal.id)}
                        aria-pressed={isSelected}
                      >
                        <h4>{meal.name}</h4>
                        <p>{meal.description}</p>
                        <div className="toggle-card__meta">
                          <span>{meal.tag}</span>
                        </div>
                        <div className="toggle-card__price">
                          + Rs {meal.price.toLocaleString("en-IN")}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="helper-text">{feedback}</p>
              </section>

              <section className="builder-step" aria-labelledby="delivery-days-heading">
                <div className="builder-step__head">
                  <span>03</span>
                  <div>
                    <h3 id="delivery-days-heading">How many days each week?</h3>
                    <p>Keep at least five active delivery days for a viable prep cycle.</p>
                  </div>
                </div>
                <div className="day-grid">
                  {deliveryDays.map((day) => {
                    const isSelected = selectedDays.has(day.id);

                    return (
                      <button
                        key={day.id}
                        className={`day-chip ${isSelected ? "is-selected" : ""}`}
                        type="button"
                        onClick={() => handleDayToggle(day.id)}
                        aria-pressed={isSelected}
                      >
                        <strong>{day.short}</strong>
                        <small>{day.label}</small>
                      </button>
                    );
                  })}
                </div>
                <p className="helper-text">
                  Minimum five delivery days keeps the prep cycle efficient and subscription-friendly.
                </p>
              </section>

              <section className="builder-step" aria-labelledby="billing-cycle-heading">
                <div className="builder-step__head">
                  <span>04</span>
                  <div>
                    <h3 id="billing-cycle-heading">Pick your billing cycle</h3>
                    <p>Longer cycles unlock savings and fit the subscription-led growth model.</p>
                  </div>
                </div>
                <div className="cycle-grid">
                  {cycles.map((cycle) => {
                    const isSelected = selectedCycle === cycle.id;
                    const discountLabel = cycle.discount
                      ? `${Math.round(cycle.discount * 100)}% saved`
                      : "No discount";

                    return (
                      <button
                        key={cycle.id}
                        className={`cycle-card ${isSelected ? "is-selected" : ""}`}
                        type="button"
                        onClick={() => {
                          setSelectedCycle(cycle.id);
                          setFeedback("Billing cycle updated.");
                        }}
                        aria-pressed={isSelected}
                      >
                        <span className="cycle-card__badge">{cycle.badge}</span>
                        <h4>{cycle.name}</h4>
                        <p>{cycle.description}</p>
                        <div className="cycle-card__meta">
                          <span>
                            {cycle.weeks} week{cycle.weeks > 1 ? "s" : ""}
                          </span>
                          <span>{discountLabel}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            <aside className="summary-card" aria-labelledby="summary-heading">
              <div className="summary-card__header">
                <p className="eyebrow">Live package summary</p>
                <h3 id="summary-heading">Your package awaits</h3>
              </div>

              <div className="summary-card__price">
                <span>Starting from</span>
                <strong>Rs {Math.round(pricing.perDay).toLocaleString("en-IN")}/day</strong>
                <small>{selectedPlanData.tagline}</small>
              </div>

              <dl className="summary-list">
                <div>
                  <dt>Plan</dt>
                  <dd>{selectedPlanData.name}</dd>
                </div>
                <div>
                  <dt>Meals per day</dt>
                  <dd>{selectedMealData.map((meal) => meal.name).join(", ")}</dd>
                </div>
                <div>
                  <dt>Delivery days</dt>
                  <dd>{pricing.activeDays} days/week</dd>
                </div>
                <div>
                  <dt>Billing cycle</dt>
                  <dd>
                    {selectedCycleData.name} ({selectedCycleData.weeks} week
                    {selectedCycleData.weeks > 1 ? "s" : ""})
                  </dd>
                </div>
              </dl>

              <div className="summary-total">
                <div>
                  <span>Total</span>
                  <strong>Rs {Math.round(pricing.total).toLocaleString("en-IN")}</strong>
                </div>
                <small>
                  {pricing.discountValue > 0
                    ? `Rs ${Math.round(pricing.discountValue).toLocaleString("en-IN")} saved on this cycle`
                    : "No savings applied yet"}
                </small>
              </div>

              <div className="summary-card__highlights">
                {selectedPlanData.highlights.map((highlight) => (
                  <span key={highlight}>{highlight}</span>
                ))}
              </div>

              <p className="summary-note">
                Delivery active on {selectedDayData.map((day) => day.label).join(", ")}.
              </p>
            </aside>
          </div>
        </section>

        <section className="story" id="story">
          <div className="section-heading">
            <p className="eyebrow">Why this concept works</p>
            <h2>A sharper spin on healthy food: familiar heat, cleaner macros, faster repeat behavior.</h2>
          </div>

          <div className="story-grid">
            <article className="info-card">
              <h3>South Indian flavor is the hook</h3>
              <p>
                Most healthy meal products play safe. This concept wins attention by pairing
                macro-aware bowls with spice levels from mild comfort to Andhra kick.
              </p>
            </article>
            <article className="info-card">
              <h3>Cloud kitchen math stays lean</h3>
              <p>
                Prepped bases, repeatable bowl assembly, and delivery-first packaging help keep
                operations tight while still feeling premium to the customer.
              </p>
            </article>
            <article className="info-card">
              <h3>Subscriptions improve retention</h3>
              <p>
                The plan-builder model turns one-off orders into weekly behavior, which fits the
                repeat needs of gym members, office workers, and calorie-conscious families.
              </p>
            </article>
          </div>
        </section>

        <section className="menu" id="menu">
          <div className="section-heading">
            <p className="eyebrow">Signature bowls</p>
            <h2>Meals that make the promise feel real</h2>
          </div>

          <div className="menu-grid">
            <article className="menu-card menu-card--gold">
              <span className="menu-card__pill">Most ordered</span>
              <h3>Gunpowder Chicken Millet Bowl</h3>
              <p>Millet rice, pepper chicken, roasted carrots, cucumber kosambari, podi yogurt.</p>
              <div className="menu-card__meta">
                <span>35g protein</span>
                <span>512 kcal</span>
              </div>
            </article>

            <article className="menu-card menu-card--green">
              <span className="menu-card__pill">Veg favorite</span>
              <h3>Paneer Tadka Power Bowl</h3>
              <p>Paneer tikka cubes, red rice, beans poriyal, mint chutney, lime slaw.</p>
              <div className="menu-card__meta">
                <span>29g protein</span>
                <span>478 kcal</span>
              </div>
            </article>

            <article className="menu-card menu-card--clay">
              <span className="menu-card__pill">Low-carb pick</span>
              <h3>Chettinad Egg and Greens Bowl</h3>
              <p>Masala eggs, sauteed greens, cauliflower upma, peanut crunch, curry leaf oil.</p>
              <div className="menu-card__meta">
                <span>31g protein</span>
                <span>392 kcal</span>
              </div>
            </article>
          </div>
        </section>

        <section className="process">
          <div className="section-heading">
            <p className="eyebrow">How it works</p>
            <h2>Designed to feel simple for the customer and efficient for the kitchen</h2>
          </div>

          <div className="process-grid">
            <article className="process-card">
              <span>1</span>
              <h3>Pick your plan</h3>
              <p>Customers choose their macro direction, daily meal rhythm, and delivery schedule.</p>
            </article>
            <article className="process-card">
              <span>2</span>
              <h3>Prep once, flex often</h3>
              <p>Base ingredients stay standardized while bowls still feel personalized and fresh.</p>
            </article>
            <article className="process-card">
              <span>3</span>
              <h3>Build habit, not just orders</h3>
              <p>Recurring plans create weekly consistency, easier forecasting, and stronger retention.</p>
            </article>
          </div>
        </section>

        <section className="waitlist" id="waitlist">
          <div className="section-heading">
            <p className="eyebrow">Founder list</p>
            <h2>Turn plan interest into a real lead</h2>
            <p>
              This form posts into a Next API route and saves entries locally in the workspace so
              the prototype has a real capture loop instead of a fake CTA.
            </p>
          </div>

          <div className="waitlist-grid">
            <form className="waitlist-card" onSubmit={handleSubmit}>
              <div className="form-grid">
                <label className="field">
                  <span>Name</span>
                  <input
                    name="name"
                    value={formState.name}
                    onChange={handleFieldChange}
                    placeholder="Your full name"
                    required
                  />
                </label>
                <label className="field">
                  <span>Email</span>
                  <input
                    type="email"
                    name="email"
                    value={formState.email}
                    onChange={handleFieldChange}
                    placeholder="name@example.com"
                    required
                  />
                </label>
                <label className="field">
                  <span>Phone</span>
                  <input
                    name="phone"
                    value={formState.phone}
                    onChange={handleFieldChange}
                    placeholder="+91"
                  />
                </label>
                <label className="field">
                  <span>City</span>
                  <input
                    name="city"
                    value={formState.city}
                    onChange={handleFieldChange}
                    placeholder="Tirupati"
                  />
                </label>
              </div>

              <label className="field field--full">
                <span>Notes</span>
                <textarea
                  name="notes"
                  value={formState.notes}
                  onChange={handleFieldChange}
                  rows="4"
                  placeholder="What would make you subscribe first: macros, flavor, delivery timing, or price?"
                />
              </label>

              <button
                className="button button--primary button--wide"
                type="submit"
                disabled={submitState.status === "loading"}
              >
                {submitState.status === "loading" ? "Saving..." : "Join founder waitlist"}
              </button>

              <p
                className={`form-status form-status--${submitState.status}`}
                aria-live="polite"
              >
                {submitState.message}
              </p>
            </form>

            <aside className="waitlist-summary">
              <article className="faq-item">
                <h3>What gets saved</h3>
                <p>
                  Name, email, optional phone and notes, plus the exact plan configuration shown in
                  your package summary.
                </p>
              </article>
              <article className="faq-item">
                <h3>Current plan interest</h3>
                <p>
                  {selectedPlanData.name}, {selectedMealData.length} meals/day, {pricing.activeDays} delivery
                  days, {selectedCycleData.name.toLowerCase()} cycle.
                </p>
              </article>
              <article className="faq-item">
                <h3>Prototype note</h3>
                <p>
                  Entries are stored in <code>data/waitlist.json</code>, which is great for local demos
                  and early validation. A production deployment would usually swap this for a database.
                </p>
              </article>
            </aside>
          </div>
        </section>
      </main>
    </div>
  );
}
