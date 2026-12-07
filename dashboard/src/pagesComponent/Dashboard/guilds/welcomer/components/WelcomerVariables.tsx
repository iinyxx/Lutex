"use client";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
const variables = [
    "member",
    "memberName",
    "memberUsername",
    "memberId",
    "memberCreated",
    "inviter",
    "invites",
    "inviterName",
    "inviterUsername",
    "inviterId",
    "inviterCreated",
    "inviterJoined",
    "fakeInvites",
    "leaves",
    "guild",
    "guildCount",
] as const;
export default function WelcomerVariables({
    onInsert,
}: {
    onInsert: (value: string) => void;
}) {
    const t = useTranslations("dashboard.welcomer");
    return (
        <details>
            <summary className="cursor-pointer text-sm font-medium text-foreground">
                {t("variablesTitle")}
            </summary>
            <p className="mt-2 text-sm text-muted-foreground">
                {t("variablesHint")}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
                {variables.map((key) => (
                    <Button
                        key={key}
                        type="button"
                        size="sm"
                        variant="secondary"
                        className="h-8 font-mono text-xs"
                        title={t(`variables.${key}`)}
                        onClick={() => onInsert(`[${key}]`)}
                    >{`[${key}]`}</Button>
                ))}
                <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="h-8 font-mono text-xs"
                    title={t("variables.inviteCode")}
                    onClick={() => onInsert("[inviteCode]")}
                >
                    [inviteCode]
                </Button>
            </div>
        </details>
    );
}
