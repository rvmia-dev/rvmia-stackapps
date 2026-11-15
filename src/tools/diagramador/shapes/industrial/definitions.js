import { defineShape } from '../common.js'

const makePalette = (id, name, specs) => ({ id, name, shapes: specs.map(([slug, label, icon, subtitle]) => defineShape(`industrial.${id}.${slug}`, label, { variant: 'wide', icon, category: 'industrial', subtitle })) })

export const INDUSTRIAL_PALETTES = [
  makePalette('control', 'Automatización industrial · control', [
    ['plc', 'PLC', 'circuit', 'Controlador lógico programable'], ['pac', 'PAC', 'microchip', 'Control de procesos y movimiento'],
    ['rtu', 'RTU', 'router', 'Unidad terminal remota'], ['dcs', 'DCS', 'panels', 'Sistema de control distribuido'],
    ['safety-controller', 'PLC de seguridad', 'shieldCheck', 'Control instrumentado de seguridad'], ['hmi', 'HMI', 'screen', 'Interfaz operador-máquina'],
    ['scada', 'SCADA', 'activity', 'Supervisión y adquisición de datos'], ['remote-io', 'E/S remotas', 'cable', 'Módulos de entradas y salidas'],
    ['edge-controller', 'Controlador Edge', 'cpu', 'Control y procesamiento en borde'], ['control-panel', 'Tablero de control', 'circuit', 'Envolvente, protecciones y control'],
  ]),
  makePalette('instrumentation', 'Automatización industrial · instrumentación', [
    ['sensor', 'Sensor', 'activity', 'Elemento primario de medición'], ['transmitter', 'Transmisor', 'send', 'Señal 4–20 mA · HART'],
    ['temperature', 'Temperatura', 'thermometer', 'RTD · termopar'], ['pressure', 'Presión', 'gauge', 'Presión manométrica o diferencial'],
    ['flow', 'Caudal', 'waves', 'Medidor o interruptor de flujo'], ['level', 'Nivel', 'scan', 'Medición de nivel'],
    ['analyzer', 'Analizador', 'binary', 'Analizador de proceso'], ['limit-switch', 'Final de carrera', 'circleCheck', 'Detección de posición'],
    ['control-valve', 'Válvula de control', 'valve', 'Elemento final de control'], ['actuator', 'Actuador', 'settings', 'Eléctrico · neumático · hidráulico'],
  ]),
  makePalette('drives', 'Automatización industrial · accionamientos', [
    ['motor', 'Motor eléctrico', 'settings', 'Motor AC · DC · servo'], ['vfd', 'Variador de frecuencia', 'activity', 'Control de velocidad y torque'],
    ['soft-starter', 'Arrancador suave', 'zap', 'Arranque progresivo'], ['contactor', 'Contactor', 'power', 'Conmutación de potencia'],
    ['circuit-breaker', 'Interruptor automático', 'shield', 'Protección de circuito'], ['safety-relay', 'Relé de seguridad', 'shieldCheck', 'Parada de emergencia y enclavamientos'],
    ['power-supply', 'Fuente DC', 'plug', 'Alimentación de control'], ['transformer', 'Transformador', 'arrowDownUp', 'Adaptación de tensión'],
    ['grounding', 'Puesta a tierra', 'cable', 'Protección equipotencial'], ['robot-cell', 'Celda robotizada', 'bot', 'Robot · resguardo · periféricos'],
  ]),
  makePalette('protocols', 'Automatización industrial · protocolos', [
    ['opc-ua', 'OPC UA', 'network', 'Interoperabilidad industrial'], ['modbus-tcp', 'Modbus TCP', 'network', 'Ethernet industrial'],
    ['modbus-rtu', 'Modbus RTU', 'cable', 'Serial RS-485'], ['profinet', 'PROFINET', 'network', 'Red de automatización Ethernet'],
    ['ethernet-ip', 'EtherNet/IP', 'network', 'CIP sobre Ethernet'], ['bacnet-ip', 'BACnet/IP', 'building', 'Automatización de edificios'],
    ['mqtt', 'MQTT', 'message', 'Mensajería publish/subscribe'], ['canopen', 'CANopen', 'cable', 'Bus de campo CAN'],
    ['io-link', 'IO-Link', 'plug', 'Comunicación con sensores y actuadores'], ['rs485', 'RS-485', 'cable', 'Capa física serial'],
  ]),
]
