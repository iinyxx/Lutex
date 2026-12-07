"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import RolesDropdown from "@/components/ui/dropdowns/discord/RolesDropdown";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import useGuildDashboardPermissionsStore from "@/global/store/database/guilds/dashboard-permissions/DashboardPermissionsStore";

export default function DashPermsAddRole({
    page,
    existingRoles,
}: {
    page: string;
    existingRoles: string[];
}) {
    const t = useTranslations("dashboard.dashboard-permissions");
    const labels = useTranslations("sidebar_component.channels_label");
    const addRole = useGuildDashboardPermissionsStore((state) => state.addRole);
    const [open, setOpen] = useState(false);
    const [role, setRole] = useState("");
    const [permission, setPermission] = useState("");
    const duplicate = existingRoles.includes(role);
    const onOpenChange = (value: boolean) => {
        setOpen(value);
        if (!value) {
            setRole("");
            setPermission("");
        }
    };
    return (
        <>
            <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setOpen(true)}
            >
                <Plus />
                {t("buttons.add_role")}
            </Button>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="rounded-2xl sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{t("buttons.add_role")}</DialogTitle>
                        <DialogDescription>
                            {t("addRoleDescription", { page: labels(page) })}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-5">
                        <div className="space-y-2">
                            <p className="text-sm font-medium">
                                {t("add_role.role")}
                            </p>
                            <RolesDropdown
                                selectedRoles={role ? [role] : []}
                                rolesChanged={(selected) =>
                                    setRole((current) =>
                                        current === selected.id
                                            ? ""
                                            : selected.id,
                                    )
                                }
                                showSelected
                            />
                            {duplicate && (
                                <p
                                    role="status"
                                    className="text-sm text-destructive"
                                >
                                    {t("roleAlreadyAdded")}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <p className="text-sm font-medium">
                                {t("add_role.permission")}
                            </p>
                            <Select
                                value={permission}
                                onValueChange={setPermission}
                            >
                                <SelectTrigger
                                    aria-label={t("add_role.permission")}
                                    className="w-full rounded-lg"
                                >
                                    <SelectValue
                                        placeholder={t("add_role.permission")}
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    {(
                                        [
                                            "block",
                                            "read_only",
                                            "full_access",
                                        ] as const
                                    ).map((option, index) => (
                                        <SelectItem
                                            key={option}
                                            value={String(index)}
                                        >
                                            {t(
                                                `permissions_options.${option}.title`,
                                            )}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {permission && (
                                <p className="text-sm text-muted-foreground">
                                    {t(
                                        `permissions_options.${(["block", "read_only", "full_access"] as const)[Number(permission)]}.description`,
                                    )}
                                </p>
                            )}
                        </div>
                        <div className="flex justify-end">
                            <Button
                                type="button"
                                disabled={!role || !permission || duplicate}
                                onClick={() => {
                                    addRole(
                                        page,
                                        Number(permission) as 0 | 1 | 2,
                                        role,
                                    );
                                    onOpenChange(false);
                                }}
                            >
                                {t("buttons.save")}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
