"use client";

import { Bot, UsersRound } from "lucide-react";
import { useTranslations } from "next-intl";
import RolesDropdown from "@ui/dropdowns/discord/RolesDropdown";
import { Switch } from "@/components/ui/switch";
import useAutoRoleStore from "@store/database/guilds/auto-role/AutoRoleStore";

export default function AutoRolesMainRoles() {
    const t = useTranslations("dashboard.auto-roles.main-roles");
    const {
        AutoRole,
        toggleMemberRoles,
        toggleBotsRoles,
        addBotsRoles,
        addMembersRoles,
    } = useAutoRoleStore();
    const groups = [
        {
            id: "members" as const,
            icon: UsersRound,
            data: AutoRole.members,
            toggle: toggleMemberRoles,
            change: addMembersRoles,
        },
        {
            id: "bots" as const,
            icon: Bot,
            data: AutoRole.bots,
            toggle: toggleBotsRoles,
            change: addBotsRoles,
        },
    ];

    return (
        <section className="space-y-4">
            <div>
                <h1 className="text-xl font-semibold tracking-tight text-foreground">
                    {t("title")}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    {t("description")}
                </p>
            </div>
            <div className="grid gap-3 lg:grid-cols-2">
                {groups.map(({ id, icon: Icon, data, toggle, change }) => (
                    <section
                        key={id}
                        className="rounded-xl border border-border/60 bg-card p-4 sm:p-5"
                    >
                        <div className="flex items-start gap-3">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                                <Icon className="size-4" aria-hidden="true" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <h2
                                    id={`auto-role-${id}`}
                                    className="text-sm font-semibold text-foreground"
                                >
                                    {t(`${id}.title`)}
                                </h2>
                                <p className="mt-1 text-sm leading-5 text-muted-foreground">
                                    {t(`${id}.description`)}
                                </p>
                            </div>
                            <Switch
                                checked={data.enabled}
                                aria-labelledby={`auto-role-${id}`}
                                onCheckedChange={toggle}
                            />
                        </div>
                        {data.enabled && (
                            <div className="mt-4">
                                <RolesDropdown
                                    selectedRoles={data.roles}
                                    rolesChanged={(role) => change(role.id, t)}
                                />
                            </div>
                        )}
                    </section>
                ))}
            </div>
        </section>
    );
}
