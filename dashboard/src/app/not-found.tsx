"use client";
import { GhostIcon, Mail } from "lucide-react";
import "./globals.css";
import { useRouter } from "next/navigation";
import Icons from "@/components/ui/Icons";
import Link from "next/link";

export default function NotFound() {
    const router = useRouter();
    return (
        <html>
            <body>
                <div className="flex items-center justify-center min-h-screen">
                    <div className="text-center">
                        <div className="mb-8">
                            <GhostIcon className="mx-auto h-24 w-24 text-bot-color" />
                        </div>
                        <h1 className="text-6xl font-bold text-header-color mb-4">
                            Not Found
                        </h1>
                        <p className="text-xl text-description-color mb-8">
                            Oops! This page seems to have vanished.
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
                                Back
                            </button>
                            <Link href="/support">
                                <button className="bg-bot-color-darker text-header-color rounded-lg px-3 py-2 flex items-center gap-3">
                                    <Mail size={25} />
                                    Contact Support
                                </button>
                            </Link>
                        </div>
                    </div>
                </div>
            </body>
        </html>
    );
}
