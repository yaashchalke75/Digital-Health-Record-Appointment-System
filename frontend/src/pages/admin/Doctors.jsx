import { useEffect, useState } from "react";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import PageHeader from "../../components/ui/PageHeader.jsx";
import SearchBar from "../../components/ui/SearchBar.jsx";
import Modal from "../../components/ui/Modal.jsx";
import Loader from "../../components/ui/Loader.jsx";
import ErrorBanner from "../../components/ui/ErrorBanner.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import SortHeader from "../../components/ui/SortHeader.jsx";
import Avatar from "../../components/ui/Avatar.jsx";
import { listUsers, deleteUser, createUserByAdmin } from "../../services/userApi.js";
import { extractError } from "../../services/api.js";
import PasswordInput from "../../components/ui/PasswordInput.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import useDebounced from "../../utils/useDebounced.js";

export default function AdminDoctors() {
  const toast = useToast();
  const [q, setQ] = useState("");
  const debouncedQ = useDebounced(q, 350);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sort, setSort] = useState("-createdAt");

  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    specialty: "",
    experience: "",
    fee: "",
  });

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await listUsers({
        role: "doctor",
        q: debouncedQ || undefined,
        paginated: true,
        page,
        limit,
        sort,
      });
      setData(res);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ, page, limit, sort]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQ, limit, sort]);

  const addDoctor = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    try {
      await createUserByAdmin({
        role: "doctor",
        name: form.name,
        email: form.email,
        password: form.password,
        specialty: form.specialty || undefined,
        experience: form.experience === "" ? undefined : Number(form.experience),
        fee: form.fee === "" ? undefined : Number(form.fee),
      });
      await load();
      toast.success(`Doctor "${form.name}" created`);
      setOpen(false);
      setForm({
        name: "",
        email: "",
        password: "",
        specialty: "",
        experience: "",
        fee: "",
      });
    } catch (err) {
      setSubmitError(extractError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (id) => {
    if (!confirm("Remove this doctor?")) return;
    try {
      await deleteUser(id);
      toast.success("Doctor removed");
      await load();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  return (
    <>
      <PageHeader
        title="Manage doctors"
        subtitle="Add, update or remove doctors from your network"
        actions={
          <button onClick={() => setOpen(true)} className="btn-primary">
            <FiPlus /> Add doctor
          </button>
        }
      />

      <div className="card p-4 md:p-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
          <SearchBar value={q} onChange={setQ} placeholder="Search doctors by name or email" />
          <div className="text-sm text-slate-500">
            {data.total} doctor{data.total !== 1 && "s"}
          </div>
        </div>

        {loading && <Loader />}
        <ErrorBanner message={error} onRetry={load} />

        {!loading && !error && data.items.length === 0 && (
          <EmptyState
            title="No doctors"
            hint={q ? "Try a different search." : "Add your first doctor to get started."}
          />
        )}

        {!loading && !error && data.items.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs font-semibold uppercase text-slate-500 tracking-wider">
                  <tr className="border-b border-slate-100">
                    <SortHeader label="Doctor" field="name" sort={sort} onSort={setSort} />
                    <th className="py-3 pr-3">Specialty</th>
                    <SortHeader label="Experience" field="experience" sort={sort} onSort={setSort} />
                    <SortHeader label="Fee" field="fee" sort={sort} onSort={setSort} />
                    <th className="py-3 pr-3">Status</th>
                    <th className="py-3 pr-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.items.map((d) => (
                    <tr key={d._id} className="hover:bg-slate-50">
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={d.name} src={d.avatar} size={36} />
                          <div>
                            <div className="font-semibold text-slate-800">{d.name}</div>
                            <div className="text-xs text-slate-500">{d.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-3">{d.specialty || "—"}</td>
                      <td className="py-3 pr-3">{d.experience || 0} yrs</td>
                      <td className="py-3 pr-3">₹ {d.fee || 0}</td>
                      <td className="py-3 pr-3">
                        <span
                          className={`chip ${
                            d.available !== false
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                              : "bg-slate-100 text-slate-700 ring-1 ring-slate-200"
                          }`}
                        >
                          {d.available !== false ? "Available" : "Off-duty"}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-right">
                        <button
                          onClick={() => remove(d._id)}
                          className="btn-ghost !px-2 !py-1.5 hover:!text-rose-600"
                          aria-label="Remove"
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={data.page || page}
              pages={data.pages}
              total={data.total}
              limit={data.limit || limit}
              onPage={setPage}
              onLimit={setLimit}
            />
          </>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add new doctor"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button
              form="add-doc"
              className="btn-primary"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Saving..." : "Save doctor"}
            </button>
          </>
        }
      >
        <form id="add-doc" onSubmit={addDoctor} className="space-y-4">
          {submitError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {submitError}
            </div>
          )}
          <div>
            <label className="label">Full name</label>
            <input
              required
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Dr. Full Name"
            />
          </div>
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              required
              className="input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="doctor@clinic.com"
            />
          </div>
          <div>
            <label className="label">Temporary password</label>
            <PasswordInput
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 6 characters"
              leadingIcon={null}
            />
            <p className="text-xs text-slate-400 mt-1.5">
              Share this with the doctor — they can change it after logging in.
            </p>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Practice details <span className="text-slate-400 font-normal">(optional)</span>
            </div>
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="label">Specialty</label>
                <input
                  className="input"
                  value={form.specialty}
                  onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                  placeholder="Cardiologist, Dermatologist, ..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Experience (yrs)</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={form.experience}
                    onChange={(e) => setForm({ ...form, experience: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={form.fee}
                    onChange={(e) => setForm({ ...form, fee: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}
