import { message, Table, type TableProps } from "antd";
import type { FilterValue } from "antd/es/table/interface";

import type {
  ListingRow,
  ListingFilterOption,
  ListingFilters,
} from "../../types/listings";
import {
  PROPERTY_TYPE_OPTIONS,
  type PropertyType,
} from "../../types/listing_form";
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  type DragEndEvent,
} from "@dnd-kit/core";

import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import { useSensor, useSensors } from "@dnd-kit/core";

import { reorderListings } from "../../api/listings";
import { useEffect, useState } from "react";
import { SortableRow } from "../dashboard/SortableRow";
import { getColumns } from "./Columns";
import type { ListingSorting } from "../../types/listingSort";

type Props = {
  data: ListingRow[];
  filters: ListingFilters;
  pictogramOptions: ListingFilterOption[];
  onEdit: (id: number) => void;
  onGalleryEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onToggleVisibility: (id: number, value: boolean) => void;
  onChangeStatus: (id: number, statusId: number) => void;
  onFiltersChange: (filters: ListingFilters) => void;
  onPaginationChange: (page: number, limit: number) => void;
  loading?: boolean;
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
  sorting: ListingSorting;
  onSortingChange: (sorting: ListingSorting) => void;
  onReload: () => void;
};

const firstFilterValue = (value: FilterValue | null | undefined) => {
  const rawValue = value?.[0];
  if (rawValue === undefined || rawValue === null) return undefined;

  const text = String(rawValue).trim();
  return text || undefined;
};

const parseRangeFilter = (value: FilterValue | null | undefined) => {
  const text = firstFilterValue(value);
  if (!text) return {};

  const [from, to] = text.split(":");

  return {
    from: from || undefined,
    to: to || undefined,
  };
};

const parseStatusIds = (value: FilterValue | null | undefined) =>
  (value ?? [])
    .map((item) => Number(item))
    .filter((item) => Number.isInteger(item));

const parsePropertyTypeCodes = (
  value: FilterValue | null | undefined,
): PropertyType[] =>
  (value ?? [])
    .map((item) => String(item))
    .filter((item): item is PropertyType =>
      PROPERTY_TYPE_OPTIONS.some((option) => option.value === item),
    );

const normalizeFilters = (
  tableFilters: Record<string, FilterValue | null>,
  currentFilters: ListingFilters,
): ListingFilters => {
  const statusIds = parseStatusIds(tableFilters.statusIds);
  const typeCodes = parsePropertyTypeCodes(tableFilters.typeCodes);
  const pictogramIds = parseStatusIds(tableFilters.pictogramIds);
  const priceRange = parseRangeFilter(tableFilters.price);
  const sizeRange = parseRangeFilter(tableFilters.size);
  const bedroomsRange = parseRangeFilter(tableFilters.bedrooms);
  const bathroomsRange = parseRangeFilter(tableFilters.bathrooms);

  return {
    query: currentFilters.query,
    index: firstFilterValue(tableFilters.index),
    statusIds: statusIds.length ? statusIds : undefined,
    typeCodes: typeCodes.length ? typeCodes : undefined,
    priceFrom: priceRange.from,
    priceTo: priceRange.to,
    sizeFrom: sizeRange.from,
    sizeTo: sizeRange.to,
    location: firstFilterValue(tableFilters.location),
    bedroomsFrom: bedroomsRange.from,
    bedroomsTo: bedroomsRange.to,
    bathroomsFrom: bathroomsRange.from,
    bathroomsTo: bathroomsRange.to,
    pictogramIds: pictogramIds.length ? pictogramIds : undefined,
    komplex: currentFilters.komplex,
  };
};

export function ListingTable({
  data,
  filters,
  sorting,
  onSortingChange,
  pictogramOptions,
  loading,
  pagination,
  onPaginationChange,
  onFiltersChange,
  onEdit,
  onGalleryEdit,
  onDelete,
  onToggleVisibility,
  onChangeStatus,
  onReload,
}: Props) {
  const handleTableChange: TableProps<ListingRow>["onChange"] = (
    _pagination,
    tableFilters,
    sorter,
    extra,
  ) => {
    if (extra.action === "filter") {
      onFiltersChange(normalizeFilters(tableFilters, filters));
      return;
    }

    if (extra.action === "sort") {
      const currentSorter = Array.isArray(sorter) ? sorter[0] : sorter;

      const field = currentSorter?.columnKey;

      if (
        field === "index" ||
        field === "price" ||
        field === "size" ||
        field === "location"
      ) {
        onSortingChange({
          field,
          order: currentSorter.order ?? undefined,
        });
      } else {
        onSortingChange({});
      }
    }
  };
  const [isReordering, setIsReordering] = useState(false);
  const [tableData, setTableData] = useState(data);

  useEffect(() => {
    setTableData(data);
  }, [data]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 1,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        distance: 1,
      },
    }),
  );

  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    if (!canReorder || !over || active.id === over.id) {
      return;
    }

    const oldIndex = tableData.findIndex(
      (item) => item.id === Number(active.id),
    );

    const newIndex = tableData.findIndex((item) => item.id === Number(over.id));

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    const newPoradi = tableData[newIndex].poradi;

    if (!Number.isSafeInteger(newPoradi) || newPoradi < 1) {
      message.error("Neplatné pořadí nemovitosti.");
      return;
    }

    const previousData = tableData;

    const newData = arrayMove(tableData, oldIndex, newIndex);

    setIsReordering(true);
    setTableData(newData);

    try {
      await reorderListings(Number(active.id), newPoradi);

      onReload();
    } catch (err) {
      console.error("Listing reorder failed:", err);

      setTableData(previousData);

      message.error("Nepodařilo se změnit pořadí nemovitosti.");

      onReload();
    } finally {
      setIsReordering(false);
    }
  };

  const hasActiveFilters = Object.values(filters).some((value) =>
    Array.isArray(value)
      ? value.length > 0
      : value !== undefined && value !== null && value !== "",
  );

  const canReorder =
    !filters.komplex &&
    !hasActiveFilters &&
    !sorting.order &&
    !loading &&
    !isReordering;

  const columns = getColumns({
    filters,
    sorting,
    pictogramOptions,
    onEdit,
    onGalleryEdit,
    onDelete,
    onToggleVisibility,
    onChangeStatus,
    canReorder,
  });

  const setDraggingCursor = (value: string) => {
    document.documentElement.style.cursor = value;
    document.body.style.cursor = value;
  };
  return (
    <DndContext
      sensors={canReorder ? sensors : []}
      onDragStart={() => {
        setDraggingCursor("grabbing");
      }}
      onDragCancel={() => {
        setDraggingCursor("");
      }}
      onDragEnd={(event) => {
        setDraggingCursor("");

        handleDragEnd(event);
      }}
    >
      <SortableContext
        items={tableData.map((item) => String(item.id))}
        strategy={verticalListSortingStrategy}
      >
        <Table
          locale={{
            triggerAsc: "Seřadit vzestupně",
            triggerDesc: "Seřadit sestupně",
            cancelSort: "Zrušit řazení",
          }}
          rowKey="id"
          dataSource={tableData}
          size="small"
          columns={columns}
          onChange={handleTableChange}
          loading={loading}
          pagination={{
            current: pagination.page,
            pageSize: pagination.limit,
            total: pagination.total,
            onChange: (page, pageSize) => {
              window.scrollTo({ top: 0, behavior: "smooth" });
              onPaginationChange(page, pageSize);
            },
          }}
          components={{
            body: {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              row: (props: any) => <SortableRow {...props} />,
            },
          }}
          scroll={{ x: true }}
        />
      </SortableContext>
    </DndContext>
  );
}
