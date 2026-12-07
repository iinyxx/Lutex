import Icons from "@ui/Icons";
import useSessionStore from "@/global/store/session/sessionStore";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import NavDropAuthenticated from "@/components/Navbar/components/dropdowns/Authenticated";
import { redirect } from "next/navigation";

export default function UserPreview() {
    const { user, logout } = useSessionStore();
    const [isDropupOpen, setIsDropupOpen] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);
    const dropupRef = useRef<HTMLDivElement>(null);
    const [logoutStatus, setLogoutstatus] = useState<boolean>(false);

    const handleLogoutFunc = async () => {
        setLogoutstatus(true);
        const loggedOut = await logout();
        setLogoutstatus(false);
        if (loggedOut) redirect("/");
    };
    const startCloseAnimation = useCallback(() => {
        setIsAnimating(false);
        setTimeout(() => {
            setIsDropupOpen(false);
        }, 300);
    }, []);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                dropupRef.current &&
                !dropupRef.current.contains(event.target as Node)
            ) {
                startCloseAnimation();
            }
        }

        if (isDropupOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        } else {
            document.removeEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isDropupOpen, startCloseAnimation]);

    const handleToggleDropup = () => {
        if (isDropupOpen) {
            startCloseAnimation();
        } else {
            setIsDropupOpen(true);
            setTimeout(() => {
                setIsAnimating(true);
            }, 10);
        }
    };

    return (
        <div className="w-full bg-muted p-2 flex items-center relative">
            <div className="flex items-center justify-between w-full gap-1">
                <div
                    onClick={handleToggleDropup}
                    className={`${isDropupOpen && "bg-card"} hover:bg-card p-2 rounded-lg flex items-center gap-2 flex-grow cursor-pointer transition-all duration-300`}
                >
                    {user?.avatar && (
                        <Image
                            src={user?.image_url as string}
                            height={40}
                            width={40}
                            quality={100}
                            alt=""
                            className="rounded-lg"
                        />
                    )}
                    <div className="flex flex-col ">
                        <h3 className="text-header-color whitespace-nowrap overflow-x-auto max-w-[90px]">
                            {user?.global_name || user?.username}
                        </h3>
                    </div>
                </div>

                <div className="flex items-center justify-center gap-2">
                    <Link
                        href="/"
                        className="hover:text-header-color transition-all duration-300"
                    >
                        <Icons IconName="house" height={32} width={32} />
                    </Link>
                    <span
                        className="text-danger flex items-center justify-center mt-auto mb-auto"
                        onClick={handleLogoutFunc}
                        style={{
                            cursor:
                                logoutStatus === true ? "default" : "pointer",
                        }}
                    >
                        <Icons
                            IconName={
                                logoutStatus === true ? "loading" : "logout"
                            }
                            height={29}
                            width={29}
                            className="flex items-center justify-center"
                        />
                    </span>
                </div>
            </div>

            {/* Drop-Up Menu */}
            {isDropupOpen && (
                <div
                    ref={dropupRef}
                    className={`absolute bottom-full mb-1 w-[90%] bg-card-inset rounded-lg shadow-lg transform transition-all duration-300 ease-in-out border-border-transparent border-[1px]
                    ${isAnimating ? "scale-100 opacity-100" : "scale-95 opacity-0"} max-h-56 overflow-y-scroll
                    `}
                >
                    <NavDropAuthenticated />
                </div>
            )}
        </div>
    );
}
