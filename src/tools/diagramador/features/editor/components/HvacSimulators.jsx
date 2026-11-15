import { useMemo, useState } from 'react'
import { createElement } from 'react'
import { getIcon } from '@diagramador/shapes/icons.js'
import { HVAC_DEFAULTS, HVAC_SIMULATORS, calculateHvac } from '@diagramador/core/model/hvacCalculations.js'
import styles from '../editor.module.css'

const FIELDS = {
  'air-sensible': [['flowM3h', 'Caudal de aire', 'm³/h'], ['returnC', 'Temperatura retorno', '°C'], ['supplyC', 'Temperatura suministro', '°C'], ['density', 'Densidad del aire', 'kg/m³'], ['cp', 'Calor específico', 'kJ/kg·K']],
  'air-total': [['flowM3h', 'Caudal de aire', 'm³/h'], ['returnEnthalpy', 'Entalpía retorno', 'kJ/kg'], ['supplyEnthalpy', 'Entalpía suministro', 'kJ/kg'], ['density', 'Densidad del aire', 'kg/m³']],
  hydronic: [['flowLps', 'Caudal de fluido', 'L/s'], ['returnC', 'Temperatura retorno', '°C'], ['supplyC', 'Temperatura suministro', '°C'], ['density', 'Densidad del fluido', 'kg/m³'], ['cp', 'Calor específico', 'kJ/kg·K']],
  duct: [['flowM3h', 'Caudal de aire', 'm³/h'], ['velocity', 'Velocidad objetivo', 'm/s'], ['widthMm', 'Ancho rectangular', 'mm']],
  refrigerant: [['evaporatingSaturationC', 'Saturación evaporación', '°C'], ['suctionLineC', 'Temperatura tubería succión', '°C'], ['condensingSaturationC', 'Saturación condensación', '°C'], ['liquidLineC', 'Temperatura tubería líquido', '°C']],
  cop: [['capacityKw', 'Capacidad térmica', 'kW'], ['electricalKw', 'Potencia eléctrica', 'kW']],
}
const formatter = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 3 })
const REFERENCES = {
  'air-sensible': ['ASHRAE Handbook · Nonresidential Cooling and Heating Load Calculations', 'https://handbook.ashrae.org/Handbooks/F17/SI/f17_ch18/f17_ch18_si.aspx'],
  'air-total': ['ASHRAE Handbook · Nonresidential Cooling and Heating Load Calculations', 'https://handbook.ashrae.org/Handbooks/F17/SI/f17_ch18/f17_ch18_si.aspx'],
  hydronic: ['ASHRAE Handbook · Hydronic Heating and Cooling', 'https://handbook.ashrae.org/handbooks/S20/SI/s20_ch13/s20_ch13_si.aspx'],
  refrigerant: ['Danfoss · cálculo de sobrecalentamiento', 'https://www.danfoss.com/en-gb/service-and-support/case-stories/dcs/dimensioning-of-refrigeration-components-part-2-thermostatic-expansion-valves/'],
  cop: ['U.S. Department of Energy · COP', 'https://stage.energy.gov/cmei/femp/incorporate-minimum-efficiency-requirements-heating-and-cooling-products-federal'],
}

export default function HvacSimulators({ onInsertResult }) {
  const [active, setActive] = useState(null)
  const [values, setValues] = useState({})
  const simulation = useMemo(() => {
    if (!active) return null
    try { return { ...calculateHvac(active.id, values), error: null } }
    catch (error) { return { error: error?.message || 'Revisa los datos ingresados.' } }
  }, [active, values])

  const open = (item) => { setActive(item); setValues({ ...HVAC_DEFAULTS[item.id] }) }
  const close = () => setActive(null)

  return (
    <>
      <details className={styles.paletteSection}>
        <summary className={styles.paletteSectionTitle}><span>Simuladores HVAC</span><span className={styles.paletteSectionMeta}>{HVAC_SIMULATORS.length}</span></summary>
        <div className={styles.simulatorList}>
          {HVAC_SIMULATORS.map((item) => {
            const Icon = getIcon(item.icon)
            return <button key={item.id} type="button" className={styles.simulatorCard} onClick={() => open(item)}><span className={styles.simulatorIcon}><Icon size={18} aria-hidden="true" /></span><span className={styles.simulatorText}><strong>{item.name}</strong><small>{item.description}</small></span><span className={styles.simulatorLaunch} aria-hidden="true">›</span></button>
          })}
        </div>
      </details>

      {active && <div className={styles.simulatorBackdrop} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close() }}>
        <section className={styles.simulatorDialog} role="dialog" aria-modal="true" aria-labelledby="hvac-simulator-title">
          <header className={styles.simulatorHeader}><div><span className={styles.simulatorEyebrow}>CÁLCULO TÉCNICO · HVAC</span><h2 id="hvac-simulator-title">{active.name}</h2></div><button type="button" className={styles.simulatorClose} onClick={close} aria-label="Cerrar simulador">×</button></header>
          <div className={styles.simulatorBody}>
            <div className={styles.simulatorFields}>
              {FIELDS[active.id].map(([key, label, unit]) => <label key={key} className={styles.simulatorField}><span>{label}<small>{unit}</small></span><input type="number" inputMode="decimal" step="any" value={values[key] ?? ''} onChange={(event) => setValues((previous) => ({ ...previous, [key]: event.target.value }))} /></label>)}
            </div>
            {simulation?.error ? <p className={styles.simulatorError} role="alert">{simulation.error}</p> : <>
              <div className={styles.simulatorResults}>{simulation.outputs.map((item) => <div key={item.label} className={styles.simulatorResult}><span>{item.label}</span><strong>{formatter.format(item.value)} <small>{item.unit}</small></strong></div>)}</div>
              {simulation.warnings.map((warning) => <p key={warning} className={styles.simulatorWarning}>{warning}</p>)}
          <div className={styles.simulatorFormula}><strong>Modelo de cálculo</strong><code>{simulation.formula}</code><p>{simulation.assumptions}</p>{REFERENCES[active.id] && <a href={REFERENCES[active.id][1]} target="_blank" rel="noreferrer">Referencia: {REFERENCES[active.id][0]}</a>}</div>
            </>}
          </div>
          <footer className={styles.simulatorFooter}><button type="button" className={styles.simulatorSecondary} onClick={close}>Cerrar</button><button type="button" className={styles.simulatorPrimary} disabled={Boolean(simulation?.error)} onClick={() => { onInsertResult?.(active, values, simulation); close() }}>Generar esquema y resultados</button></footer>
        </section>
      </div>}
    </>
  )
}
