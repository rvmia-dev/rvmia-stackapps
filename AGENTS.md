# Reglas de ingeniería del proyecto

Antes de intervenir una app, leer `.agents/skills/rvmia-frontend-architecture/SKILL.md` y revisar el módulo original que resuelve la función antes de diseñar una segunda implementación.

- Mantener separación MVC y por capas: dominio/modelos sin UI, controladores/hooks para interacción y estado, vistas/componentes para presentación y servicios/adaptadores para IO.
- Reutilizar primero componentes, controladores, utilidades y patrones ya probados en otras apps de este stack. Evitar duplicar herramientas, paneles, gestos y validación.
- Mantener componentes pequeños y reutilizables; abstraer comportamiento compartido en `src/shared` cuando no dependa de una app concreta. No hacer que una vista importe lógica interna de otra app si puede extraerse a un módulo compartido sin acoplamiento.
- Mantener los cambios existentes del usuario y las funciones operativas. No retirar capacidades ni datos del catálogo por una limpieza visual.
- Distinguir entidades del modelo: equipos/componentes son nodos; cables, tuberías, canaletas y bandejas son rutas/herramientas de línea, nunca nodos.
- Las interacciones del lienzo deben soportar puntero y teclado, captura de puntero, cancelación y selección de forma consistente. No acoplar el paneo a que el gesto comience sobre el fondo.
- Toda operación asíncrona o de IO debe manejar errores con `try/catch`, mensajes claros, `console.error` con contexto y resultados explícitos. Validar entradas en la capa que las recibe.
- No duplicar lógica de negocio dentro de JSX. Mantener funciones de dominio puras y controladores enfocados.
- Comentar decisiones de arquitectura e invariantes no obvias, no narrar cada línea.
- Antes de cerrar un cambio, revisar el diff, ejecutar el build disponible y reportar qué se verificó y qué queda pendiente.
