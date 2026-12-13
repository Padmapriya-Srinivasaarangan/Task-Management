
import { useEffect, useState } from "react";
import "./App.css";
import Auth from "./Auth";
import {
  getTasks,
  getProfile,
  createTask,
  updateTask as updateTaskAPI,
  deleteTask as deleteTaskAPI,
  updateProfile,
  changePassword,
  deleteAccount
} from "./api";

function App() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [activePage, setActivePage] = useState("Dashboard");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [status, setStatus] = useState("To Do");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [theme, setTheme] = useState(
    localStorage.getItem("taskflow_theme") || "dark"
  );

  const [newName, setNewName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function restoreSession() {
      if (!localStorage.getItem("taskflow_token")) return;

        try {
          const data = await getProfile();
          setUser(data.user);
        } 
        catch (err) {
          localStorage.removeItem("taskflow_token");
          setUser(null);
        }
      }
      restoreSession();
  }, []);

  useEffect(() => {
    if (user) loadTasks();
  }, [user]);

  useEffect(() => {
    localStorage.setItem("taskflow_theme", theme);
  }, [theme]);

  async function loadTasks() {
    setLoading(true);
    setError("");

    try {
      const data = await getTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message);

      if (
        err.message.toLowerCase().includes("token") ||
        err.message.toLowerCase().includes("access denied")
      ) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  }

  function handleLogin(userData) {
    setUser(userData);
  }

  function handleLogout() {
    localStorage.removeItem("taskflow_token");
    setUser(null);
    setTasks([]);
    setActivePage("Dashboard");
  }

  function resetForm() {
    setShowForm(false);
    setEditingId(null);
    setTitle("");
    setDescription("");
    setPriority("Medium");
    setStatus("To Do");
  }

  function openAddForm() {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setPriority("Medium");
    setStatus("To Do");
    setShowForm(true);
  }

  function editTask(task) {
    setEditingId(task._id);
    setTitle(task.title);
    setDescription(task.description || "");
    setPriority(task.priority);
    setStatus(task.status);
    setShowForm(true);
  }

  async function saveTask(e) {
    e.preventDefault();
    setError("");

    const taskData = { title, description, priority, status };

    try {
      if (editingId) {
        await updateTaskAPI(editingId, taskData);
      } else {
        await createTask(taskData);
      }

      resetForm();
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteTask(id) {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      await deleteTaskAPI(id);
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateStatus(id, newStatus) {
    try {
      await updateTaskAPI(id, { status: newStatus });
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function saveProfile(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const data = await updateProfile({ name: newName });
      setUser(data.user);
      setMessage("Profile updated successfully!");
      setNewName("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await changePassword({ currentPassword, newPassword });
      setMessage("Password changed! Please log in again.");
      setCurrentPassword("");
      setNewPassword("");

      setTimeoutLogout();
    } catch (err) {
      setError(err.message);
    }
  }

  function setTimeoutLogout() {
    localStorage.removeItem("taskflow_token");
    setUser(null);
    setTasks([]);
  }

  async function removeAccount(e) {
    e.preventDefault();

    if (!window.confirm(
      "Permanently delete your account and all your tasks?"
    )) return;

    setError("");
    setMessage("");

    try {
      await deleteAccount({ password: deletePassword });
      setDeletePassword("");
      handleLogout();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  const todo = tasks.filter(t => t.status === "To Do");
  const progress = tasks.filter(t => t.status === "In Progress");
  const completed = tasks.filter(t => t.status === "Completed");

  const pages = ["Dashboard", "My Tasks", "Completed"];

  function renderTasks(taskList) {
    if (!taskList.length) {
      return <p className="empty-message">No tasks here yet.</p>;
    }

    return taskList.map(task => (
      <div className="task-card" key={task._id}>
        <h4>{task.title}</h4>
        <p>{task.description}</p>

        <span className="priority">{task.priority} Priority</span>

        <div className="task-actions">
          <button className="edit-btn" onClick={() => editTask(task)}>
            Edit
          </button>
          <button
            className="delete-btn"
            onClick={() => deleteTask(task._id)}
          >
            Delete
          </button>
        </div>

        <select
          className="status-select"
          value={task.status}
          onChange={e => updateStatus(task._id, e.target.value)}
        >
          <option value="To Do">To Do</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>
    ));
  }

  function renderTaskForm() {
    if (!showForm) return null;

    return (
      <form className="task-form" onSubmit={saveTask}>
        <h2>{editingId ? "Edit Task" : "Add New Task"}</h2>

        <input
          placeholder="Task title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
        />

        <textarea
          placeholder="Task description"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />

        <select value={priority} onChange={e => setPriority(e.target.value)}>
          <option value="Low">Low Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="High">High Priority</option>
        </select>

        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="To Do">To Do</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        <div className="form-actions">
          <button className="add-btn" type="submit">
            {editingId ? "Update Task" : "Save Task"}
          </button>
          <button className="cancel-btn" type="button" onClick={resetForm}>
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className={`dashboard ${theme === "light" ? "light-mode" : ""}`}>
      <aside className="sidebar">
        <h2 className="logo">TaskFlow.</h2>

        <nav>
          {pages.map(page => (
            <p
              key={page}
              className={`nav-item ${activePage === page ? "active" : ""}`}
              onClick={() => {
                setActivePage(page);
                resetForm();
                setError("");
                setMessage("");
              }}
            >
              {page === "Dashboard" ? "▦" : page === "My Tasks" ? "☷" : "✓"} {page}
            </p>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <p
            className={`nav-item ${activePage === "Settings" ? "active" : ""}`}
            onClick={() => {
              setActivePage("Settings");
              resetForm();
              setError("");
              setMessage("");
            }}
          >
            ⚙ Settings
          </p>

          <p className="nav-item" onClick={handleLogout}>
            ⇥ Logout
          </p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>{activePage}</h1>
            <p>Welcome, {user.name}! Manage your tasks efficiently.</p>
          </div>

          {activePage === "My Tasks" && (
            <button className="add-btn" onClick={openAddForm}>
              + Add Task
            </button>
          )}
        </header>

        {error && <p className="auth-error">{error}</p>}
        {message && <p className="success-message">{message}</p>}

        {loading && <p>Loading tasks...</p>}

        {!loading && activePage === "Dashboard" && (
          <>
            <section className="stats">
              <div className="stat-card">
                <p>Total Tasks</p>
                <h2>{tasks.length}</h2>
              </div>
              <div className="stat-card">
                <p>To Do</p>
                <h2>{todo.length}</h2>
              </div>
              <div className="stat-card">
                <p>In Progress</p>
                <h2>{progress.length}</h2>
              </div>
              <div className="stat-card">
                <p>Completed</p>
                <h2>{completed.length}</h2>
              </div>
            </section>

            <section className="analytics-section">
              <h2>Task Analytics</h2>

              <div className="chart-card">
                <h3>Task Status Overview</h3>

                {[
                  { label: "To Do", count: todo.length },
                  { label: "In Progress", count: progress.length },
                  { label: "Completed", count: completed.length }
                ].map(item => (
                  <div className="chart-row" key={item.label}>
                    <div className="chart-label">
                      <span>{item.label}</span>
                      <strong>{item.count}</strong>
                    </div>
                    <div className="chart-track">
                      <div
                        className="chart-fill"
                        style={{
                          width: `${tasks.length
                            ? (item.count / tasks.length) * 100
                            : 0}%`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="chart-card priority-chart">
                <h3>Priority Distribution</h3>
                {["High", "Medium", "Low"].map(level => {
                  const count = tasks.filter(t => t.priority === level).length;

                  return (
                    <div className="priority-row" key={level}>
                      <span>{level}</span>
                      <strong>{count}</strong>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {!loading && activePage === "My Tasks" && (
          <>
            {renderTaskForm()}

            <section className="task-board">
              <div className="task-column">
                <h3>To Do ({todo.length})</h3>
                {renderTasks(todo)}
              </div>

              <div className="task-column">
                <h3>In Progress ({progress.length})</h3>
                {renderTasks(progress)}
              </div>

              <div className="task-column">
                <h3>Completed ({completed.length})</h3>
                {renderTasks(completed)}
              </div>
            </section>
          </>
        )}

        {!loading && activePage === "Completed" && (
          <section className="completed-section">
            <h2>Completed Tasks ({completed.length})</h2>
            {renderTasks(completed)}
          </section>
        )}

        {activePage === "Settings" && (
          <section className="settings-section">
            <div className="settings-card">
              <h2>Profile Settings</h2>
              <p>Current name: {user.name}</p>

              <form onSubmit={saveProfile}>
                <input
                  placeholder="Enter your new name"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  required
                />
                <button className="add-btn">Update Name</button>
              </form>
            </div>

            <div className="settings-card">
              <h2>Change Password</h2>

              <form onSubmit={savePassword}>
                <input
                  type="password"
                  placeholder="Current password"
                  value={currentPassword}
                  onChange={e => setCurrentPassword(e.target.value)}
                  required
                />
                <input
                  type="password"
                  placeholder="New password (minimum 8 characters)"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  minLength={8}
                  required
                />
                <button className="add-btn">Change Password</button>
              </form>
            </div>

            <div className="settings-card">
              <h2>Appearance</h2>
              <p>Choose your preferred theme.</p>

              <button
                className="edit-btn"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              >
                Switch to {theme === "dark" ? "Light" : "Dark"} Mode
              </button>
            </div>

            <div className="settings-card danger-card">
              <h2>Delete Account</h2>
              <p>This permanently deletes your account and all associated tasks.</p>

              <form onSubmit={removeAccount}>
                <input
                  type="password"
                  placeholder="Enter password to confirm"
                  value={deletePassword}
                  onChange={e => setDeletePassword(e.target.value)}
                  required
                />
                <button className="delete-btn">Delete My Account</button>
              </form>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
