"use client";

export default function Loading() {
    return (
        <div className="flex items-center justify-center h-screen">
            <span className="relative inline-block w-12 h-12">
                <span className="absolute top-0 left-0 w-12 h-12 border-2 border-card-raised rounded-full animate-loader"></span>
                <span className="absolute top-0 left-0 w-12 h-12 border-2 border-card-raised rounded-full animate-loader delay-1000"></span>
            </span>
        </div>
    );
}
