'use client';
import './admin-glass.css';
import { useState } from 'react';
import { Pencil, Plus, Trash2, UsersRound, Sprout, BookOpen, ScanSearch, Flower2, TrendingUp, Activity, HeartPulse, BellRing, LayoutDashboard, Leaf } from 'lucide-react';
import { api, fmtDate, useFetch } from '@/lib/client';
import { useUser } from '@/components/AppShell';
import { Empty, ErrorNote, Field, PageHeader, Spinner, StatusBadge } from '@/components/ui';

const TABS = [['overview', 'Overview'], ['users', 'Users'], ['plants', 'Plants'], ['knowledge', 'AI knowledge'], ['diagnoses', 'Diagnoses']] as const;
type Tab = (typeof TABS)[number][0];

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('overview');

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: UsersRound },
    { id: 'plants', label: 'Plant Library', icon: Sprout },
    { id: 'knowledge', label: 'AI Knowledge', icon: BookOpen },
    { id: 'diagnoses', label: 'Diagnoses', icon: ScanSearch },
  ] as const;

  const heading = tabs.find((t) => t.id === tab);

  return (
    <main className="ig-admin">
      <div className="ig-admin-decor ig-admin-decor-one" />
      <div className="ig-admin-decor ig-admin-decor-two" />

      <header className="ig-admin-hero">
        <div>
          <div className="ig-admin-eyebrow">
            <Leaf size={15} />
            INTELLIGARDEN CONTROL CENTER
          </div>

          <h1>
            {tab === 'overview'
              ? 'Garden Overview'
              : heading?.label}
            <span className="ig-admin-heading-leaf"> ✿</span>
          </h1>

          <p>
            {tab === 'overview'
              ? 'A beautiful overview of your growing garden community.'
              : 'Manage your IntelliGarden ecosystem with care.'}
          </p>
        </div>

        <div className="ig-admin-hero-badge">
          <Sprout size={20} />
          <div>
            <strong>Admin Workspace</strong>
            <small>Grow with intelligence</small>
          </div>
        </div>
      </header>

      <nav className="ig-admin-tabs" role="tablist" aria-label="Admin sections">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`ig-admin-tab ${tab === id ? 'ig-admin-tab-active' : ''}`}
          >
            <Icon size={17} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <section className="ig-admin-body">
        {tab === 'overview' && <Overview />}
        {tab === 'users' && <Users />}
        {tab === 'plants' && <Plants />}
        {tab === 'knowledge' && <Knowledge />}
        {tab === 'diagnoses' && <Diagnoses />}
      </section>
    </main>
  );
}

function Overview() {
  const { data, error, loading } = useFetch<any>('/api/admin/stats');

  if (loading && !data) return <Spinner />;
  if (error) return <ErrorNote message={error} />;
  if (!data) return <Empty title="Statistics unavailable" />;

  const t = data.totals;

  const stats = [
    { label: 'Total Users', value: t.users, icon: UsersRound, tone: 'green' },
    { label: 'Plant Library', value: t.plants, icon: Sprout, tone: 'lime' },
    { label: 'AI Knowledge', value: t.knowledge, icon: BookOpen, tone: 'purple' },
    { label: 'Diagnoses', value: t.diagnoses, icon: ScanSearch, tone: 'blue' },
    { label: 'Garden Entries', value: t.gardens, icon: Flower2, tone: 'pink' },
    { label: 'New This Week', value: t.newUsers, icon: TrendingUp, tone: 'gold' },
  ];

  const statuses = data.diagnosesByStatus || [];
  const statusTotal = statuses.reduce(
    (sum: number, item: any) => sum + item.count,
    0
  );

  const statusColor = (status: string) => {
    if (status === 'healthy') return '#36965a';
    if (status === 'diseased') return '#e87969';
    return '#e5b452';
  };

  return (
    <div className="ig-admin-overview">
      <div className="ig-admin-section-title">
        <div>
          <span className="ig-admin-kicker">YOUR GARDEN AT A GLANCE</span>
          <h2>Dashboard Statistics</h2>
        </div>
        <span className="ig-admin-live">
          <span /> Live database data
        </span>
      </div>

      <div className="ig-admin-stats">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <div className="ig-admin-stat ig-glass" key={label}>
            <div className={`ig-admin-stat-icon ig-tone-${tone}`}>
              <Icon size={23} />
            </div>
            <div>
              <p>{label}</p>
              <strong>{value ?? 0}</strong>
            </div>
            <span className="ig-admin-stat-flower">✿</span>
          </div>
        ))}
      </div>

      <div className="ig-admin-charts">
        <section className="ig-glass ig-admin-panel">
          <div className="ig-admin-panel-heading">
            <div className="ig-admin-panel-icon">
              <HeartPulse size={20} />
            </div>
            <div>
              <h3>Plant Health Overview</h3>
              <p>Diagnosis results across the garden</p>
            </div>
          </div>

          {statuses.length === 0 ? (
            <p className="ig-admin-muted">No diagnoses recorded yet.</p>
          ) : (
            <>
              <div className="ig-admin-health-bar">
                {statuses.map((item: any) => (
                  <div
                    key={item.status}
                    style={{
                      width: `${statusTotal ? item.count / statusTotal * 100 : 0}%`,
                      backgroundColor: statusColor(item.status),
                    }}
                  />
                ))}
              </div>

              <div className="ig-admin-health-list">
                {statuses.map((item: any) => (
                  <div key={item.status}>
                    <span>
                      <i style={{ backgroundColor: statusColor(item.status) }} />
                      <StatusBadge status={item.status} />
                    </span>
                    <strong>{item.count}</strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="ig-glass ig-admin-panel">
          <div className="ig-admin-panel-heading">
            <div className="ig-admin-panel-icon">
              <Activity size={20} />
            </div>
            <div>
              <h3>Most Diagnosed Diseases</h3>
              <p>Common issues detected by Plant Doctor</p>
            </div>
          </div>

          {(data.topDiseases || []).length === 0 ? (
            <p className="ig-admin-muted">No diseases recorded yet.</p>
          ) : (
            <div className="ig-admin-data-list">
              {data.topDiseases.map((item: any, i: number) => (
                <div key={i}>
                  <span>
                    <span className="ig-admin-list-symbol">✿</span>
                    {item.plant}: {item.disease}
                  </span>
                  <strong>{item.count}</strong>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="ig-glass ig-admin-panel">
          <div className="ig-admin-panel-heading">
            <div className="ig-admin-panel-icon">
              <BellRing size={20} />
            </div>
            <div>
              <h3>Reminder Activity</h3>
              <p>Watering and plant care progress</p>
            </div>
          </div>

          {(data.remindersByStatus || []).length === 0 ? (
            <p className="ig-admin-muted">No reminders yet.</p>
          ) : (
            <div className="ig-admin-data-list">
              {data.remindersByStatus.map((item: any) => (
                <div key={item.status}>
                  <span className="capitalize">{item.status}</span>
                  <strong>{item.count}</strong>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="ig-glass ig-admin-panel">
          <div className="ig-admin-panel-heading">
            <div className="ig-admin-panel-icon">
              <Sprout size={20} />
            </div>
            <div>
              <h3>Plant Library Categories</h3>
              <p>Explore the variety in your collection</p>
            </div>
          </div>

          {(data.plantsByCategory || []).length === 0 ? (
            <p className="ig-admin-muted">No plants yet.</p>
          ) : (
            <div className="ig-admin-data-list">
              {data.plantsByCategory.map((item: any) => (
                <div key={item.category}>
                  <span>
                    <span className="ig-admin-list-symbol">❀</span>
                    {item.category}
                  </span>
                  <strong>{item.count}</strong>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="ig-admin-footer">
        <Sprout size={18} />
        Every healthy garden starts with good care.
        <span>IntelliGarden Admin</span>
      </div>
    </div>
  );
}
function Users() {
  const me = useUser();
  const { data, error, loading, reload } = useFetch<{ users: any[] }>('/api/admin/users');
  const [err, setErr] = useState('');
  async function setRole(id: string, role: string) { setErr(''); await api(`/api/admin/users/${id}`, { method: 'PATCH', json: { role } }).catch((e) => setErr(e.message)); reload(); }
  async function remove(u: any) {
    if (!confirm(`Delete ${u.name} and all of their garden data? This cannot be undone.`)) return;
    setErr(''); await api(`/api/admin/users/${u._id}`, { method: 'DELETE' }).catch((e) => setErr(e.message)); reload();
  }
  if (loading && !data) return <Spinner />;
  return (
    <div className="space-y-3">
      <ErrorNote message={error || err} />
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-sage/60 text-bark"><tr><th className="p-3 font-medium">Name</th><th className="p-3 font-medium">City</th><th className="p-3 font-medium">Plants</th><th className="p-3 font-medium">Checks</th><th className="p-3 font-medium">Joined</th><th className="p-3 font-medium">Role</th><th className="p-3" /></tr></thead>
          <tbody>
            {data?.users.map((u) => (
              <tr key={u._id} className="border-b border-sage/30 last:border-0">
                <td className="p-3"><p className="font-medium">{u.name}</p><p className="text-xs text-bark">{u.email}</p></td>
                <td className="p-3">{u.location?.city}</td><td className="p-3">{u.plants}</td><td className="p-3">{u.diagnoses}</td><td className="p-3 whitespace-nowrap">{fmtDate(u.createdAt)}</td>
                <td className="p-3">
                  <select aria-label={`Role for ${u.name}`} className="input w-auto py-1" value={u.role} disabled={u._id === me.id} onChange={(e) => setRole(u._id, e.target.value)}><option value="user">User</option><option value="admin">Admin</option></select>
                </td>
                <td className="p-3 text-right">{u._id !== me.id && <button className="btn-danger btn-sm" onClick={() => remove(u)}><Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const blankPlant = () => ({ name: '', scientificName: '', category: 'Vegetable', description: '', mlPlant: '', wateringIntervalDays: 3, fertilizerIntervalDays: 0,
  care: { watering: '', sunlight: '', soil: '', temperature: '', humidity: '', fertilizer: '', growthStages: '', seasonalCare: '' }, diseases: '' });

function Plants() {
  const { data, error, loading, reload } = useFetch<{ plants: any[] }>('/api/plants');
  const [form, setForm] = useState<any>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  function open(p?: any) {
    setErr('');
    setEditId(p?._id || null);
    setForm(p ? {
      ...p, care: { ...p.care, growthStages: (p.care?.growthStages || []).join('\n') },
      diseases: (p.diseases || []).map((d: any) => `${d.name} | ${d.symptoms || ''} | ${d.treatment || ''}`).join('\n'),
    } : blankPlant());
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr('');
    const diseases = String(form.diseases).split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
      const [name, symptoms, ...rest] = l.split('|').map((s) => s.trim());
      return { name, symptoms: symptoms || '', treatment: rest.join(' | ') };
    });
    const body = { ...form, diseases, care: { ...form.care, growthStages: String(form.care.growthStages).split('\n') } };
    try {
      await (editId ? api(`/api/admin/plants/${editId}`, { method: 'PUT', json: body }) : api('/api/admin/plants', { json: body }));
      setForm(null); reload();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  }

  async function remove(p: any) {
    if (!confirm(`Delete ${p.name} from the library?`)) return;
    setErr(''); await api(`/api/admin/plants/${p._id}`, { method: 'DELETE' }).catch((e) => setErr(e.message)); reload();
  }

  const c = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, care: { ...form.care, [k]: e.target.value } });
  const t = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  if (form) {
    return (
      <form onSubmit={save} className="card space-y-3 p-5">
        <h2 className="text-lg font-semibold">{editId ? `Edit ${form.name}` : 'Add a plant'}</h2>
        <ErrorNote message={err} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name"><input className="input" required value={form.name} onChange={t('name')} /></Field>
          <Field label="Scientific name"><input className="input" value={form.scientificName} onChange={t('scientificName')} /></Field>
          <Field label="Category"><input className="input" value={form.category} onChange={t('category')} /></Field>
          <Field label="ML plant name" hint="Lower-case name the ML model returns (e.g. tomato). Leave empty if Plant Doctor can't check it."><input className="input" value={form.mlPlant} onChange={t('mlPlant')} /></Field>
          <Field label="Water every (days)"><input className="input" type="number" min={0} value={form.wateringIntervalDays} onChange={(e) => setForm({ ...form, wateringIntervalDays: Number(e.target.value) })} /></Field>
          <Field label="Fertilise every (days)" hint="0 means no fertiliser reminder."><input className="input" type="number" min={0} value={form.fertilizerIntervalDays} onChange={(e) => setForm({ ...form, fertilizerIntervalDays: Number(e.target.value) })} /></Field>
        </div>
        <Field label="Description"><textarea className="input" rows={2} value={form.description} onChange={t('description')} /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          {(['watering', 'sunlight', 'soil', 'temperature', 'humidity', 'fertilizer'] as const).map((k) => <Field key={k} label={k[0].toUpperCase() + k.slice(1)}><textarea className="input" rows={2} value={form.care[k]} onChange={c(k)} /></Field>)}
        </div>
        <Field label="Seasonal care"><textarea className="input" rows={2} value={form.care.seasonalCare} onChange={c('seasonalCare')} /></Field>
        <Field label="Growth stages" hint="One per line."><textarea className="input" rows={3} value={form.care.growthStages} onChange={c('growthStages')} /></Field>
        <Field label="Diseases" hint="One per line in this format: Name | Symptoms | Treatment"><textarea className="input font-mono text-xs" rows={5} value={form.diseases} onChange={t('diseases')} /></Field>
        <div className="flex gap-2"><button className="btn-primary" disabled={busy}>{busy ? 'Savingâ€¦' : 'Save plant'}</button><button type="button" className="btn-ghost" onClick={() => setForm(null)}>Cancel</button></div>
      </form>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end"><button className="btn-primary" onClick={() => open()}><Plus className="h-4 w-4" aria-hidden /> Add plant</button></div>
      <ErrorNote message={error || err} />
      {loading && !data ? <Spinner /> : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {data?.plants.map((p) => (
            <li key={p._id} className="card flex items-center justify-between gap-2 p-3 text-sm">
              <div className="min-w-0"><p className="truncate font-medium">{p.name}</p><p className="text-xs text-bark">{p.category} Â· {p.diseases?.length || 0} diseases{p.mlPlant ? ' Â· Plant Doctor' : ''}</p></div>
              <div className="flex gap-1"><button className="btn-ghost btn-sm" aria-label={`Edit ${p.name}`} onClick={() => open(p)}><Pencil className="h-3.5 w-3.5" /></button><button className="btn-danger btn-sm" aria-label={`Delete ${p.name}`} onClick={() => remove(p)}><Trash2 className="h-3.5 w-3.5" /></button></div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Knowledge() {
  const { data, error, loading, reload } = useFetch<{ entries: any[] }>('/api/admin/knowledge');
  const [form, setForm] = useState<{ id?: string; title: string; content: string; tags: string } | null>(null);
  const [err, setErr] = useState('');
  async function save(e: React.FormEvent) {
    e.preventDefault(); setErr('');
    try {
      await (form!.id ? api(`/api/admin/knowledge/${form!.id}`, { method: 'PUT', json: form }) : api('/api/admin/knowledge', { json: form }));
      setForm(null); reload();
    } catch (e: any) { setErr(e.message); }
  }
  async function remove(id: string) { if (confirm('Delete this knowledge entry?')) { await api(`/api/admin/knowledge/${id}`, { method: 'DELETE' }).catch((e) => setErr(e.message)); reload(); } }

  if (form) return (
    <form onSubmit={save} className="card space-y-3 p-5">
      <h2 className="text-lg font-semibold">{form.id ? 'Edit entry' : 'Add knowledge entry'}</h2>
      <ErrorNote message={err} />
      <Field label="Title"><input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
      <Field label="Content" hint="Plain, practical guidance. The assistant retrieves entries that match a user's question."><textarea className="input" rows={6} required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} /></Field>
      <Field label="Tags" hint="Comma separated, e.g. watering, heat"><input className="input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} /></Field>
      <div className="flex gap-2"><button className="btn-primary">Save entry</button><button type="button" className="btn-ghost" onClick={() => setForm(null)}>Cancel</button></div>
    </form>
  );
  return (
    <div className="space-y-3">
      <div className="flex justify-end"><button className="btn-primary" onClick={() => setForm({ title: '', content: '', tags: '' })}><Plus className="h-4 w-4" aria-hidden /> Add entry</button></div>
      <ErrorNote message={error || err} />
      {loading && !data ? <Spinner /> : data?.entries.length === 0 ? <Empty title="No knowledge entries">Run the seed script or add your own.</Empty> : (
        <ul className="space-y-2">
          {data?.entries.map((k) => (
            <li key={k._id} className="card p-3 text-sm">
              <div className="flex items-start justify-between gap-2"><div><p className="font-medium">{k.title}</p><p className="text-xs text-bark">{(k.tags || []).join(', ')}</p></div>
                <div className="flex gap-1"><button className="btn-ghost btn-sm" aria-label={`Edit ${k.title}`} onClick={() => setForm({ id: k._id, title: k.title, content: k.content, tags: (k.tags || []).join(', ') })}><Pencil className="h-3.5 w-3.5" /></button><button className="btn-danger btn-sm" aria-label={`Delete ${k.title}`} onClick={() => remove(k._id)}><Trash2 className="h-3.5 w-3.5" /></button></div></div>
              <p className="mt-2 line-clamp-2 text-bark">{k.content}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Diagnoses() {
  const { data, error, loading, reload } = useFetch<{ items: any[] }>('/api/admin/diagnoses');
  const [err, setErr] = useState('');
  async function remove(id: string) { if (confirm('Delete this diagnosis record and its photo?')) { await api(`/api/admin/diagnoses/${id}`, { method: 'DELETE' }).catch((e) => setErr(e.message)); reload(); } }
  if (loading && !data) return <Spinner />;
  return (
    <div className="space-y-3">
      <ErrorNote message={error || err} />
      {data?.items.length === 0 ? <Empty title="No diagnoses yet" /> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-sage/60 text-bark"><tr><th className="p-3 font-medium">Photo</th><th className="p-3 font-medium">Result</th><th className="p-3 font-medium">User</th><th className="p-3 font-medium">Date</th><th className="p-3" /></tr></thead>
            <tbody>
              {data?.items.map((d) => (
                <tr key={d._id} className="border-b border-sage/30 last:border-0">
                  <td className="p-3">{d.imagePath ? <img src={`/api/diagnoses/${d._id}/image`} alt="" className="h-10 w-10 rounded object-cover" /> : null}</td>
                  <td className="p-3"><p>{d.plantPrediction}{d.healthStatus === 'diseased' ? `: ${d.diseasePrediction}` : ''}</p><p className="text-xs text-bark">{Math.round((d.confidence || 0) * 100)}% Â· <StatusBadge status={d.healthStatus} />{d.demo ? ' Â· demo' : ''}</p></td>
                  <td className="p-3">{d.user?.name || 'Deleted user'}</td><td className="p-3 whitespace-nowrap">{fmtDate(d.createdAt)}</td>
                  <td className="p-3 text-right"><button className="btn-danger btn-sm" aria-label="Delete diagnosis" onClick={() => remove(d._id)}><Trash2 className="h-3.5 w-3.5" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}


