import { defineShape } from "../common.js";

const EQUIPMENT = "HVAC · equipos y ciclo";
const AIR = "HVAC · distribución de aire";
const REFRIGERANT = "HVAC · refrigerante y tubería";
const CONTROLS = "HVAC · control e instrumentación";
const SAFETY = "HVAC · seguridad y auxiliares";
const make = (group, items) => ({ id: "hvac-" + group, name: group, shapes: items });

export const HVAC_PALETTES = [
  make("calculations", [
    defineShape("hvac.calculation", "Resultado de cálculo HVAC", { variant: "note", icon: "calculator", category: "hvac", subtitle: "Simulación guardada" }),
  ]),
  make("equipment", [
    defineShape("hvac.ahu", "Unidad manejadora (AHU)", { variant: "wide", icon: "air-vent", category: "hvac", subtitle: "Ventilación y acondicionamiento" }),
    defineShape("hvac.chiller", "Chiller", { variant: "square", icon: "snowflake", category: "hvac", subtitle: "Planta de agua helada" }),
    defineShape("hvac.condensing-unit", "Unidad condensadora", { variant: "square", icon: "fan", category: "hvac", subtitle: "Condensador · ventilador" }),
    defineShape("hvac.evaporator", "Evaporador", { variant: "square", icon: "snowflake", category: "hvac", subtitle: "Evaporación de refrigerante" }),
    defineShape("hvac.compressor", "Compresor", { variant: "square", icon: "gauge", category: "hvac", subtitle: "Compresión" }),
    defineShape("hvac.cooling-tower", "Torre de enfriamiento", { variant: "wide", icon: "building", category: "hvac", subtitle: "Rechazo de calor" }),
    defineShape("hvac.heat-pump", "Bomba de calor", { variant: "square", icon: "thermometer", category: "hvac", subtitle: "Calefacción · refrigeración" }),
    defineShape("hvac.boiler", "Caldera", { variant: "square", icon: "heater", category: "hvac", subtitle: "Agua caliente" }),
    defineShape("hvac.heat-exchanger", "Intercambiador de calor", { variant: "wide", icon: "arrow-down-up", category: "hvac", subtitle: "Transferencia térmica" }),
    defineShape("hvac.fan", "Ventilador", { variant: "circle", icon: "fan", category: "hvac", subtitle: "Suministro · retorno · extracción" }),
    defineShape("hvac.pump", "Bomba", { variant: "circle", icon: "waves", category: "hvac", subtitle: "Circuito hidráulico" }),
    defineShape("hvac.filter", "Filtro", { variant: "parallelogram", icon: "filter", category: "hvac", subtitle: "Filtración de aire" }),
    defineShape("hvac.humidifier", "Humidificador / deshumidificador", { variant: "square", icon: "droplets", category: "hvac", subtitle: "Control de humedad" }),
  ]),
  make("air", [
    defineShape("hvac.supply-duct", "Ducto de suministro", { variant: "duct", icon: "wind", category: "hvac", subtitle: "Impulsión de aire" }),
    defineShape("hvac.return-duct", "Ducto de retorno", { variant: "duct", icon: "wind", category: "hvac", subtitle: "Retorno de aire" }),
    defineShape("hvac.exhaust-duct", "Ducto de extracción", { variant: "duct", icon: "air-vent", category: "hvac", subtitle: "Aire extraído" }),
    defineShape("hvac.fresh-air", "Aire exterior", { variant: "cloud", icon: "wind", category: "hvac", subtitle: "Aire fresco / OA" }),
    defineShape("hvac.damper", "Compuerta", { variant: "diamond", icon: "sliders", category: "hvac", subtitle: "Control de caudal" }),
    defineShape("hvac.fire-damper", "Compuerta cortafuego", { variant: "diamond", icon: "flame", category: "alert", subtitle: "Protección contra incendio" }),
    defineShape("hvac.vav", "Caja VAV", { variant: "square", icon: "air-vent", category: "hvac", subtitle: "Volumen variable" }),
    defineShape("hvac.diffuser", "Difusor", { variant: "circle", icon: "wind", category: "hvac", subtitle: "Suministro a zona" }),
    defineShape("hvac.grille", "Rejilla", { variant: "wide", icon: "panels", category: "hvac", subtitle: "Retorno · transferencia" }),
    defineShape("hvac.silencer", "Atenuador acústico", { variant: "wide", icon: "volume-x", category: "hvac", subtitle: "Control de ruido" }),
    defineShape("hvac.zone", "Zona acondicionada", { variant: "package", icon: "building", category: "hvac", subtitle: "Espacio térmico" }),
  ]),
  make("refrigerant", [
    defineShape("hvac.liquid-line", "Línea de líquido", { variant: "duct", icon: "droplets", category: "hvac", subtitle: "Refrigerante líquido" }),
    defineShape("hvac.suction-line", "Línea de succión", { variant: "duct", icon: "wind", category: "hvac", subtitle: "Vapor a baja presión" }),
    defineShape("hvac.discharge-line", "Línea de descarga", { variant: "duct", icon: "thermometer", category: "hvac", subtitle: "Vapor a alta presión" }),
    defineShape("hvac.expansion-valve", "Válvula de expansión", { variant: "diamond", icon: "valve", category: "hvac", subtitle: "TXV · EEV · capilar" }),
    defineShape("hvac.solenoid-valve", "Válvula solenoide", { variant: "diamond", icon: "valve", category: "hvac", subtitle: "Control de refrigerante" }),
    defineShape("hvac.ball-valve", "Válvula de corte", { variant: "diamond", icon: "valve", category: "hvac", subtitle: "Aislamiento de línea" }),
    defineShape("hvac.filter-drier", "Filtro deshidratador", { variant: "cylinder", icon: "filter", category: "hvac", subtitle: "Línea de líquido" }),
    defineShape("hvac.sight-glass", "Visor de líquido", { variant: "circle", icon: "eye", category: "hvac", subtitle: "Indicador de humedad" }),
    defineShape("hvac.receiver", "Recibidor de líquido", { variant: "cylinder", icon: "container", category: "hvac", subtitle: "Almacenamiento de refrigerante" }),
    defineShape("hvac.accumulator", "Acumulador de succión", { variant: "cylinder", icon: "container", category: "hvac", subtitle: "Protección del compresor" }),
    defineShape("hvac.oil-separator", "Separador de aceite", { variant: "cylinder", icon: "filter", category: "hvac", subtitle: "Retorno de aceite" }),
    defineShape("hvac.service-port", "Puerto de servicio", { variant: "circle", icon: "gauge", category: "hvac", subtitle: "Alta · baja presión" }),
  ]),
  make("controls", [
    defineShape("hvac.thermostat", "Termostato", { variant: "circle", icon: "thermometer", category: "hvac", subtitle: "Consigna y modo" }),
    defineShape("hvac.temperature-sensor", "Sensor de temperatura", { variant: "circle", icon: "thermometer", category: "hvac", subtitle: "NTC · PT100 · RTD" }),
    defineShape("hvac.pressure-sensor", "Transductor de presión", { variant: "circle", icon: "gauge", category: "hvac", subtitle: "Presión · diferencial" }),
    defineShape("hvac.humidity-sensor", "Sensor de humedad", { variant: "circle", icon: "droplets", category: "hvac", subtitle: "Humedad relativa" }),
    defineShape("hvac.co2-sensor", "Sensor CO₂", { variant: "circle", icon: "activity", category: "hvac", subtitle: "Calidad de aire" }),
    defineShape("hvac.flow-switch", "Interruptor de flujo", { variant: "circle", icon: "waves", category: "hvac", subtitle: "Prueba de caudal" }),
    defineShape("hvac.controller", "Controlador / BMS", { variant: "wide", icon: "circuit", category: "hvac", subtitle: "DDC · automatización" }),
    defineShape("hvac.actuator", "Actuador HVAC", { variant: "square", icon: "settings", category: "hvac", subtitle: "Válvula · compuerta" }),
    defineShape("hvac.pressure-gauge", "Manómetro", { variant: "circle", icon: "gauge", category: "hvac", subtitle: "Lectura local" }),
    defineShape("hvac.alarm", "Alarma HVAC", { variant: "pill", icon: "siren", category: "alert", subtitle: "Falla · límite · protección" }),
  ]),
  make("safety", [
    defineShape("hvac.drain", "Drenaje de condensados", { variant: "duct", icon: "droplets", category: "hvac", subtitle: "Bandeja · sifón · desagüe" }),
    defineShape("hvac.electrical-feed", "Alimentación eléctrica", { variant: "wide", icon: "plug", category: "industrial", subtitle: "Circuito · protección" }),
    defineShape("hvac.disconnect", "Seccionador", { variant: "square", icon: "power", category: "industrial", subtitle: "Aislamiento eléctrico" }),
    defineShape("hvac.vibration-isolator", "Aislador de vibración", { variant: "wide", icon: "activity", category: "hvac", subtitle: "Soporte antivibratorio" }),
    defineShape("hvac.access-panel", "Registro de acceso", { variant: "square", icon: "door", category: "hvac", subtitle: "Mantenimiento" }),
    defineShape("hvac.equipment-tag", "Etiqueta de equipo", { variant: "note", icon: "tag", category: "hvac", subtitle: "Código · ubicación · datos" }),
  ]),
];
