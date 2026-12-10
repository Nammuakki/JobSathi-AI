
import { useState } from "react";
import {
  ArrowLeft,
  Search,
  BriefcaseBusiness,
  MapPin,
  IndianRupee,
  ExternalLink,
  Sparkles,
  CheckCircle,
} from "lucide-react";
import "./JobPortalSearch.css";

function JobPortalSearch({ onBack }) {
  const [form, setForm] = useState({
    role: "",
    location: "Hyderabad",
    experience: "Fresher",
    salary: "Any",
  });

  const [searched, setSearched] = useState(false);

  const updateField = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSearched(false);
  };

  const searchJobs = (e) => {
    e.preventDefault();

    if (!form.role.trim() || !form.location.trim()) {
      return;
    }

    setSearched(true);
  };

  const query = [
    form.role.trim(),
    form.experience === "Fresher" ? "fresher entry level" : form.experience,
    form.salary !== "Any" ? `salary ${form.salary}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const location = form.location.trim();

  const portals = [
    {
      name: "Naukri",
      description: "Search opportunities across India",
      url: `https://www.naukri.com/${encodeURIComponent(form.role.trim()).replace(/%20/g, "-")}-jobs-in-${encodeURIComponent(location).replace(/%20/g, "-")}`,
      color: "naukri",
    },
    {
      name: "Indeed",
      description: "Explore jobs matching your search",
      url: `https://in.indeed.com/jobs?q=${encodeURIComponent(query)}&l=${encodeURIComponent(location)}`,
      color: "indeed",
    },
    {
      name: "LinkedIn Jobs",
      description: "Find jobs and connect with recruiters",
      url: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(query)}&location=${encodeURIComponent(location)}`,
      color: "linkedin",
    },
    {
      name: "Foundit",
      description: "Discover relevant job opportunities",
      url: `https://www.foundit.in/srp/results?query=${encodeURIComponent(query)}&locations=${encodeURIComponent(location)}`,
      color: "foundit",
    },
  ];

  return (
    <div className="job-portal-page">
      <header className="jp-header">
        <button className="jp-back" onClick={onBack}>
          <ArrowLeft size={18} /> Back to Dashboard
        </button>

        <div className="jp-title">
          <div className="jp-title-icon">
            <BriefcaseBusiness size={26} />
          </div>
          <div>
            <h1>Job Portal Search</h1>
            <p>Discover opportunities across India's leading job portals.</p>
          </div>
        </div>
      </header>

      <section className="jp-search-card">
        <div className="jp-card-heading">
          <Sparkles size={20} />
          <div>
            <h2>Find Your Next Opportunity</h2>
            <p>Choose your preferences to search external job portals.</p>
          </div>
        </div>

        <form onSubmit={searchJobs}>
          <div className="jp-field">
            <label><BriefcaseBusiness size={15} /> Job Title / Keywords</label>
            <input
              name="role"
              value={form.role}
              onChange={updateField}
              placeholder="e.g. Junior IT Support Engineer"
              required
            />
          </div>

          <div className="jp-form-grid">
            <div className="jp-field">
              <label><MapPin size={15} /> Preferred Location</label>
              <input
                name="location"
                value={form.location}
                onChange={updateField}
                placeholder="e.g. Hyderabad"
                required
              />
            </div>

            <div className="jp-field">
              <label>Experience Level</label>
              <select
                name="experience"
                value={form.experience}
                onChange={updateField}
              >
                <option>Fresher</option>
                <option>Less than 1 year</option>
                <option>1-2 years</option>
                <option>2-5 years</option>
                <option>5+ years</option>
              </select>
            </div>

            <div className="jp-field">
              <label><IndianRupee size={15} /> Minimum Salary Preference</label>
              <select
                name="salary"
                value={form.salary}
                onChange={updateField}
              >
                <option>Any</option>
                <option>15000 per month</option>
                <option>20000 per month</option>
                <option>25000 per month</option>
                <option>30000 per month</option>
                <option>40000 per month</option>
              </select>
            </div>
          </div>

          <button type="submit" className="jp-search-button">
            <Search size={19} /> Search Job Portals
          </button>
        </form>
      </section>

      {searched && (
        <section className="jp-results">
          <div className="jp-results-heading">
            <div>
              <span className="jp-eyebrow">YOUR SEARCH</span>
              <h2>Explore Job Opportunities</h2>
              <p>
                {form.role} · {location} · {form.experience}
              </p>
            </div>
            <CheckCircle size={27} />
          </div>

          <div className="jp-portal-grid">
            {portals.map((portal) => (
              <article className="jp-portal-card" key={portal.name}>
                <div className={`jp-portal-logo ${portal.color}`}>
                  {portal.name === "LinkedIn Jobs" ? "in" : portal.name[0]}
                </div>

                <h3>{portal.name}</h3>
                <p>{portal.description}</p>

                <a
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="jp-open-link"
                >
                  Open job search <ExternalLink size={15} />
                </a>
              </article>
            ))}
          </div>

          <div className="jp-notice">
            <Sparkles size={19} />
            <p>
              These links open external job portals. Availability, salary,
              experience requirements and application status must be verified
              on the original listing before applying.
            </p>
          </div>
        </section>
      )}
    </div>
  );
}

export default JobPortalSearch;
