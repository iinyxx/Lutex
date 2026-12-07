import Image from "next/image";

export default function SidebarBanner({
    banner,
}: {
    banner: string;
    avatar: string;
    showAvatar: boolean;
}) {
    return (
        <div className="w-full max-w-[300px] relative">
            <Image
                src={banner}
                alt=""
                layout="responsive"
                width={300}
                height={250}
                quality={100}
            />
        </div>
    );
}
