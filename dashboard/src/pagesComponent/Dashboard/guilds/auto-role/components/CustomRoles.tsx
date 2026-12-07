"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Pencil, Plus, Ticket, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import useAutoRoleStore, {
    type customRoles,
} from "@store/database/guilds/auto-role/AutoRoleStore";
import AddCustomInviteRole from "./addCustomRole";

const defaultData: customRoles = {
    invite: "",
    title: "",
    enabled: true,
    roles: [],
};

export default function CustomAutoRoles() {
    const t = useTranslations("dashboard.auto-roles.custom-roles");
    const [open, setOpen] = useState(false);
    const [data, setData] = useState<customRoles>(defaultData);
    const [selected, setSelected] = useState<string[]>([]);
    const { AutoRole, removeCustomInvites } = useAutoRoleStore();
    const rows = AutoRole.custom;
    const selectedRows = selected.filter((invite) =>
        rows.some((row) => row.invite === invite),
    );
    function edit(row: customRoles) {
        setData(row);
        setOpen(true);
    }
    function remove(invites: string[]) {
        removeCustomInvites(invites);
        setSelected((previous) =>
            previous.filter((invite) => !invites.includes(invite)),
        );
    }

    return (
        <section className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold tracking-tight text-foreground">
                        {t("title")}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {t("desc")}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {selectedRows.length > 0 && (
                        <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => remove(selectedRows)}
                        >
                            <Trash2 />
                            {t("deleteSelected", {
                                count: selectedRows.length,
                            })}
                        </Button>
                    )}
                    <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => edit(defaultData)}
                    >
                        <Plus />
                        {t("add-role")}
                    </Button>
                </div>
            </div>
            {rows.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-border/60 bg-card px-5 py-10 text-center">
                    <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                        <Ticket className="size-5" />
                    </span>
                    <p className="text-sm font-medium text-foreground">
                        {t("no-custom-roles")}
                    </p>
                    <p className="max-w-md text-sm text-muted-foreground">
                        {t("desc")}
                    </p>
                </div>
            ) : (
                <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
                    <label className="flex items-center gap-3 border-b border-border/50 px-4 py-3 text-xs font-medium text-muted-foreground sm:px-5">
                        <input
                            type="checkbox"
                            checked={selectedRows.length === rows.length}
                            onChange={(event) =>
                                setSelected(
                                    event.target.checked
                                        ? rows.map((row) => row.invite)
                                        : [],
                                )
                            }
                            className="size-4 accent-foreground"
                        />
                        {t("selectAll")}
                    </label>
                    {rows.map((row) => (
                        <div
                            key={row.invite}
                            className="flex items-center gap-3 border-b border-border/50 px-4 py-4 last:border-0 sm:px-5"
                        >
                            <input
                                type="checkbox"
                                checked={selectedRows.includes(row.invite)}
                                onChange={() =>
                                    setSelected((previous) =>
                                        previous.includes(row.invite)
                                            ? previous.filter(
                                                  (id) => id !== row.invite,
                                              )
                                            : [...previous, row.invite],
                                    )
                                }
                                aria-label={t("selectInvite", {
                                    name: row.title,
                                })}
                                className="size-4 shrink-0 accent-foreground"
                            />
                            <div className="min-w-0 flex-1">
                                <h3 className="truncate text-sm font-semibold text-foreground">
                                    {row.title}
                                </h3>
                                <p className="mt-1 truncate text-xs text-muted-foreground">
                                    <span dir="ltr">{row.invite}</span> ·{" "}
                                    {t("roleCount", {
                                        count: row.roles.length,
                                    })}
                                </p>
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                aria-label={t("editInvite", {
                                    name: row.title,
                                })}
                                onClick={() => edit(row)}
                            >
                                <Pencil />
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                className="text-muted-foreground hover:text-destructive"
                                aria-label={t("deleteInvite", {
                                    name: row.title,
                                })}
                                onClick={() => remove([row.invite])}
                            >
                                <Trash2 />
                            </Button>
                        </div>
                    ))}
                </div>
            )}
            <AddCustomInviteRole
                InitialInvite={data.invite}
                InitialRoles={data.roles}
                InitialTitle={data.title}
                InitialEnabled={data.enabled}
                visible={open}
                onClose={() => setOpen(false)}
                newData={!data.invite}
            />
        </section>
    );
}
