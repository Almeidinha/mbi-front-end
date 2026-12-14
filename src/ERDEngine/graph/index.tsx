import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import LinkPath from "../components/link_path";
import LinkModal from "../components/link_modal";
import Table from "../components/table";
import useTableModel, { calcTableXY, getTableId } from "../hooks/table-model";
import type { ResizeAxis } from "../components/table";
import { defaultTo, isEmpty } from "lodash";
import { Endpoint, Fk, Field, LinkDict, TableDict, LinkDictState } from "../types";
import { isNil } from "@/lib/helpers/safe-navigation";
import { useWizardStore } from "@/wizard/store/wizardStore";
import { useShallow } from "zustand/react/shallow";
import { DatabaseTable } from "@/wizard/types";
import { tableWidth, fieldHeight, titleHeight, commentHeight } from "../config/settings";
import '../erdeengine.css'
import { nanoid } from "nanoid";

export type ERDGraphProps = {
  databaseTableList: DatabaseTable[]
}

type StrNotNull = string | undefined

type NumbNotNull = number | undefined

type LinkStatType = {
  startX: number | undefined,
  startY: number | undefined,
  startTableId: StrNotNull,
  startField: StrNotNull,
  endX: NumbNotNull,
  endY: NumbNotNull,
}

const hasLink = (links: LinkDict[], pkTableId: StrNotNull, pkFieldId: StrNotNull, fkTableId: StrNotNull, fkFieldId: StrNotNull): boolean => {
  const endpointsExist = (endpoints1: Set<string>, endpoints2: Set<string>) => {
    return (
      endpoints1.has(`${pkTableId} ${pkFieldId}`) && endpoints1.has(`${fkTableId} ${fkFieldId}`) ||
      endpoints2.has(`${pkTableId} ${pkFieldId}`) && endpoints2.has(`${fkTableId} ${fkFieldId}`)
    );
  };

  const existingEndpoints = new Set(links.flatMap((link) => link.endpoints.map((endpoint: Endpoint) => `${endpoint.id} ${endpoint.fieldId}`)));

  return links.some((link) => {
    const linkEndpoints = new Set(link.endpoints.map((endpoint: Endpoint) => `${endpoint.id} ${endpoint.fieldId}`));
    return endpointsExist(existingEndpoints, linkEndpoints);
  });
};



export const ERDGraph: React.FC<ERDGraphProps> = ({ databaseTableList }) => {

  const {
    tableDict,
    setTableDict,
    linkDict,
    setLinkDict,
    box,
    setBox,
    theme,
  } = useWizardStore(useShallow((state: any) => ({
    tableDict: state.tableDict,
    setTableDict: state.setTableDict,
    linkDict: state.linkDict,
    setLinkDict: state.setLinkDict,
    box: state.box,
    setBox: state.setBox,
    theme: state.theme,
  })));
  const tableList = Object.values(tableDict) as TableDict[];

  const { calcXY } = useTableModel();

  const links = useMemo(() => Object.values(linkDict) as LinkDict[], [linkDict]);
  const svg = useRef<SVGSVGElement | null>(null);

  const [mode, setMode] = useState<"dragging" | "moving" | "linking" | "resizing" | "">("");
  const [offset, setOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  const [movingTable, setMovingTable] = useState<{
    id: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const [editingLink, setEditingLink] = useState<Endpoint | null>(null);
  const [tableSelectedId, setTableSelectId] = useState<string | null>(null);

  const [resizingTable, setResizingTable] = useState<{ id: string; startX: number; startY: number; startWidth: number; startHeight: number; axis: ResizeAxis } | null>(null);

  const [linkStat, setLinkStat] = useState<LinkStatType>({
    startX: undefined,
    startY: undefined,
    startTableId: undefined,
    startField: undefined,
    endX: undefined,
    endY: undefined,
  });

  const getSVGCursor = (e: React.MouseEvent<Element, MouseEvent>) => {
    let point = svg.current!.createSVGPoint();
    point.x = e.clientX;
    point.y = e.clientY;

    return point.matrixTransform(svg.current!.getScreenCTM()!.inverse());
  };

  const linkExist = useCallback((pkTableId: StrNotNull, pkFieldId: StrNotNull, fkTableId: StrNotNull, fkFieldId: StrNotNull) => {
    return hasLink(links, pkTableId, pkFieldId, fkTableId, fkFieldId);
  }, [links]);

  const mouseDownHandler = useCallback((e: React.MouseEvent<Element, MouseEvent>) => {
    if ((e.target as SVGAElement).tagName === "svg" && e.button !== 2) {
      setOffset({
        x: box.x + (e.clientX * box.w) / window.innerWidth,
        y: box.y + (e.clientY * box.h) / window.innerHeight,
      });
      setMode("dragging");
    }
  },[box]);

  const tableMouseDownHandler = useCallback((
    e: React.MouseEvent<Element, MouseEvent>,
    table: TableDict
  ) => {

    if (e.button === 2) return;
    const { x: cursorX, y: cursorY } = getSVGCursor(e);

    setMovingTable({
      id: table.id,
      offsetX: cursorX - table.x,
      offsetY: cursorY - table.y,
    });

    setMode("moving");
    e.preventDefault();
  },[]);

  const tableResizeStartHandler = useCallback((e: React.MouseEvent, table: TableDict, axis: ResizeAxis) => {
    const { x, y } = getSVGCursor(e);
    setResizingTable({
      id: table.id,
      startX: x,
      startY: y,
      startWidth: table.width ?? tableWidth,
      startHeight: table.height ?? (table.fields.length * fieldHeight + titleHeight + commentHeight + 12),
      axis,
    });
    setMode("resizing");
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const mouseUpHandler = useCallback((e: React.MouseEvent<Element, MouseEvent>) => {
    if (mode === "linking") {
        const row = (e.target as SVGSVGElement).closest(".row");
        if (row) {
            const endTableId = row.getAttribute("data-tableid") || undefined;
            const endField = row.getAttribute("data-fieldid") || undefined;

            if (linkStat.startField !== endField && !linkExist(linkStat.startTableId, linkStat.startField, endTableId, endField)) {
                setLinkDict((state: any) => {
                    const id = nanoid();
                    return {
                        ...state,
                        [id]: {
                            id,
                            name: undefined,
                            endpoints: [
                                { id: linkStat.startTableId, fieldId: linkStat.startField, relation: "1" },
                                { id: endTableId, fieldId: endField, relation: "*" },
                            ],
                        },
                    };
                });
            }
        }
    }

    setMode("");
    setLinkStat({
        startX: undefined,
        startY: undefined,
        startTableId: undefined,
        startField: undefined,
        endX: undefined,
        endY: undefined,
    });
    setMovingTable(null);
    setResizingTable(null);
  }, [linkExist, linkStat.startField, linkStat.startTableId, mode, setLinkDict]);


  const mouseMoveHandler = useCallback((e: React.MouseEvent<Element, MouseEvent>) => {
    if (!mode) return;
    if (mode === "dragging") {
      setBox((state: any) => ({
        ...state,
        x: offset.x - (e.clientX * state.w) / window.innerWidth,
        y: offset.y - (e.clientY * state.h) / window.innerHeight,
      }));
    }

    if (mode === "moving") {
      const { x: cursorX, y: cursorY } = getSVGCursor(e);

      setTableDict((state: any) => ({
        ...state,
        [movingTable!.id]: {
          ...state[movingTable!.id],
          x: cursorX - movingTable!.offsetX,
          y: cursorY - movingTable!.offsetY,
        },
      }));
    }

    if (mode === "linking") {
      const { x, y } = getSVGCursor(e);
      setLinkStat({
        ...linkStat,
        endX: x,
        endY: y + 3,
      });
    }

    if (mode === "resizing" && resizingTable) {
      const { x, y } = getSVGCursor(e);
      const dx = x - resizingTable.startX;
      const dy = y - resizingTable.startY;
      setTableDict((state: any) => {
        const table = state[resizingTable.id];
        if (!table) return state;
        const next = { ...table };
        if (resizingTable.axis === "x") {
          next.width = Math.max(160, resizingTable.startWidth + dx);
        } else {
          next.height = Math.max(titleHeight + commentHeight + 12 + fieldHeight, resizingTable.startHeight + dy);
        }
        return { ...state, [resizingTable.id]: next };
      });
    }
  },[linkStat, mode, movingTable, offset, resizingTable, setBox, setTableDict]);

  const gripMouseDownHandler = useCallback((e: React.MouseEvent<Element, MouseEvent>) => {
    const { x, y } = getSVGCursor(e);
    const row = (e.currentTarget as HTMLElement)?.closest(".row");

    setLinkStat({
      ...linkStat,
      startX: x,
      startY: y,
      startTableId: defaultTo(row?.getAttribute("data-tableid"), undefined),
      startField: defaultTo(row?.getAttribute("data-fieldid"), undefined),
    });
    setMode("linking");
    e.preventDefault();
    e.stopPropagation();
  },[linkStat]);
  
  const fitViewToTables = useCallback((tablesToFit: TableDict[]) => {
    if (!tablesToFit.length) return;
    const xs = tablesToFit.map((t) => t.x);
    const ys = tablesToFit.map((t) => t.y);
    const rights = tablesToFit.map((t) => t.x + (t.width ?? tableWidth));
    const bottoms = tablesToFit.map((t) => t.y + (t.height ?? ((t.fields?.length ?? 0) * fieldHeight + titleHeight + commentHeight + 12)));
    const minX = Math.min(...xs) - 60;
    const minY = Math.min(...ys) - 60;
    const maxX = Math.max(...rights) + 60;
    const maxY = Math.max(...ys, ...bottoms) + 60;
    setBox({ x: minX, y: minY, w: maxX - minX, h: maxY - minY, clientW: maxX - minX, clientH: maxY - minY });
  }, [setBox]);

  const zoomBy = useCallback((factor: number) => {
    setBox((b: any) => {
      const w = b.w * factor;
      const h = b.h * factor;
      const cx = b.x + b.w / 2;
      const cy = b.y + b.h / 2;
      return { ...b, x: cx - (cx - b.x) * factor, y: cy - (cy - b.y) * factor, w, h };
    });
  }, [setBox]);

  const resetView = useCallback(() => {
    const tables = Object.values(useWizardStore.getState().tableDict) as TableDict[];
    fitViewToTables(tables);
  }, [fitViewToTables]);

  // Mouse-wheel zoom (native listener so preventDefault works).
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const point = el.createSVGPoint();
      point.x = e.clientX;
      point.y = e.clientY;
      const cursor = point.matrixTransform(el.getScreenCTM()!.inverse());

      // If the cursor is over a table, don't zoom - let the table scroll.
      const tables = Object.values(useWizardStore.getState().tableDict) as TableDict[];
      const overTable = tables.some((t) => {
        const w = t.width ?? tableWidth;
        const h = t.height ?? ((t.fields?.length ?? 0) * fieldHeight + titleHeight + commentHeight + 12);
        return cursor.x >= t.x && cursor.x <= t.x + w && cursor.y >= t.y && cursor.y <= t.y + h;
      });
      if (overTable) {
        return;
      }

      // Plain wheel scrolls the area; only Shift+wheel zooms.
      if (!e.shiftKey) {
        return;
      }

      e.preventDefault();
      // Shift+wheel can swap the scroll axis (deltaY -> deltaX on macOS),
      // so use whichever axis carries the delta.
      const delta = e.deltaY !== 0 ? e.deltaY : e.deltaX;
      const factor = delta < 0 ? 0.9 : 1.1;
      setBox((b: any) => {
        const w = b.w * factor;
        const h = b.h * factor;
        return { ...b, x: cursor.x - (cursor.x - b.x) * factor, y: cursor.y - (cursor.y - b.y) * factor, w, h };
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [setBox]);

  useEffect(() => {

    if (isNil(databaseTableList) || isEmpty(databaseTableList)) return;

    // Read the latest store values inside the effect so tableList/box/linkDict
    // are not effect dependencies (including tableList would loop, since this
    // effect writes to tableDict).
    const { tableDict, linkDict: currentLinkDict, box } = useWizardStore.getState();
    const validIds = new Set(databaseTableList.map((t) => getTableId(t)));
    const tables = (Object.values(tableDict) as TableDict[]).filter((t) => validIds.has(t.id));
    const hadTables = tables.length > 0;
    const currentLinks = Object.values(currentLinkDict) as LinkDict[];
    const tableDictTemp: any = {};

    const checkForRelations = () => {

      tables.forEach((table: TableDict) => {
          const { fks, id: tableId, fields } = table;
          defaultTo(fks, []).forEach((fk: Fk) => {
              const pkTable = tables.find((t) => t.name === fk.pkTableName);
              if (!pkTable) return;

              const pkField = pkTable.fields.find((f: Field) => f.name === fk.pkColumnName);
              if (!pkField) return;

              const fkField = defaultTo(fields, []).find((f: Field) => f.name === fk.fkColumnName);
              if (!fkField) return;

              if (!hasLink(currentLinks, pkTable.id, pkField.id, tableId, fkField.id)) {
                  setLinkDict((state: any) => {
                      const id = nanoid();
                      return {
                          ...state,
                          [id]: {
                              id,
                              name: undefined,
                              endpoints: [
                                  { id: pkTable.id, fieldId: pkField.id, relation: "1" },
                                  { id: tableId, fieldId: fkField.id, relation: "*" }
                              ],
                          },
                      };
                  });
              }
          });
      });
    };

    const buildNewTable = (table: DatabaseTable): TableDict => {
      const [x, y] = calcTableXY(box, tables, 0);

      const fields = defaultTo(table.columns, []).map(field => ({
          id: field.uid ?? field.columnName,
          name: field.columnName,
          pk: !!table.primaryKeys?.find(key => key.columnName === field.columnName),
          fk: !!table.foreignKeys?.find(key => key.fkColumnName === field.columnName),
          type: field.originalDataType,
      }));

      return {
          id: getTableId(table),
          x,
          y,
          theme: theme,
          name: table.tableName,
          fks: table.foreignKeys,
          fields,
      };
    };

    databaseTableList.forEach((table: DatabaseTable) => {

      const oldTable = tables.find((t) => t.id === getTableId(table))
      const newTable = defaultTo(oldTable, buildNewTable(table))

      tableDictTemp[newTable.id] = newTable;
      if (isNil(oldTable)) {
        tables.push(newTable);
      }
    })


    // Merge built tables and prune anything no longer selected, so a table
    // removed in the Tables step disappears from the graph.
    setTableDict((state: any) => {
      const merged: any = {};
      for (const [id, t] of Object.entries(state)) {
        if (validIds.has(id)) merged[id] = t;
      }
      return { ...merged, ...tableDictTemp };
    });
    setLinkDict((state: any) => {
      const pruned: any = {};
      for (const [id, link] of Object.entries(state)) {
        const endpoints = (link as any).endpoints ?? [];
        if (endpoints.every((e: any) => validIds.has(e.id))) pruned[id] = link;
      }
      return pruned;
    });
    checkForRelations()

    // Fit the viewport only on the first build, so navigating back/forward
    // keeps the user's current zoom/pan.
    if (!hadTables) fitViewToTables(tables);

  }, [databaseTableList, theme, setTableDict, setLinkDict, fitViewToTables]);

  return (
    <div className="graph">
      <svg
        className="main"
        viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
        onMouseDown={mouseDownHandler}
        onMouseUp={mouseUpHandler}
        onMouseMove={mouseMoveHandler}
        ref={svg}
      >
        {tableList.map((table: any) => <Table
            key={table.id}
            table={table}
            onTableMouseDown={tableMouseDownHandler}
            onGripMouseDown={gripMouseDownHandler}
            onResizeStart={tableResizeStartHandler}
            tableSelectedId={tableSelectedId}
            setTableSelectId={setTableSelectId}
          />
        )}
        {links.map((link: any) => <LinkPath
            link={link}
            key={`${link.id}`}
            setEditingLink={setEditingLink}
          />
        )}
        <rect x="0" y="0" width="2" height="2"></rect>
        {mode === "linking" &&
          linkStat.startX != null &&
          linkStat.endX != null && (
            <line
              x1={linkStat.startX}
              y1={linkStat.startY}
              x2={linkStat.endX}
              y2={linkStat.endY}
              stroke="red"
              strokeDasharray="5,5"
            />
          )}
      </svg>

      <div className="erd-zoom-controls">
        <button type="button" title="Zoom in" onClick={() => zoomBy(0.9)}>+</button>
        <button type="button" title="Zoom out" onClick={() => zoomBy(1.1)}>−</button>
        <button type="button" title="Fit to tables" onClick={resetView}>⤢</button>
      </div>

      {<LinkModal editingLink={editingLink} setEditingLink={setEditingLink} />}
    </div>
  );
}
