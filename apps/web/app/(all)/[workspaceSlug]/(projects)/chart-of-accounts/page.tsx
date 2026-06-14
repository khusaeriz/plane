import { observer } from "mobx-react";
import { useState } from "react";
import useSWR from "swr";
import { useTranslation } from "@plane/i18n";
import { Button } from "@plane/propel/button";
import { Input } from "@plane/ui";
import { EditIcon, CloseIcon } from "@plane/propel/icons";
import { EUserPermissions, EUserPermissionsLevel } from "@plane/constants";
import { PageHead } from "@/components/core/page-title";
import { useWorkspace } from "@/hooks/store/use-workspace";
import { useUserPermissions } from "@/hooks/store/user";
import type { Route } from "./+types/page";

type COA = { id: string; code: string; name: string; category: string };

function Page({ params }: Route.ComponentProps) {
  const { workspaceSlug } = params;
  const { t } = useTranslation();
  const { currentWorkspace } = useWorkspace();
  const { allowPermissions } = useUserPermissions();
  const canAdmin = allowPermissions([EUserPermissions.ADMIN], EUserPermissionsLevel.WORKSPACE);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [cat, setCat] = useState("");
  const [del, setDel] = useState<COA | null>(null);
  const [edit, setEdit] = useState<COA | null>(null);
  const [editCode, setEditCode] = useState("");
  const [editName, setEditName] = useState("");
  const [editCat, setEditCat] = useState("");
  const [showForm, setShowForm] = useState(false);

  const api = `/api/workspaces/${workspaceSlug}/chart-of-accounts/`;
  const { data, mutate } = useSWR<COA[]>(api, (u) => fetch(u, { credentials: "include" }).then((r) => r.json()));
  const accounts = Array.isArray(data) ? data : [];

  const add = async () => {
    if (!code.trim() || !name.trim()) return;
    await fetch(api, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ code: code.trim(), name: name.trim(), category: cat }) });
    setCode(""); setName(""); setCat(""); setShowForm(false); mutate();
  };
  const saveEdit = async () => {
    if (!edit) return;
    await fetch(`${api}${edit.id}/`, { method: "PATCH", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ code: editCode.trim(), name: editName.trim(), category: editCat }) });
    setEdit(null); mutate();
  };
  const remove = async () => { if (!del) return; await fetch(`${api}${del.id}/`, { method: "DELETE", credentials: "include" }); setDel(null); mutate(); };

  return (
    <div className="flex h-full flex-col p-6">
      <PageHead title={currentWorkspace?.name ? `${currentWorkspace.name} - ${t("common.chart_of_account")}` : undefined} />
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">{t("common.chart_of_account")}</h2>
          <p className="text-sm text-secondary mt-1">Manage chart of accounts for this workspace.</p>
        </div>
        {canAdmin && <Button variant="primary" size="lg" onClick={() => { setCode(""); setName(""); setCat(""); setShowForm(true); }}>Add account</Button>}
      </div>
      <div className="mt-6 space-y-4">
        {showForm && (
          <div className="rounded-sm border-[0.5px] border-subtle bg-surface-1 px-3.5 py-3">
            <div className="flex items-center gap-3">
              <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code" className="w-24" inputSize="xs" autoFocus />
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className="flex-1" inputSize="xs" />
              <select value={cat} onChange={(e) => setCat(e.target.value)} className="h-7 rounded-sm border-[0.5px] border-strong bg-layer-2 px-2 text-xs">
                <option value="">-</option>
                <option value="OPEX">OPEX</option>
                <option value="CAPEX">CAPEX</option>
              </select>
              <Button variant="primary" size="sm" onClick={add}>Add</Button>
              <Button variant="secondary" size="sm" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </div>
        )}
        <div className="space-y-3">
          {accounts.map((a) => (
            <div key={a.id} className="rounded-sm">
              {edit?.id === a.id ? (
                <div className="border-[0.5px] border-subtle bg-surface-1 px-3.5 py-3">
                  <div className="flex items-center gap-3">
                    <Input value={editCode} onChange={(e) => setEditCode(e.target.value)} className="w-24" inputSize="xs" autoFocus />
                    <Input value={editName} onChange={(e) => setEditName(e.target.value)} className="flex-1" inputSize="xs" />
                    <select value={editCat} onChange={(e) => setEditCat(e.target.value)} className="h-7 rounded-sm border-[0.5px] border-strong bg-layer-2 px-2 text-xs">
                      <option value="">-</option>
                      <option value="OPEX">OPEX</option>
                      <option value="CAPEX">CAPEX</option>
                    </select>
                    <Button variant="primary" size="sm" onClick={saveEdit}>Save</Button>
                    <Button variant="secondary" size="sm" onClick={() => setEdit(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className="group flex items-center justify-between border-[0.5px] border-subtle bg-surface-1 px-3.5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm text-secondary">{a.code}</span>
                    <span className="text-sm">{a.name}</span>
                    {a.category && <span className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${a.category === "CAPEX" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"}`}>{a.category}</span>}
                  </div>
                  {canAdmin && (
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100">
                      <button onClick={() => { setEdit(a); setEditCode(a.code); setEditName(a.name); setEditCat(a.category || ""); }} className="grid h-6 w-6 place-items-center rounded hover:bg-layer-2">
                        <EditIcon className="h-3.5 w-3.5 text-secondary" />
                      </button>
                      <button onClick={() => setDel(a)} className="grid h-6 w-6 place-items-center rounded hover:bg-layer-2">
                        <CloseIcon className="h-3.5 w-3.5 text-secondary" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      {del && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"><div className="rounded-lg bg-surface-1 p-6 w-80 shadow-raised-200"><p className="mb-1 font-medium">Delete account?</p><p className="text-sm text-secondary mb-4">{del.code} - {del.name}</p><div className="flex justify-end gap-2"><Button variant="secondary" size="sm" onClick={() => setDel(null)}>Cancel</Button><Button variant="primary" size="sm" onClick={remove}>Delete</Button></div></div></div>}
    </div>
  );
}

export default observer(Page);
