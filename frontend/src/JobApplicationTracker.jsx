
import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Plus,
  Trash2,
  Search,
  Building2,
  MapPin,
  CalendarDays,
  CheckCircle,
  Clock,
  XCircle,
  Trophy,
} from "lucide-react";
import "./JobApplicationTracker.css";

const STORAGE_KEY = "jobsathi_job_applications";

const statuses = ["Saved", "Applied", "Interview", "Selected", "Rejected"];

function JobApplicationTracker({ onBack }) {
  const [applications, setApplications] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [form, setForm] = useState({
    role: "",
    company: "",
    location: "",
    date: new Date().toISOString().slice(0, 10),
    status: "Saved",
    notes: "",
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
  }, [applications]);

  const updateForm = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const addApplication = (event) => {
    event.preventDefault();

    const newApplication = {
      ...form,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };

    setApplications((previous) => [newApplication, ...previous]);

    setForm({
      role: "",
      company: "",
      location: "",
      date: new Date().toISOString().slice(0, 10),
      status: "Saved",
      notes: "",
    });

    setShowForm(false);
  };

  const updateStatus = (id, status) => {
    setApplications((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, status } : item
      )
    );
  };

  const deleteApplication = (id) => {
    if (window.confirm("Delete this job application?")) {
      setApplications((previous) =>
        previous.filter((item) => item.id !== id)
      );
    }
  };

  const counts = {
    total: applications.length,
    applied: applications.filter((item) => item.status === "Applied").length,
    interview: applications.filter((item) => item.status === "Interview").length,
    selected: applications.filter((item) => item.status === "Selected").length,
    rejected: applications.filter((item) => item.status === "Rejected").length,
  };

  const filteredApplications = applications.filter((item) => {
    const matchesSearch =
      `${item.role} ${item.company} ${item.location}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter = filter === "All" || item.status === filter;

    return matchesSearch && matchesFilter;
  });

  const statusClass = (status) => status.toLowerCase();

  return (
    <div className="tracker-page">
      <div className="tracker-header">
        <div>
          <div className="tracker-eyebrow">
            <BriefcaseBusiness size={16} /> CAREER MANAGEMENT
          </div>
          <h1>Job Application Tracker</h1>
          <p>Organize your job search. Track every opportunity.</p>
        </div>

        <div className="tracker-header-actions">
          {onBack && (
            <button className="tracker-back-btn" onClick={onBack}>
              Back
            </button>
          )}
          <button
            className="tracker-add-btn"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={18} />
            Add Job
          </button>
        </div>
      </div>

      <div className="tracker-stats">
        <div className="tracker-stat-card">
          <BriefcaseBusiness />
          <span>Total Jobs</span>
          <strong>{counts.total}</strong>
        </div>
        <div className="tracker-stat-card">
          <Clock />
          <span>Applied</span>
          <strong>{counts.applied}</strong>
        </div>
        <div className="tracker-stat-card">
          <CalendarDays />
          <span>Interviews</span>
          <strong>{counts.interview}</strong>
        </div>
        <div className="tracker-stat-card">
          <Trophy />
          <span>Selected</span>
          <strong>{counts.selected}</strong>
        </div>
      </div>

      {showForm && (
        <form className="tracker-form" onSubmit={addApplication}>
          <h2>Add a Job Application</h2>

          <div className="tracker-form-grid">
            <label>
              Job Role *
              <input
                required
                value={form.role}
                onChange={(e) => updateForm("role", e.target.value)}
                placeholder="e.g. Junior Developer"
              />
            </label>

            <label>
              Company *
              <input
                required
                value={form.company}
                onChange={(e) => updateForm("company", e.target.value)}
                placeholder="Company name"
              />
            </label>

            <label>
              Location
              <input
                value={form.location}
                onChange={(e) => updateForm("location", e.target.value)}
                placeholder="e.g. Hyderabad"
              />
            </label>

            <label>
              Application Date
              <input
                type="date"
                value={form.date}
                onChange={(e) => updateForm("date", e.target.value)}
              />
            </label>

            <label>
              Status
              <select
                value={form.status}
                onChange={(e) => updateForm("status", e.target.value)}
              >
                {statuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </label>

            <label>
              Notes
              <input
                value={form.notes}
                onChange={(e) => updateForm("notes", e.target.value)}
                placeholder="Recruiter details, reminders..."
              />
            </label>
          </div>

          <div className="tracker-form-actions">
            <button type="button" onClick={() => setShowForm(false)}>
              Cancel
            </button>
            <button type="submit" className="tracker-add-btn">
              <Plus size={17} /> Save Application
            </button>
          </div>
        </form>
      )}

      <div className="tracker-list-header">
        <div>
          <h2>Your Applications</h2>
          <p>Manage and update your job opportunities.</p>
        </div>
      </div>

      <div className="tracker-toolbar">
        <div className="tracker-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search role, company or location..."
          />
        </div>

        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option>All</option>
          {statuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </div>

      <div className="tracker-list">
        {filteredApplications.length === 0 ? (
          <div className="tracker-empty">
            <BriefcaseBusiness size={42} />
            <h3>No applications found</h3>
            <p>Add your first job opportunity to start tracking.</p>
            <button
              className="tracker-add-btn"
              onClick={() => setShowForm(true)}
            >
              <Plus size={17} /> Add Your First Job
            </button>
          </div>
        ) : (
          filteredApplications.map((item) => (
            <div className="tracker-job-card" key={item.id}>
              <div className="tracker-job-icon">
                <Building2 size={23} />
              </div>

              <div className="tracker-job-details">
                <h3>{item.role}</h3>
                <p className="tracker-company">{item.company}</p>

                <div className="tracker-job-meta">
                  {item.location && (
                    <span><MapPin size={14} /> {item.location}</span>
                  )}
                  <span><CalendarDays size={14} /> {item.date}</span>
                </div>

                {item.notes && (
                  <p className="tracker-notes">{item.notes}</p>
                )}
              </div>

              <div className="tracker-job-actions">
                <select
                  className={`tracker-status ${statusClass(item.status)}`}
                  value={item.status}
                  onChange={(e) => updateStatus(item.id, e.target.value)}
                  aria-label={`Status for ${item.company}`}
                >
                  {statuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>

                <button
                  className="tracker-delete-btn"
                  onClick={() => deleteApplication(item.id)}
                  aria-label="Delete application"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {applications.length > 0 && (
        <div className="tracker-footer">
          <span><CheckCircle size={16} /> Your applications are saved on this device.</span>
          <span>{counts.rejected} rejected</span>
        </div>
      )}
    </div>
  );
}

export default JobApplicationTracker;
