const item = (id, product, description, symbol, pins = 4) => ({ id, product, description, symbol, pins })
const group = (id, label, brand, products) => ({ id, label, brand, products })

export const INDUSTRIAL_GROUPS = [
  group('siemens-plc','Siemens · referencias verificadas','Siemens',[
    item('siemens.logo8-4','LOGO! 8.4 · 12/24RCE · 6ED1052-1MD08-0BA2','Módulo lógico · 8 DI (4 AI) · 4 DO relé','plc',0),item('siemens.s7-1200-g2','SIMATIC S7-1200 G2 · CPU 1212C DC/DC/DC · 6ES7212-1AG50-0XB0','8 DI/6 DQ · 24 V DC','plc',0),
  ]),
  group('arduino','Arduino · referencias verificadas','Arduino',[
    item('arduino.uno-q-2gb','UNO Q 2GB · ABX00162','QRB2210 Debian + STM32U585 Arduino Core','board',0),item('arduino.uno-q-4gb','UNO Q 4GB · ABX00173','QRB2210 Debian + STM32U585 Arduino Core','board',0),item('arduino.uno-r3','UNO Rev3 · A000066','ATmega328P · 5 V · 14 E/S digitales','board',0),item('arduino.uno-r4-minima','UNO R4 Minima · ABX00080','Renesas RA4M1 · 48 MHz','board',0),item('arduino.uno-r4-wifi','UNO R4 WiFi · ABX00087','RA4M1 + módulo ESP32-S3','board',0),item('arduino.mega-2560','Mega 2560 Rev3 · A000067','ATmega2560 · 54 E/S digitales · 4 UART','board',0),item('arduino.portenta-h7','Portenta H7 · ABX00042','STM32H747 dual-core · M7/M4','board',0),
  ]),
  group('espressif','Espressif · DevKit oficiales','Espressif',[
    item('esp32-devkitc','ESP32-DevKitC V4 · WROOM-32*','ESP32 clásico · confirmar sufijo del módulo','board',16),item('esp32-c3-devkit','ESP32-C3-DevKitC-02','RISC-V · Wi-Fi · Bluetooth LE','board',14),item('esp32-s3-devkit','ESP32-S3-DevKitC-1','USB OTG · WROOM-1/1U y memoria variable','board',18),item('esp32-c6-devkit','ESP32-C6-DevKitC-1 v1.2','Wi-Fi 6 · BLE · Thread/Zigbee · 8 MB flash','board',16),
  ]),
  group('raspberry','Raspberry Pi · microcontrolador','Raspberry Pi',[
    item('raspberry.pico2','Pico 2 · RP2350','Microcontrolador · C/C++ SDK o MicroPython','board',12),
  ]),
  group('openplc','OpenPLC · software y símbolos de destino','OpenPLC',[
    item('openplc.runtime','OpenPLC Runtime · software','Runtime IEC 61131-3 · requiere equipo anfitrión compatible','server',0),item('openplc.linux','OpenPLC Runtime · Linux','Runtime de software para Linux · no es hardware','server',0),
  ]),
  group('jci-nce','Johnson Controls · referencias verificadas','Johnson Controls',[
    item('jci.snc25151','Metasys SNC25151-0','Network Control Engine · 40 E/S integradas','controller',16),
  ]),
  group('jci-symbols','Johnson Controls · símbolos genéricos BAS','Johnson Controls',[
    item('jci.metasys-server','Servidor Metasys · símbolo','Símbolo de arquitectura · referencia/modelo configurable','server',0),item('jci.iot-sensor','Sensor BAS · símbolo','Símbolo de instrumentación · referencia configurable','sensor',0),item('jci.actuator','Actuador HVAC · símbolo','Símbolo de campo · referencia configurable','actuator',0),
  ]),
  group('protection','Protección eléctrica','Genérico',[
    item('electrical.mcb','Breaker modular','Interruptor termomagnético · polos configurables','breaker',4),item('electrical.mccb','Breaker caja moldeada','Protección de alimentador','breaker',6),item('electrical.rcd','Interruptor diferencial','Protección diferencial','breaker',4),item('electrical.fuse','Portafusible','Protección por fusible','fuse',2),item('electrical.isolator','Seccionador','Aislamiento de circuito','switch',4),item('electrical.surge','DPS','Protección contra sobretensiones','protection',4),item('electrical.motor-breaker','Guardamotor','Protección de motor','breaker',6),
  ]),
  group('control','Control y maniobra','Genérico',[
    item('electrical.contactor','Contactor','Contactor de potencia · bobina configurable','contactor',6),item('electrical.relay','Relé auxiliar','Relé electromecánico','relay',6),item('electrical.safety-relay','Relé de seguridad','Enclavamiento y parada de emergencia','relay',8),item('electrical.thermal','Relé térmico','Protección de sobrecarga','relay',6),item('electrical.vfd','Variador de frecuencia','Accionamiento de motor AC','drive',6),item('electrical.soft-starter','Arrancador suave','Arranque progresivo de motor','drive',6),item('electrical.transformer','Transformador','Transformación de tensión de control','transformer',4),item('electrical.psu24','Fuente 24 VDC','Fuente para circuitos de control','power',4),item('electrical.terminal','Bornera','Terminal de conexión y distribución','terminal',4),item('electrical.motor','Motor trifásico','Motor AC · potencia y placa configurables','motor',6),
  ]),
  group('field','Campo e instrumentación','Genérico',[
    item('field.sensor-prox','Sensor inductivo','Sensor de proximidad','sensor',3),item('field.sensor-photo','Sensor fotoeléctrico','Detección óptica','sensor',3),item('field.pressure','Transmisor de presión','4–20 mA / protocolo configurable','sensor',4),item('field.temperature','Sensor de temperatura','RTD / termopar','sensor',3),item('field.flow','Caudalímetro','Medición de flujo','sensor',4),item('field.level','Sensor de nivel','Medición discreta o continua','sensor',4),item('field.pushbutton','Pulsador','Mando NA / NC','switch',2),item('field.estop','Parada de emergencia','Pulsador de seguridad enclavable','switch',2),item('field.selector','Selector','Selector de posiciones','switch',3),item('field.indicator','Piloto indicador','Indicador luminoso','indicator',2),item('field.solenoid','Electroválvula','Bobina de válvula de proceso','actuator',2),
  ]),
  group('enclosures','Cofres y envolventes','Infraestructura',[
    item('enclosure.wall','Cofre mural','Envolvente compacta de pared','enclosure',0),item('enclosure.floor','Armario de piso','Gabinete autoportante industrial','enclosure',0),item('enclosure.modular','Cofre modular','Armario modular ampliable','enclosure',0),item('enclosure.stainless','Cofre inoxidable','Envolvente para ambiente corrosivo','enclosure',0),item('enclosure.junction','Caja de paso','Caja de conexiones / derivación','junction',0),item('enclosure.console','Consola de operador','Pupitre con panel frontal','enclosure',0),item('enclosure.backplate','Placa de montaje','Panel posterior de montaje','backplate',0),
  ]),
  group('wiring','Cableado y conductores','Infraestructura',[
    item('wire.control','Cable de control','Multiconductor apantallado o no apantallado','wire',0),item('wire.power','Alimentación 24 VDC','Par de alimentación de control','wire',0),item('wire.ac3','Alimentación trifásica','L1 · L2 · L3 · PE','wire',0),item('wire.analog','Señal analógica','4–20 mA / 0–10 V','wire',0),item('wire.ethernet','Ethernet industrial','Cat 5e / Cat 6','wire',0),item('wire.profinet','PROFINET','Bus industrial Ethernet','wire',0),item('wire.rs485','RS-485 / Modbus','Par diferencial A/B','wire',0),item('wire.ground','Conductor PE','Puesta a tierra de protección','ground',0),item('wire.flex','Manguera flexible','Cable flexible multiconductor','wire',0),
  ]),
  group('containment','Tuberías, canaletas y bandejas','Infraestructura',[
    item('containment.emt','Tubería EMT','Conduit metálico rígido','conduit',0),item('containment.flex','Tubería flexible','Conduit flexible / liquid-tight','conduit',0),item('containment.pvc','Tubería PVC','Canalización no metálica','conduit',0),item('containment.tray-ladder','Bandeja tipo escalera','Soporte de cables de potencia','tray',0),item('containment.tray-perforated','Bandeja perforada','Soporte ventilado de cableado','tray',0),item('containment.tray-wiremesh','Bandeja malla','Canastilla portacables','tray',0),item('containment.duct','Canaleta ranurada','Ducto para tablero de control','duct',0),item('containment.wireway','Canaleta cerrada','Ducto de distribución con tapa','duct',0),item('containment.cable-trunk','Ducto portacables','Canalización de recorrido','duct',0),
  ]),
  group('network','Redes industriales','Genérico',[
    item('network.switch','Switch industrial','Ethernet administrable / no administrable','network',8),item('network.router','Router industrial','Enrutamiento y acceso remoto','network',4),item('network.gateway','Gateway de protocolo','Conversión entre buses industriales','network',6),item('network.remote-io','E/S remotas','Módulo de entradas y salidas distribuidas','io',12),item('network.hmi','HMI','Interfaz hombre-máquina','hmi',4),item('network.scada','SCADA','Supervisión y adquisición de datos','server',4),
  ]),
]

export const INDUSTRIAL_BRANDS = [...new Set(INDUSTRIAL_GROUPS.map(({ brand }) => brand))]
import { getDeviceTechnicalData } from './deviceTechnicalData.js'

export const INDUSTRIAL_PRODUCTS = INDUSTRIAL_GROUPS.flatMap((g) => g.products.map((p) => ({ ...p, technicalData:getDeviceTechnicalData(p.id), isGenericSymbol:g.brand==='Genérico'||g.brand==='Infraestructura'||p.id.startsWith('jci.')||p.id.startsWith('openplc.'), groupId:g.id, group:g.label, brand:g.brand })))
export const findIndustrialProduct = (id) => INDUSTRIAL_PRODUCTS.find((product) => product.id === id)
