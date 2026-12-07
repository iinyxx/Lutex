"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import RolesDropdown from "@/components/ui/dropdowns/discord/RolesDropdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import useAutoRoleStore from "@/global/store/database/guilds/auto-role/AutoRoleStore";

type ComponentProps = {
    InitialInvite?: string;
    InitialTitle?: string;
    InitialRoles?: string[];
    InitialEnabled?: boolean;
    visible?: boolean;
    newData?: boolean;
    onClose: () => void;
};

export default function AddCustomInviteRole({
    InitialInvite,
    InitialRoles,
    InitialTitle,
    InitialEnabled = true,
    visible = false,
    newData = true,
    onClose,
}: ComponentProps) {
    const t = useTranslations("dashboard.auto-roles.custom-roles.add-invite");
    const { addCustomRoles } = useAutoRoleStore();
    const [roles, setRoles] = useState<string[]>([]);
    const [invite, setInvite] = useState("");
    const [title, setTitle] = useState("");
    useEffect(() => {
        if (visible) {
            setInvite(InitialInvite ?? "");
            setRoles(InitialRoles ?? []);
            setTitle(InitialTitle ?? "");
        }
    }, [InitialInvite, InitialRoles, InitialTitle, visible]);
    function handleAddRole(role: string) {
        setRoles((previous) =>
            previous.includes(role)
                ? previous.filter((id) => id !== role)
                : previous.length < 50
                  ? [...previous, role]
                  : previous,
        );
    }
    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!invite.trim() || !title.trim()) return;
        addCustomRoles({
            enabled: newData ? true : InitialEnabled,
            invite: invite.trim(),
            title: title.trim(),
            roles,
        });
        onClose();
    }
    return (
        <Dialog
            open={visible}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent className="max-h-[85dvh] overflow-y-auto rounded-2xl sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {t(newData ? "title" : "editTitle")}
                    </DialogTitle>
                    <DialogDescription>{t("description")}</DialogDescription>
                </DialogHeader>
                <form className="space-y-5" onSubmit={submit}>
                    <div className="space-y-2">
                        <label
                            htmlFor="invite-role-code"
                            className="text-sm font-medium text-foreground"
                        >
                            {t("invite-code")}
                        </label>
                        <Input
                            id="invite-role-code"
                            placeholder={t("invite-code-holder")}
                            value={invite}
                            onChange={(event) => setInvite(event.target.value)}
                            required
                            className="rounded-lg"
                        />
                    </div>
                    <div className="space-y-2">
                        <label
                            htmlFor="invite-role-title"
                            className="text-sm font-medium text-foreground"
                        >
                            {t("what-for")}
                        </label>
                        <Input
                            id="invite-role-title"
                            placeholder={t("what-for-holder")}
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            required
                            className="rounded-lg"
                        />
                    </div>
                    <div className="space-y-2">
                        <p className="text-sm font-medium text-foreground">
                            {t("roles-to-add")}
                        </p>
                        <RolesDropdown
                            selectedRoles={roles}
                            rolesChanged={(role) => handleAddRole(role.id)}
                        />
                        {roles.length >= 50 && (
                            <p className="text-sm text-destructive">
                                {t("max-reached")}
                            </p>
                        )}
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={onClose}>
                            {t("cancel")}
                        </Button>
                        <Button
                            type="submit"
                            disabled={!invite.trim() || !title.trim()}
                        >
                            {t(newData ? "add-role" : "save")}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
