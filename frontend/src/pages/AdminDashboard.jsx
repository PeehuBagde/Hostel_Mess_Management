import { useEffect, useState } from "react";
import axios from "axios";
import { authHeaders } from "../utils/auth";

const API = "https://messmate-liat.onrender.com";
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function getDay(dateString) {
  return DAYS[new Date(dateString).getDay()];
}

function AdminDashboard() {
  const [tab, setTab] = useState("menu");
  const [menus, setMenus] = useState([]);
  const [allMeals, setAllMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editMenu, setEditMenu] = useState(null);
  const [form, setForm] = useState({ date: "", breakfast: "", lunch: "", dinner: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchAll = async () => {
    try {
      const headers = authHeaders();
      const [menuRes, mealRes] = await Promise.all([
        axios.get(`${API}/api/menu`, { headers }),
        axios.get(`${API}/api/meal/all`, { headers }),
      ]);
      setMenus(menuRes.data);
      setAllMeals(mealRes.data);
    } catch (err) {
      console.error("admin fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleFormChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAddMenu = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post(`${API}/api/menu`, form, { headers: authHeaders() });
      setForm({ date: "", breakfast: "", lunch: "", dinner: "" });
      await fetchAll();
      alert("Menu added!");
    } catch (err) {
      alert(err.response?.data?.message || "Couldn't add the menu");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this day's menu?")) return;
    try {
      await axios.delete(`${API}/api/menu/${id}`, { headers: authHeaders() });
      await fetchAll();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdate = async () => {
    try {
      await axios.put(`${API}/api/menu/${editMenu._id}`, editMenu, { headers: authHeaders() });
      setEditMenu(null);
      await fetchAll();
    } catch (err) {
      console.error(err);
    }
  };

  // group meal selections by student
  const byStudent = allMeals.reduce((acc, meal) => {
    const key = meal.userId?._id || meal.userId?.email || "unknown";
    if (!acc[key]) {
      acc[key] = {
        name: meal.userId?.name || meal.userId?.email || "Unknown student",
        email: meal.userId?.email || "",
        entries: [],
      };
    }
    acc[key].entries.push(meal);
    return acc;
  }, {});
  const students = Object.values(byStudent);

  if (loading) {
    return <div className="empty-state">Loading admin data…</div>;
  }

  return (
    <>
      <div className="tabs">
        <button className={`tab ${tab === "menu" ? "active" : ""}`} onClick={() => setTab("menu")}>
          Weekly Menu
        </button>
        <button className={`tab ${tab === "students" ? "active" : ""}`} onClick={() => setTab("students")}>
          Student Records
        </button>
      </div>

      {tab === "menu" && (
        <>
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-eyebrow">Admin</div>
                <h2 className="card-title">Add a day's menu</h2>
              </div>
            </div>
            <form onSubmit={handleAddMenu}>
              <div className="form-row">
                <div className="field">
                  <label>Date</label>
                  <input type="date" name="date" value={form.date} onChange={handleFormChange} required />
                </div>
                <div className="field">
                  <label>Breakfast</label>
                  <input name="breakfast" placeholder="e.g. Sandwich" value={form.breakfast} onChange={handleFormChange} required />
                </div>
                <div className="field">
                  <label>Lunch</label>
                  <input name="lunch" placeholder="e.g. Gobhi" value={form.lunch} onChange={handleFormChange} required />
                </div>
                <div className="field">
                  <label>Dinner</label>
                  <input name="dinner" placeholder="e.g. Chhole" value={form.dinner} onChange={handleFormChange} required />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Adding…" : "Add menu"}
              </button>
            </form>
          </div>

          <div className="section-gap">
            <div className="card-header" style={{ marginBottom: 12 }}>
              <div>
                <div className="card-eyebrow">Posted</div>
                <h2 className="card-title">This week's menu</h2>
              </div>
            </div>

            {menus.length === 0 ? (
              <div className="card empty-state">
                <span className="icon">📋</span>
                No menu added yet — use the form above.
              </div>
            ) : (
              <div className="day-grid">
                {menus.map((menu) => {
                  const day = getDay(menu.date);
                  const isSunday = day === "Sunday";
                  return (
                    <div key={menu._id} className={`day-card ${isSunday ? "is-sunday" : ""}`}>
                      <div className="day-date">{menu.date}</div>
                      <div className="day-name">
                        {day}
                        {isSunday && <span className="special">Special</span>}
                      </div>
                      <div className="meal-row"><span className="meal-icon">🍞</span><span className="meal-label">Breakfast</span><span className="meal-value">{menu.breakfast}</span></div>
                      <div className="meal-row"><span className="meal-icon">🍛</span><span className="meal-label">Lunch</span><span className="meal-value">{menu.lunch}</span></div>
                      <div className="meal-row"><span className="meal-icon">🌙</span><span className="meal-label">Dinner</span><span className="meal-value">{menu.dinner}</span></div>

                      <div className="day-edit-actions">
                        <button className="btn btn-outline btn-sm" onClick={() => setEditMenu(menu)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(menu._id)}>Delete</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {editMenu && (
            <div className="card section-gap">
              <div className="card-header">
                <h2 className="card-title">Edit menu — {editMenu.date}</h2>
              </div>
              <div className="form-row">
                <div className="field">
                  <label>Breakfast</label>
                  <input value={editMenu.breakfast} onChange={(e) => setEditMenu({ ...editMenu, breakfast: e.target.value })} />
                </div>
                <div className="field">
                  <label>Lunch</label>
                  <input value={editMenu.lunch} onChange={(e) => setEditMenu({ ...editMenu, lunch: e.target.value })} />
                </div>
                <div className="field">
                  <label>Dinner</label>
                  <input value={editMenu.dinner} onChange={(e) => setEditMenu({ ...editMenu, dinner: e.target.value })} />
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-primary" onClick={handleUpdate}>Save changes</button>
                <button className="btn btn-outline" onClick={() => setEditMenu(null)}>Cancel</button>
              </div>
            </div>
          )}
        </>
      )}

      {tab === "students" && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-eyebrow">Live</div>
              <h2 className="card-title">Student meal selections</h2>
            </div>
          </div>

          {students.length === 0 ? (
            <div className="empty-state">
              <span className="icon">📭</span>
              No students have picked their meals yet.
            </div>
          ) : (
            <div className="roster">
              {students.map((student) => (
                <div key={student.email + student.name}>
                  <div style={{ fontWeight: 700, margin: "14px 0 6px" }}>{student.name}</div>
                  {student.entries
                    .sort((a, b) => (a.date < b.date ? 1 : -1))
                    .map((meal) => (
                      <div className="roster-row" key={meal._id}>
                        <div className="roster-name">{student.email}</div>
                        <div className="roster-date">{meal.date}</div>
                        <div className="meal-stamps">
                          <span className={`stamp ${meal.breakfast ? "yes" : ""}`}>B {meal.breakfast ? "✓" : "–"}</span>
                          <span className={`stamp ${meal.lunch ? "yes" : ""}`}>L {meal.lunch ? "✓" : "–"}</span>
                          <span className={`stamp ${meal.dinner ? "yes" : ""}`}>D {meal.dinner ? "✓" : "–"}</span>
                        </div>
                      </div>
                    ))}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default AdminDashboard;