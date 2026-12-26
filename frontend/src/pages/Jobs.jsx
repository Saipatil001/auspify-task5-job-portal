import { useEffect, useState } from "react";
import JobCard from "../components/JobCard.jsx";
import { getJobs } from "../api.js";
import { CATEGORIES, EXPERIENCE, JOB_TYPES } from "../utils.js";

const EMPTY_FILTERS = { type: "", category: "", experience: "", minSalary: "" };

export default function Jobs() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ jobs: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const setFilter = (name, value) => {
    setFilters({ ...filters, [name]: value });
    setPage(1);
  };
  const hasFilters = Boolean(search || location || Object.values(filters).some(Boolean));

  // Reload when anything changes (wait 300 ms after typing stops)
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        setError("");
        setResult(await getJobs({ search: search.trim(), location: location.trim(), ...filters, sort, page }));
      } catch (err) {
        setError(`Couldn't load jobs: ${err.message}. Check that the backend is running.`);
      } finally {
        setLoading(false);
      }
    }, search || location ? 300 : 0);
    return () => clearTimeout(timer);
  }, [search, location, filters, sort, page]);

  function clearAll() {
    setSearch("");
    setLocation("");
    setFilters(EMPTY_FILTERS);
    setPage(1);
  }

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Find a job that fits your skills</h1>
          <p>Browse openings from employers hiring freshers and experienced professionals.</p>
          <div className="hero-search">
            <input
              type="search" placeholder="Job title, company or skill" value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }} aria-label="Search jobs"
            />
            <input
              type="search" placeholder="City or Remote" value={location}
              onChange={(e) => { setLocation(e.target.value); setPage(1); }} aria-label="Location"
            />
          </div>
        </div>
      </section>

      <div className="container jobs-layout">
        <aside className="filters panel" aria-label="Filters">
          <div className="filters-head">
            <h2>Filters</h2>
            {hasFilters && <button className="link" onClick={clearAll}>Clear all</button>}
          </div>

          <fieldset>
            <legend>Job type</legend>
            {JOB_TYPES.map((t) => (
              <label key={t} className="radio">
                <input type="radio" name="type" checked={filters.type === t} onChange={() => setFilter("type", t)} /> {t}
              </label>
            ))}
            <label className="radio">
              <input type="radio" name="type" checked={filters.type === ""} onChange={() => setFilter("type", "")} /> Any
            </label>
          </fieldset>

          <label>Category
            <select value={filters.category} onChange={(e) => setFilter("category", e.target.value)}>
              <option value="">All categories</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>Experience
            <select value={filters.experience} onChange={(e) => setFilter("experience", e.target.value)}>
              <option value="">Any experience</option>
              {EXPERIENCE.map((x) => <option key={x}>{x}</option>)}
            </select>
          </label>
          <label>Minimum salary
            <select value={filters.minSalary} onChange={(e) => setFilter("minSalary", e.target.value)}>
              <option value="">Any</option>
              <option value="10000">₹10,000+ / month</option>
              <option value="25000">₹25,000+ / month</option>
              <option value="50000">₹50,000+ / month</option>
              <option value="100000">₹1,00,000+ / month</option>
            </select>
          </label>
        </aside>

        <section aria-live="polite">
          <div className="results-head">
            <p className="muted">{loading ? "Loading…" : `${result.total} ${result.total === 1 ? "job" : "jobs"} found`}</p>
            <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} aria-label="Sort jobs">
              <option value="newest">Newest first</option>
              <option value="salary">Highest salary</option>
            </select>
          </div>

          {error && <p className="error">{error}</p>}

          {!loading && result.jobs.length === 0 && !error ? (
            <div className="empty">
              <p className="empty-title">{hasFilters ? "No jobs match your search" : "No jobs posted yet"}</p>
              <p>{hasFilters ? "Try different keywords or clear the filters." : "Run the seed command to add sample jobs."}</p>
            </div>
          ) : (
            <div className="job-list">
              {result.jobs.map((job) => <JobCard key={job._id} job={job} />)}
            </div>
          )}

          {result.pages > 1 && (
            <nav className="pagination" aria-label="Pages">
              <button className="btn ghost sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>← Previous</button>
              <span>Page {result.page} of {result.pages}</span>
              <button className="btn ghost sm" disabled={page >= result.pages} onClick={() => setPage(page + 1)}>Next →</button>
            </nav>
          )}
        </section>
      </div>
    </>
  );
}
