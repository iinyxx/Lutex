import Checkbox from "@/components/ui/checkboxes/default/Checkbox";
import Icons from "@/components/ui/Icons";
import useAutoRoleStore, {
    customRoles,
} from "@/global/store/database/guilds/auto-role/AutoRoleStore";
import { LegacyColumnDef } from "@tanstack/react-table/legacy";
import { useTranslations } from "next-intl";

export const useAutoRoleColumns = (
    handleClicked: (inviteCode: customRoles) => void,
): LegacyColumnDef<customRoles, unknown>[] => {
    const t = useTranslations("dashboard.auto-roles.custom-roles");
    const { removeCustomInvites } = useAutoRoleStore();

    return [
        {
            id: "select",
            header: ({ table }) => (
                <Checkbox
                    checked={table.getIsAllPageRowsSelected()}
                    onChange={(value) =>
                        table.toggleAllPageRowsSelected(!!value)
                    }
                    aria-label="Select all"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "title",
            header: t("columns.title"),
        },
        {
            accessorKey: "invite",
            header: t("columns.code"),
        },
        {
            id: "actions",
            cell: ({ row }) => {
                try {
                    const invite = row?.original;
                    if (!invite?.invite) return <></>;

                    return (
                        <div className="flex items-end outline-none gap-2">
                            <Icons
                                IconName="brush"
                                height={30}
                                width={30}
                                className="bg-bot-color-glass text-bot-color p-2 rounded-lg cursor-pointer flex ml-auto mr-0"
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleClicked(invite);
                                }}
                            />
                            <Icons
                                IconName="trash"
                                height={30}
                                width={30}
                                className="bg-danger-glass text-danger p-2 rounded-lg cursor-pointer"
                                onClick={() =>
                                    removeCustomInvites([invite.invite])
                                }
                            />
                        </div>
                    );
                } catch {
                    return null;
                }
            },
        },
    ];
};
