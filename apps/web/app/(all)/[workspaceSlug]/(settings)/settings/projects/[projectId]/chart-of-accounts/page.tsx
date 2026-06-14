import { observer } from "mobx-react";
import { useState } from "react";
import useSWR from "swr";
import { useTranslation } from "@plane/i18n";
import { Button } from "@plane/propel/button";
import { CloseIcon, EditIcon } from "@plane/propel/icons";
import { CustomMenu } from "@plane/ui";
import { Input } from "@plane/ui";
import { EUserPermissions, EUserPermissionsLevel } from "@plane/constants";
import { NotAuthorizedView } from "@/components/auth-screens/not-authorized-view";
import { PageHead } from "@/components/core/page-title";
import { SettingsContentWrapper } from "@/components/settings/content-wrapper";
import { SettingsHeading } from "@/components/settings/heading";
import { useProject } from "@/hooks/store/use-project";
import { useUserPermissions } from "@/hooks/store/user";
import type { Route } from "./+types/page";
import { ChartOfAccountsProjectSettingsHeader } from "./header";

type COAEntry = { id: string; code: string; name: string; description: string };

function ChartOfAccountsSettingsPage({ params }: Route.ComponentProps) {
  const { workspaceSlug, projectId } = params;
  const { t } = useTranslation();
  const { currentProjectDetails } = useProject();
  const { workspaceUserInfo, allowPermissions } = useUserPermissions();
  const isEditable = allowPermissions([EUserPermissions.ADMIN], EUserPermissionsLevel.PROJECT);
  const [showForm, setShowForm] = useState(false);
  const [editEntry, setEditEntry] = useState<COAEntry | null>(null);
  const [deleteEntry, setDeleteEntry] = useState<COAEntry | null>(null);
  const [formCode, setFormCode] = useState("");
  const [formName, setFormName] = useState("");

  const apiPath = `/api/workspaces/${workspaceSlug}/projects/${projectId}/chart-of-accounts/`;
  const { data: accounts, mutate } = useSWR<COAEntry[]>(apiPath, async (url: string) => {
    const res = await fetch(url, { credentials: "include" });
    if (!res.ok) return [];
    return res.json();
  });

  const openAdd = () => { setFormCode(""); setFormName(""); setShowForm(true); };
  const openEdit = (a: COAEntry) => { setEditEntry(a); setFormCode(a.code); setFormName(a.name); };
  const closeForm = () => { setShowForm(false); setEditEntry(null); };

  const submit = async () => {
    if (!formCode.trim() || !formName.trim()) return;
    if (editEntry) {
      await fetch(`${apiPath}${editEntry.id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ code: formCode.trim(), name: formName.trim() }),
      });
    } else {
      await fetch(apiPath, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ code: formCode.trim(), name: formName.trim() }),
      });
    }
    closeForm();
    mutate();
  };

  const remove = async () => {
    if (!deleteEntry) return;
    await fetch(`${apiPath}${deleteEntry.id}/`, { method: "DELETE", credentials: "include" });
    setDeleteEntry(null);
    mutate();
  };

  const pageTitle = currentProjectDetails?.name ? `${currentProjectDetails.name} - Chart of Accounts` : undefined;

  if (workspaceUserInfo && !isEditable)
    return <NotAuthorizedView section="settings" isProjectView className="h-auto" />;

  return (
    <SettingsContentWrapper header={<ChartOfAccountsProjectSettingsHeader />}>
      <PageHead title={pageTitle} />
      <section className="w-full">
        <SettingsHeading
          title={t("common.chart_of_account")}
          description="Manage chart of accounts for this project."
          control={
            isEditable && (
              <Button variant="primary" size="lg" onClick={openAdd}>
                Add Account
              </Button>
            )
          }
        />
        <div className="mt-6 w-full">
          {showForm && (
            <div className="my-2 w-full rounded-sm border-[0.5px] border-subtle bg-surface-1 px-3.5 py-3">
              <div className="flex items-center gap-3">
                <Input
                  type="text"
                  value={formCode}
                  onChange={(e) => setFormCode(e.target.value)}
                  placeholder="Code"
                  className="w-24"
                  inputSize="xs"
                  autoFocus
                />
                <Input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Account name"
                  className="flex-1"
                  inputSize="xs"
                />
                <Button variant="primary" size="sm" onClick={submit}>
                  {editEntry ? "Save" : "Add"}
                </Button>
                <Button variant="secondary" size="sm" onClick={closeForm}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
          <div className="mt-3 space-y-3">
            {(accounts || []).map((a) => (
              <div key={a.id} className="rounded-sm">
                {editEntry?.id === a.id ? (
                  <div className="border-[0.5px] border-subtle bg-surface-1 px-3.5 py-3">
                    <div className="flex items-center gap-3">
                      <Input type="text" value={formCode} onChange={(e) => setFormCode(e.target.value)} className="w-24" inputSize="xs" autoFocus />
                      <Input type="text" value={formName} onChange={(e) => setFormName(e.target.value)} className="flex-1" inputSize="xs" />
                      <Button variant="primary" size="sm" onClick={submit}>Save</Button>
                      <Button variant="secondary" size="sm" onClick={closeForm}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <div className="group relative flex items-center justify-between border-[0.5px] border-subtle bg-surface-1 px-3.5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="text-body-xs-medium font-mono text-secondary">{a.code}</span>
                      <span className="text-body-xs-regular">{a.name}</span>
                    </div>
                    {isEditable && (
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                        <button onClick={() => openEdit(a)} className="grid h-6 w-6 place-items-center rounded-sm hover:bg-layer-2">
                          <EditIcon className="h-3.5 w-3.5 text-secondary" />
                        </button>
                        <CustomMenu placement="bottom-end" customButton={
                          <button className="grid h-6 w-6 place-items-center rounded-sm hover:bg-layer-2">
                            <CloseIcon className="h-3.5 w-3.5 text-secondary" />
                          </button>
                        }>
                          <CustomMenu.MenuItem onClick={() => setDeleteEntry(a)}>
                            <span className="text-danger-primary">Delete</span>
                          </CustomMenu.MenuItem>
                        </CustomMenu>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
      {deleteEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="rounded-lg bg-surface-1 p-6 shadow-raised-200 w-80">
            <p className="text-body-sm-medium mb-1">Delete account?</p>
            <p className="text-body-xs-regular text-secondary mb-4">
              {deleteEntry.code} - {deleteEntry.name}
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setDeleteEntry(null)}>Cancel</Button>
              <Button variant="primary" size="sm" onClick={remove}>Delete</Button>
            </div>
          </div>
        </div>
      )}
    </SettingsContentWrapper>
  );
}

export default observer(ChartOfAccountsSettingsPage);
