"use client";

import { useEffect, useRef, useState } from "react";
import { flexRender } from "@tanstack/react-table";
import {
    getCoreRowModel,
    LegacyColumnDef,
    useLegacyTable,
} from "@tanstack/react-table/legacy";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useTranslations } from "next-intl";
import Icons from "@/components/ui/Icons";

interface CustomRolesTableProps<TData extends Record<string, any> | any[]> {
    columns: LegacyColumnDef<TData, any>[];
    data: TData[];
    onSelectedRowsChange: (selectedRows: TData[]) => void;
    handleInviteAddClicked: () => void;
}

export function CustomRolesTable<TData extends Record<string, any> | any[]>({
    columns,
    data,
    onSelectedRowsChange,
    handleInviteAddClicked,
}: CustomRolesTableProps<TData>) {
    const [rowSelection, setRowSelection] = useState<Record<string, true>>({});
    const table = useLegacyTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        state: { rowSelection },
        onRowSelectionChange: setRowSelection,
        enableRowSelection: true,
    });
    const t = useTranslations("dashboard.auto-roles.custom-roles");

    const previousSelectedRowsRef = useRef<TData[]>([]);

    useEffect(() => {
        const validRowIds = new Set(data.map((_, index) => index.toString()));
        const filteredRowSelection = Object.keys(rowSelection)
            .filter((rowId) => validRowIds.has(rowId))
            .reduce<Record<string, true>>((acc, rowId) => {
                acc[rowId] = true;
                return acc;
            }, {});

        if (
            JSON.stringify(rowSelection) !==
            JSON.stringify(filteredRowSelection)
        ) {
            setRowSelection(filteredRowSelection);
        }

        const selectedData = Object.keys(filteredRowSelection)
            .map((rowId) => {
                const rowIndex = parseInt(rowId, 10);
                return data[rowIndex];
            })
            .filter((row): row is TData => !!row);

        if (
            JSON.stringify(previousSelectedRowsRef.current) !==
            JSON.stringify(selectedData)
        ) {
            previousSelectedRowsRef.current = selectedData;
            onSelectedRowsChange(selectedData);
        }
    }, [rowSelection, data, onSelectedRowsChange]);

    return (
        <div className="overflow-hidden bg-secondary border-border-transparent border-[1px] rounded-default">
            <Table>
                <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow
                            key={headerGroup.id}
                            className="border-border-transparent hover:bg-secondary bg-secondary"
                        >
                            {headerGroup.headers.map((header) => {
                                return (
                                    <TableHead
                                        key={header.id}
                                        className="text-header-color"
                                    >
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                  header.column.columnDef
                                                      .header,
                                                  header.getContext(),
                                              )}
                                    </TableHead>
                                );
                            })}
                        </TableRow>
                    ))}
                </TableHeader>
                <TableBody>
                    {table.getRowModel().rows?.length ? (
                        table.getRowModel().rows.map((row) => (
                            <TableRow
                                key={row.id}
                                className="text-description-color hover:bg-card-raised border-none data-[state=selected]:bg-muted"
                                data-state={
                                    row.getIsSelected() ? "selected" : undefined
                                }
                                onClick={() => row.toggleSelected()}
                            >
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell key={cell.id}>
                                        {flexRender(
                                            cell.column.columnDef.cell,
                                            cell.getContext(),
                                        )}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    ) : (
                        <TableRow className="hover:bg-transparent">
                            <TableCell
                                colSpan={columns.length}
                                className="h-24 text-center p-10"
                            >
                                <div className="flex flex-col items-center justify-center h-full gap-6 max-w-2xl mx-auto">
                                    <h1 className="text-header-color text-2xl font-semibold">
                                        {t("not-found.title")}
                                    </h1>
                                    <div className="flex flex-col items-center gap-4 justify-center text-left max-w-lg">
                                        <div className="flex items-center gap-4">
                                            <Icons
                                                IconName="star"
                                                height={25}
                                                width={25}
                                                className="text-gold"
                                            />
                                            <p className="text-base max-w-[80%]">
                                                {t("not-found.firstFeature")}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <Icons
                                                IconName="star"
                                                height={25}
                                                width={25}
                                                className="text-gold"
                                            />
                                            <p className="text-base max-w-[80%]">
                                                {t("not-found.secondFeature")}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleInviteAddClicked()}
                                        className="buttons-main bg-muted hover:bg-card-raised"
                                    >
                                        {t("not-found.add-invite")}
                                    </button>
                                </div>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
