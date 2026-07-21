import { useEffect, useState } from "react";
import axios from "axios";
import { authHeaders } from "../utils/auth";

const API = "https://messmate-liat.onrender.com";
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function getDay(dateString) {
  return DAYS[new Date(dateString).getDay()];
}

function StudentDashboard() {
  const [menus, setMenus] = useState([]);
  const [bill, setBill] = useState(null);
  const [userMeals, setUserMeals] = useState([]);
  const [selection, setSelection] = useState({});
  const [monthlyPlan, setMonthlyPlan] = useState({ breakfast: false, lunch: false, dinner: false });
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  const fetchData = async () => {
    try {
      const headers = authHeaders();
      const [menuRes, billRes, mealRes, planRes] = await Promise.all([
        axios.get(`${API}/api/menu`, { headers }),
        axios.get(`${API}/api/bill`, { headers }),
        axios.get(`${API}/api/meal`, { headers }),
        axios.get(`${API}/api/meal/monthly`, { headers }),
      ]);

      setMenus(menuRes.data);
      setBill(billRes.data);
      setUserMeals(mealRes.data);

      if (planRes.data && typeof planRes.data === "object") {
        setMonthlyPlan({
          breakfast: planRes.data.breakfast ?? false,
          lunch: planRes.data.lunch ?? false,
          dinner: planRes.data.dinner ?? false,
        });
      }
    } catch (err) {
      console.error("fetchData error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const getUserMeal = (date) => userMeals?.find((m) => m.date === date) || null;

  const handleChange = (menuId, field) => {
    setSelection((prev) => ({
      ...prev,
      [menuId]: { ...(prev[menuId] || {}), [field]: !prev[menuId]?.[field] },
    }));
  };

  const handleSave = async (menu) => {
    setSavingId(menu._id);
    try {
      const userMeal = getUserMeal(menu.date);
      const selected = selection[menu._id] || {};

      const breakfast = selected.breakfast !== undefined ? selected.breakfast : (userMeal?.breakfast ?? monthlyPlan.breakfast ?? false);
      const lunch     = selected.lunch     !== undefined ? selected.lunch     : (userMeal?.lunch     ?? monthlyPlan.lunch     ?? false);
      const dinner    = selected.dinner    !== undefined ? selected.dinner    : (userMeal?.dinner    ?? monthlyPlan.dinner    ?? false);

      const res = await axios.post(
        `${API}/api/meal`,
        { date: menu.date, breakfast, lunch, dinner },
        { headers: authHeaders() }
      );

      await fetchData();
      setSelection((prev) => ({ ...prev, [menu._id]: undefined }));
      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.message || "Couldn't save your meal choice");
    } finally {
      setSavingId(null);
    }
  };

  const handleMonthlyChange = (field) => {
    setMonthlyPlan((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleMonthlySave = async () => {
    try {
      const res = await axios.post(`${API}/api/meal/monthly`, monthlyPlan, { headers: authHeaders() });
      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.message || "Couldn't save your monthly plan");
    }
  };

  if (loading) {
    return <div className="empty-state">Loading your mess dashboard…</div>;
  }

  return (
    <>
      {bill && (
        <div className="stub">
          <div className="stub-perf" />
          <div>
            <div className="stub-label">Monthly Bill · {bill.type}</div>
            <div className="stub-plan">Charged automatically based on the meals you take</div>
          </div>
          <div className="stub-amounts">
            <div className="stub-figure">
              <div className="stub-label">Base</div>
              <div className="amount">₹{bill.base}</div>
            </div>
            <div className="stub-figure">
              <div className="stub-label">Meals</div>
              <div className="amount">₹{bill.mealCost}</div>
            </div>
            <div className="stub-figure total">
              <div className="stub-label">Total</div>
              <div className="amount">₹{bill.total}</div>
            </div>
          </div>
        </div>
      )}

      <div className="card section-gap">
        <div className="card-header">
          <div>
            <div className="card-eyebrow">Default subscription</div>
            <h2 className="card-title">Monthly meal plan</h2>
          </div>
        </div>
        <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 4 }}>
          These meals are assumed every day, unless you override a specific day below.
        </p>
        <div className="switch-row">
          {["breakfast", "lunch", "dinner"].map((meal) => (
            <label key={meal} className={`switch ${monthlyPlan[meal] ? "on" : ""}`}>
              <input
                type="checkbox"
                checked={monthlyPlan[meal]}
                onChange={() => handleMonthlyChange(meal)}
              />
              <span className="dot" />
              {meal[0].toUpperCase() + meal.slice(1)}
            </label>
          ))}
        </div>
        <button className="btn btn-mustard btn-sm" onClick={handleMonthlySave}>
          Save as default
        </button>
      </div>

      <div className="section-gap">
        <div className="card-header" style={{ marginBottom: 12 }}>
          <div>
            <div className="card-eyebrow">This week</div>
            <h2 className="card-title">Menu &amp; your picks</h2>
          </div>
        </div>

        {menus.length === 0 ? (
          <div className="card empty-state">
            <span className="icon">🍽️</span>
            No menu has been posted yet — check back soon.
          </div>
        ) : (
          <div className="day-grid">
            {menus.map((menu) => {
              const day = getDay(menu.date);
              const isSunday = day === "Sunday";
              const userMeal = getUserMeal(menu.date);
              const current = (field) =>
                selection[menu._id]?.[field] !== undefined
                  ? selection[menu._id][field]
                  : userMeal?.[field] ?? monthlyPlan[field] ?? false;

              return (
                <div key={menu._id} className={`day-card ${isSunday ? "is-sunday" : ""}`}>
                  <div className="day-date">{menu.date}</div>
                  <div className="day-name">
                    {day}
                    {isSunday && <span className="special">Special</span>}
                  </div>

                  <div className="meal-row">
                    <span className="meal-icon">🍞</span>
                    <span className="meal-label">Breakfast</span>
                    <span className="meal-value">{menu.breakfast}</span>
                  </div>
                  <div className="meal-row">
                    <span className="meal-icon">🍛</span>
                    <span className="meal-label">Lunch</span>
                    <span className="meal-value">{menu.lunch}</span>
                  </div>
                  <div className="meal-row">
                    <span className="meal-icon">🌙</span>
                    <span className="meal-label">Dinner</span>
                    <span className="meal-value">{menu.dinner}</span>
                  </div>

                  <div className="chip-row">
                    {["breakfast", "lunch", "dinner"].map((field) => (
                      <div
                        key={field}
                        className={`chip ${current(field) ? "active" : ""}`}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleChange(menu._id, field)}
                        onKeyDown={(e) => e.key === "Enter" && handleChange(menu._id, field)}
                      >
                        {current(field) ? "✓ " : ""}{field[0].toUpperCase() + field.slice(1)}
                      </div>
                    ))}
                  </div>

                  <div className="day-actions">
                    <button
                      className="btn btn-primary btn-sm btn-block"
                      onClick={() => handleSave(menu)}
                      disabled={savingId === menu._id}
                    >
                      {savingId === menu._id ? "Saving…" : "Save for this day"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

export default StudentDashboard;