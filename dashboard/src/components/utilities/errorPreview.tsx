"use client";

import { redirect, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import Link from "next/link";
import Icons from "../ui/Icons";
import { AlertCircle, Mail } from "lucide-react";
import config from "@config";

interface ErrorCompProps {
    type: "Forbidden" | "Unauthorized";
}

export default function ErrorPreview({ type }: ErrorCompProps) {
    const t = useTranslations("global.components.403");
    const t2 = useTranslations("global.components.401");
    const router = useRouter();

    return (
        <div className="flex justify-center items-center w-full h-full">
            <div className="flex flex-col items-center justify-center w-full gap-0">
                {type === "Forbidden" && (
                    <div className="text-center space-y-6 p-8 max-w-md w-full rounded-lg shadow-lg m-auto flex flex-col">
                        <Icons
                            IconName="discriminator-shield"
                            height={154}
                            width={154}
                            className="text-danger"
                        />
                        <h1 className="text-3xl text-header-color">
                            {t("title")}
                        </h1>
                        <p className="text-xl">{t("description")}</p>
                        <p className="mt-3">{t("footer")}</p>
                        <div className="flex gap-2 items-center justify-center">
                            <button
                                className="bg-card px-3 py-2 rounded-lg flex items-center gap-3"
                                onClick={() => router.back()}
                            >
                                <Icons
                                    IconName="chevron-back"
                                    height={25}
                                    width={25}
                                />
                                {t("button.back")}
                            </button>
                            <Link href="/support">
                                <button className="bg-bot-color-darker text-header-color rounded-lg px-3 py-2 flex items-center gap-3">
                                    <Mail size={25} />
                                    {t("button.support")}
                                </button>
                            </Link>
                        </div>
                    </div>
                )}

                {type === "Unauthorized" && (
                    <div className="text-center space-y-6 p-8 max-w-md w-full rounded-lg shadow-lg m-auto flex flex-col">
                        <AlertCircle className="w-16 h-16 text-danger mx-auto" />
                        <h1 className="text-3xl font-bold text-header-color">
                            {t2("title")}
                        </h1>
                        <p className="text-description-color">
                            {t2("description")}
                        </p>
                        <div className="flex gap-2 items-center justify-center">
                            <button
                                className="bg-card px-3 py-2 rounded-lg flex items-center gap-3"
                                onClick={() => router.back()}
                            >
                                <Icons
                                    IconName="chevron-back"
                                    height={25}
                                    width={25}
                                />
                                {t2("button.back")}
                            </button>
                            <Link href="/support">
                                <button className="bg-bot-color-darker text-header-color rounded-lg px-3 py-2 flex items-center gap-1">
                                    <Mail size={25} />
                                    {t2("button.support")}
                                </button>
                            </Link>
                            <button
                                className="bg-card px-3 py-2 rounded-lg flex items-center gap-3"
                                onClick={() => redirect(`${config.api}/login`)}
                            >
                                <Icons
                                    IconName="login"
                                    height={25}
                                    width={25}
                                />
                                {t2("button.login")}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
