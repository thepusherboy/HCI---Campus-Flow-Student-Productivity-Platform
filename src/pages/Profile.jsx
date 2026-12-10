import { useEffect, useState } from "react";
import { useSettings } from "../context/SettingsContext";
import useAutoFocus from "../hooks/useAutoFocus";
import { Loader, ErrorMessage } from "../components/StateViews";

export default function Profile() {
  const { profile, loading, error, theme, updateProfile, setTheme } = useSettings();

  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState({ name: "", email: "", university: "" });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");

  // Success messages disappear on their own after a few seconds
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(""), 4000);
    return () => clearTimeout(timer);
  }, [success]);


  // Focus the name input when the edit form opens
  const nameRef = useAutoFocus(editing);

  function startEditing() {
    setValues({ name: profile.name, email: profile.email, university: profile.university });
    setFormError("");
    setSuccess("");
    setEditing(true);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!values.name.trim() || !values.email.trim()) {
      setFormError("Name and email are required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      setFormError("Enter a valid email address.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      await updateProfile({
        name: values.name.trim(),
        email: values.email.trim(),
        university: values.university.trim(),
      });
      setSuccess("Profile saved.");
      setEditing(false);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Profile and settings</h1>
      </div>

      {/* Profile information */}
      {loading && <Loader />}
      {!loading && error && <ErrorMessage message={error} />}

      {!loading && !error && profile && !editing && (
        <section className="card">
          <h2 className="card-title">Profile</h2>
          <dl className="details">
            <dt>Name</dt>
            <dd>{profile.name}</dd>
            <dt>Email</dt>
            <dd>{profile.email}</dd>
            <dt>University</dt>
            <dd>{profile.university}</dd>
          </dl>
          {success && <p className="form-success" role="status">{success}</p>}
          <div className="card-actions">
            <button type="button" className="btn btn-primary" onClick={startEditing}>
              Edit profile
            </button>
          </div>
        </section>
      )}

      {editing && (
        <form className="form card" onSubmit={handleSubmit}>
          <h2 className="card-title">Edit profile</h2>
          <div className="form-field">
            <label htmlFor="profile-name">Name</label>
            <input id="profile-name" name="name" ref={nameRef} value={values.name} onChange={handleChange} maxLength={80} />
          </div>
          <div className="form-field">
            <label htmlFor="profile-email">Email</label>
            <input id="profile-email" name="email" type="email" value={values.email} onChange={handleChange} maxLength={120} />
          </div>
          <div className="form-field">
            <label htmlFor="profile-university">University</label>
            <input id="profile-university" name="university" value={values.university} onChange={handleChange} maxLength={80} />
          </div>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <div className="card-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save profile"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Theme: changes the whole app right away through the context */}
      <section className="card">
        <h2 className="card-title">Appearance</h2>
        <div className="form-field">
          <label htmlFor="theme-select">Theme</label>
          <select id="theme-select" value={theme} onChange={(event) => setTheme(event.target.value)}>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
      </section>
    </>
  );
}
