// VISTA › Editor de padding: igual en los 4 lados, o por lado (arriba, derecha, abajo, izquierda).
import React from "react";
import { Button, InputNumber, Segmented, Space, Tooltip } from "antd";
import { BorderOuterOutlined, BorderTopOutlined } from "@ant-design/icons";
import { paddingSides } from "../../model/catalog.js";

const PRESETS = [0, 8, 16, 24, 32];
const SIDES = [
  { key: "t", label: "Arriba", short: "T" },
  { key: "r", label: "Derecha", short: "R" },
  { key: "b", label: "Abajo", short: "B" },
  { key: "l", label: "Izquierda", short: "L" },
];

/**
 * @param value     "" | número | { t, r, b, l }
 * @param fallback  valor a mostrar cuando está "por defecto"
 * @param allowEmpty muestra el botón "Por defecto"
 */
export default function PaddingField({ value, onChange, min = 0, max = 96, fallback = 16, allowEmpty = true, size = "middle" }) {
  const perSide = value !== null && typeof value === "object";
  const isEmpty = value === "" || value == null;
  const sides = paddingSides(value, fallback);

  const setMode = (mode) => {
    if (mode === "sides" && !perSide) onChange(paddingSides(value, fallback));
    if (mode === "all" && perSide) onChange(sides.t); // conserva el valor de arriba para los 4 lados
  };

  return (
    <Space direction="vertical" size={6} style={{ width: "100%" }}>
      <Segmented
        size="small"
        block
        value={perSide ? "sides" : "all"}
        onChange={setMode}
        options={[
          { value: "all", label: <Tooltip title="Mismo valor en los 4 lados"><span><BorderOuterOutlined /> Todos</span></Tooltip> },
          { value: "sides", label: <Tooltip title="Arriba, derecha, abajo e izquierda por separado"><span><BorderTopOutlined /> Por lado</span></Tooltip> },
        ]}
      />
      {perSide ? (
        <div className="vd-pad-sides">
          {SIDES.map((s) => (
            <InputNumber
              key={s.key}
              size={size}
              min={min}
              max={max}
              value={sides[s.key]}
              addonBefore={<Tooltip title={s.label}>{s.short}</Tooltip>}
              onChange={(v) => onChange({ ...sides, [s.key]: v ?? 0 })}
              className={`vd-pad-sides__${s.key}`}
            />
          ))}
          <div className="vd-pad-sides__box" aria-hidden>
            <span style={{ borderTopWidth: Math.min(6, sides.t / 4 + 1), borderRightWidth: Math.min(6, sides.r / 4 + 1), borderBottomWidth: Math.min(6, sides.b / 4 + 1), borderLeftWidth: Math.min(6, sides.l / 4 + 1) }} />
          </div>
        </div>
      ) : (
        <InputNumber
          size={size}
          value={isEmpty ? null : Number(value)}
          min={min}
          max={max}
          addonAfter="px"
          placeholder="por defecto"
          style={{ width: "100%" }}
          onChange={(v) => onChange(v ?? (allowEmpty ? "" : 0))}
        />
      )}
      <Space size={4} wrap>
        {PRESETS.map((n) => (
          <Button key={n} size="small" type={!perSide && !isEmpty && Number(value) === n ? "primary" : "default"} onClick={() => onChange(n)}>{n}</Button>
        ))}
        {allowEmpty && <Button size="small" type="text" disabled={isEmpty} onClick={() => onChange("")}>Por defecto</Button>}
      </Space>
    </Space>
  );
}
