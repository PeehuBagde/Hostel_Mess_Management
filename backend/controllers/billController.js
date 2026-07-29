const Meal = require("../models/Meal");

// Mess cost chart (matches the printed cost chart)
const BASE_CHARGE = 650;          // charged when a student takes no meals at all
const FULL_MEAL_PLAN = 2800;      // 26+ days in a month
const TWENTY_DAY_PLAN = 1800;     // 20-25 days
const FIFTEEN_DAY_PLAN = 1380;    // 15-19 days
const TEN_DAY_PLAN = 950;         // 10-14 days
const PER_DAY_RATE = 61;          // fewer than 10 days, ₹61/day

// Calculate monthly bill
const calculateBill = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all meal records for this user
    const meals = await Meal.find({ userId });

    // Only count a day if at least one meal was actually taken that day.
    // A saved record with breakfast/lunch/dinner all set to false means
    // the student opted OUT that day, and should NOT count towards the bill.
    const activeDays = meals.filter((m) => m.breakfast || m.lunch || m.dinner);
    const totalDays = activeDays.length;

    // No meals taken all month → only the base charge applies
    if (totalDays === 0) {
      return res.json({
        base: BASE_CHARGE,
        mealCost: 0,
        total: BASE_CHARGE,
        type: "No Meal (Base Charge)",
        totalDays: 0,
      });
    }

    let mealCost = 0;
    let type = "";

    if (totalDays >= 26) {
      mealCost = FULL_MEAL_PLAN;
      type = "Full Meal Plan";
    } else if (totalDays >= 20) {
      mealCost = TWENTY_DAY_PLAN;
      type = "20 Days Plan";
    } else if (totalDays >= 15) {
      mealCost = FIFTEEN_DAY_PLAN;
      type = "15 Days Plan";
    } else if (totalDays >= 10) {
      mealCost = TEN_DAY_PLAN;
      type = "10 Days Plan";
    } else {
      mealCost = totalDays * PER_DAY_RATE;
      type = "Per Day Plan";
    }

    const total = BASE_CHARGE + mealCost;

    res.json({
      base: BASE_CHARGE,
      mealCost,
      total,
      type,
      totalDays,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};

module.exports = { calculateBill };