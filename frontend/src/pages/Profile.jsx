import { useRef, useState } from "react";
import { FiCamera, FiTrash2 } from "react-icons/fi";
import PageHeader from "../components/ui/PageHeader.jsx";
import Avatar from "../components/ui/Avatar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import {
  updateProfile,
  uploadAvatar,
  removeAvatar,
} from "../services/userApi.js";
import { extractError } from "../services/api.js";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
    age: user?.age || "",
    gender: user?.gender || "",
    bloodGroup: user?.bloodGroup || "",
  });
  const [saving, setSaving] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, age: form.age ? Number(form.age) : null };
      const updated = await updateProfile(payload);
      updateUser(updated);
      toast.success("Profile saved");
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  const onPickFile = () => fileRef.current?.click();

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      toast.error("Image must be under 3MB");
      return;
    }

    setAvatarBusy(true);
    try {
      const { avatar } = await uploadAvatar(file);
      updateUser({ avatar });
      toast.success("Profile photo updated");
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setAvatarBusy(false);
    }
  };

  const onRemove = async () => {
    if (!user?.avatar) return;
    if (!confirm("Remove profile photo?")) return;
    setAvatarBusy(true);
    try {
      await removeAvatar();
      updateUser({ avatar: "" });
      toast.success("Profile photo removed");
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setAvatarBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="My profile"
        subtitle="Update your personal information and photo"
      />
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-1 h-fit">
          <div className="flex flex-col items-center text-center">
            <div className="relative group">
              <Avatar
                name={user?.name}
                src={user?.avatar}
                size={112}
                shape="square"
                ringClass="ring-4 ring-brand-100"
              />
              <button
                type="button"
                onClick={onPickFile}
                disabled={avatarBusy}
                className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-brand-600 hover:bg-brand-700 text-white grid place-items-center shadow-lg ring-4 ring-white disabled:opacity-60"
                aria-label="Change photo"
              >
                <FiCamera />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={onFile}
                className="hidden"
              />
            </div>

            <div className="mt-5 font-semibold text-slate-900">
              {user?.name}
            </div>
            <div className="text-sm text-slate-500">{user?.email}</div>
            <span className="chip bg-brand-50 text-brand-700 ring-1 ring-brand-100 mt-3 capitalize">
              {user?.role}
            </span>

            <div className="mt-6 w-full flex gap-2">
              <button
                type="button"
                onClick={onPickFile}
                disabled={avatarBusy}
                className="btn-ghost flex-1"
              >
                <FiCamera /> {user?.avatar ? "Change" : "Upload"}
              </button>
              {user?.avatar && (
                <button
                  type="button"
                  onClick={onRemove}
                  disabled={avatarBusy}
                  className="btn-ghost flex-1 hover:!text-rose-600"
                >
                  <FiTrash2 /> Remove
                </button>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-3">
              JPG, PNG or WEBP · up to 3MB
            </p>
          </div>
        </div>

        <form onSubmit={save} className="card p-6 lg:col-span-2 space-y-4">
          <h2 className="section-title">Account details</h2>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Full name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label">Email (read-only)</label>
              <input value={user?.email || ""} className="input" readOnly />
            </div>
            <div>
              <label className="label">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label">Address</label>
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="input"
              />
            </div>

            {user?.role === "patient" && (
              <>
                <div>
                  <label className="label">Age</label>
                  <input
                    type="number"
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="input"
                  >
                    <option value="">—</option>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="label">Blood group</label>
                  <input
                    value={form.bloodGroup}
                    onChange={(e) =>
                      setForm({ ...form, bloodGroup: e.target.value })
                    }
                    className="input"
                    placeholder="e.g. O+"
                  />
                </div>
              </>
            )}
          </div>
          <div className="flex justify-end pt-2">
            <button className="btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
