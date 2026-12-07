import { useTranslations } from "next-intl";
import { useEffect, useState, FC } from "react";
import { create } from "zustand";
import Icons from "./Icons";

interface UnsavedChangesState {
    show: boolean;
    setShow: (value: boolean) => void;
}

export const useUnsavedChangesStore = create<UnsavedChangesState>((set) => ({
    show: false,
    setShow: (value) => set({ show: value }),
}));

interface UnsavedChangesProps {
    show: boolean;
    loading: boolean;
    handleReset: () => void;
    handleSave: () => void;
}

const UnsavedChanges: FC<UnsavedChangesProps> = ({
    show,
    handleReset,
    handleSave,
    loading,
}) => {
    const t = useTranslations("global.components.unsaved_content");

    const { show: storeShow, setShow } = useUnsavedChangesStore();
    const [visible, setVisible] = useState(false);
    const [animation, setAnimation] = useState(false);

    const isVisible = show !== undefined ? show : storeShow;

    useEffect(() => {
        if (show !== undefined) {
            setShow(show);
        }
    }, [show, setShow]);

    useEffect(() => {
        if (isVisible) {
            setVisible(true);
            setTimeout(() => setAnimation(true), 10);
        } else {
            setAnimation(false);
            const timeout = setTimeout(() => setVisible(false), 300);
            return () => clearTimeout(timeout);
        }
    }, [isVisible]);

    if (!visible) return null;

    return (
        <div
            className={`fixed z-[60] w-[90%] sm:w-[75%] md:w-[60%] lg:w-[43%] left-1/2 bottom-10 transform -translate-x-1/2 bg-opacity-75 backdrop-blur-3xl p-4 sm:p-5 rounded-xl sm:rounded-2xl flex items-center justify-between border-[1px] border-border-transparent transition-all duration-300 ${
                animation
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-5"
            }`}
            id="save_ui"
        >
            <p className="text-sm sm:text-base md:text-header-color text-header-color">
                {t("title")}
            </p>
            <div className="flex gap-3 sm:gap-5 items-center">
                {!loading && (
                    <button
                        className="hover:text-header-color transition-all duration-100 text-sm sm:text-base"
                        onClick={() => handleReset()}
                    >
                        {t("buttons.cancel")}
                    </button>
                )}
                <button
                    className={`buttons-main-bot ${
                        loading ? "cursor-not-allowed opacity-50" : ""
                    } transition-all duration-100 text-sm sm:text-base`}
                    onClick={() => handleSave()}
                    disabled={loading}
                >
                    {loading ? (
                        <Icons IconName="loading" height={25} width={25} />
                    ) : (
                        t("buttons.save")
                    )}
                </button>
            </div>
        </div>
    );
};

export default UnsavedChanges;
