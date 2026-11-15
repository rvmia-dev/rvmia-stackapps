const number = (value, label, { min = -Infinity, max = Infinity } = {}) => {
  const normalized = String(value ?? '').trim().replace(',', '.')
  if (!normalized) throw new Error(`${label}: ingresa un valor.`)
  const parsed = Number(normalized)
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) throw new Error(`${label}: valor inválido.`)
  return parsed
}

const positive = (value, label) => number(value, label, { min: Number.MIN_VALUE })

export const HVAC_SIMULATORS = Object.freeze([
  { id: 'air-sensible', name: 'Capacidad sensible de aire', icon: 'thermometer', description: 'Caudal y diferencia de temperatura' },
  { id: 'air-total', name: 'Capacidad total por entalpía', icon: 'activity', description: 'Caudal y diferencia de entalpía' },
  { id: 'hydronic', name: 'Capacidad hidrónica', icon: 'waves', description: 'Caudal de agua y ΔT' },
  { id: 'duct', name: 'Dimensionamiento de ducto', icon: 'wind', description: 'Área y diámetro equivalente' },
  { id: 'refrigerant', name: 'Sobrecalentamiento y subenfriamiento', icon: 'snowflake', description: 'Temperaturas de saturación y línea' },
  { id: 'cop', name: 'COP / EER', icon: 'gauge', description: 'Capacidad térmica y potencia eléctrica' },
])

export const HVAC_DEFAULTS = Object.freeze({
  'air-sensible': { flowM3h: '1000', returnC: '24', supplyC: '14', density: '1.2', cp: '1.006' },
  'air-total': { flowM3h: '1000', returnEnthalpy: '50', supplyEnthalpy: '30', density: '1.2' },
  hydronic: { flowLps: '1', returnC: '12', supplyC: '7', density: '1000', cp: '4.18' },
  duct: { flowM3h: '1000', velocity: '5', widthMm: '300' },
  refrigerant: { evaporatingSaturationC: '-5', suctionLineC: '5', condensingSaturationC: '45', liquidLineC: '38' },
  cop: { capacityKw: '3.5', electricalKw: '1' },
})

const result = (name, formula, assumptions, outputs, warnings = []) => ({ name, formula, assumptions, outputs, warnings })

export function calculateHvac(id, values) {
  switch (id) {
    case 'air-sensible': {
      const flow = positive(values.flowM3h, 'Caudal de aire') / 3600
      const delta = Math.abs(number(values.returnC, 'Retorno') - number(values.supplyC, 'Suministro'))
      const density = positive(values.density, 'Densidad del aire')
      const cp = positive(values.cp, 'Calor específico')
      const kw = flow * density * cp * delta
      return result('Capacidad sensible de aire', 'Q̇ = (V̇/3600) × ρ × cp × |Tret − Tsup|', 'ρ y cp son editables. El resultado es sensible; no incluye carga latente.', [{ label: 'Capacidad sensible', value: kw, unit: 'kW' }, { label: 'Capacidad', value: kw * 3412.142, unit: 'BTU/h' }, { label: 'Diferencia térmica', value: delta, unit: 'K' }])
    }
    case 'air-total': {
      const flow = positive(values.flowM3h, 'Caudal de aire') / 3600
      const deltaH = Math.abs(number(values.returnEnthalpy, 'Entalpía de retorno') - number(values.supplyEnthalpy, 'Entalpía de suministro'))
      const density = positive(values.density, 'Densidad del aire')
      const kw = flow * density * deltaH
      return result('Capacidad total por entalpía', 'Q̇ = (V̇/3600) × ρ × |hret − hsup|', 'Usa entalpías psicrométricas en kJ/kg de aire seco y densidad en kg/m³. El valor depende de las condiciones del aire.', [{ label: 'Capacidad total', value: kw, unit: 'kW' }, { label: 'Capacidad', value: kw * 3412.142, unit: 'BTU/h' }, { label: 'Δ entalpía', value: deltaH, unit: 'kJ/kg' }])
    }
    case 'hydronic': {
      const flow = positive(values.flowLps, 'Caudal de agua') / 1000
      const delta = Math.abs(number(values.returnC, 'Retorno') - number(values.supplyC, 'Suministro'))
      const density = positive(values.density, 'Densidad del fluido')
      const cp = positive(values.cp, 'Calor específico')
      const kw = flow * density * cp * delta
      return result('Capacidad hidrónica', 'Q̇ = (V̇/1000) × ρ × cp × |Tret − Tsup|', 'Modelo de calor sensible. Ajusta densidad y calor específico al fluido y temperatura reales; el valor por defecto corresponde aproximadamente a agua.', [{ label: 'Capacidad térmica', value: kw, unit: 'kW' }, { label: 'Capacidad', value: kw / 3.5168525, unit: 'TR' }, { label: 'Caudal', value: flow * 1000, unit: 'L/s' }])
    }
    case 'duct': {
      const flow = positive(values.flowM3h, 'Caudal de aire') / 3600
      const velocity = positive(values.velocity, 'Velocidad objetivo')
      const width = positive(values.widthMm, 'Ancho del ducto') / 1000
      const area = flow / velocity
      const diameter = Math.sqrt(4 * area / Math.PI) * 1000
      const height = area / width * 1000
      return result('Dimensionamiento preliminar de ducto', 'A = V̇/v ; D = √(4A/π) ; H = A/ancho', 'El diámetro es circular equivalente. La altura rectangular usa el ancho definido. No calcula fricción, ruido, pérdidas ni selecciona velocidad normativa.', [{ label: 'Área requerida', value: area, unit: 'm²' }, { label: 'Diámetro circular equivalente', value: diameter, unit: 'mm' }, { label: 'Altura rectangular estimada', value: height, unit: 'mm' }, { label: 'Velocidad objetivo', value: velocity, unit: 'm/s' }])
    }
    case 'refrigerant': {
      const superheat = number(values.suctionLineC, 'Temperatura de succión') - number(values.evaporatingSaturationC, 'Saturación de evaporación')
      const subcooling = number(values.condensingSaturationC, 'Saturación de condensación') - number(values.liquidLineC, 'Temperatura de líquido')
      return result('Sobrecalentamiento y subenfriamiento', 'SH = Tsucción − Tsat,evap ; SC = Tsat,cond − Tlíquido', 'Introduce temperaturas de saturación obtenidas de presión y tabla P‑T del refrigerante correcto. No se infiere refrigerante ni presión.', [{ label: 'Sobrecalentamiento', value: superheat, unit: 'K' }, { label: 'Subenfriamiento', value: subcooling, unit: 'K' }], [superheat < 0 ? 'El sobrecalentamiento es negativo: revisa refrigerante, presión, unidad y punto de medición.' : '', subcooling < 0 ? 'El subenfriamiento es negativo: revisa refrigerante, presión, unidad y punto de medición.' : ''].filter(Boolean))
    }
    case 'cop': {
      const capacity = positive(values.capacityKw, 'Capacidad térmica')
      const power = positive(values.electricalKw, 'Potencia eléctrica')
      const cop = capacity / power
      return result('COP / EER', 'COP = capacidad térmica / potencia eléctrica ; EER = COP × 3.412', 'Compara datos medidos al mismo tiempo y bajo las mismas condiciones de operación. No es SEER, HSPF ni una clasificación estacional.', [{ label: 'COP', value: cop, unit: '—' }, { label: 'EER equivalente', value: cop * 3.412142, unit: 'BTU/Wh' }])
    }
    default:
      throw new Error('Selecciona un simulador HVAC válido.')
  }
}
