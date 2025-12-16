// Simulación de Servicios Externos

// Servicio A: Disponibilidad (Independiente)
const servicioA_Disponibilidad = (fail = false) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (fail) reject({ servicio: "A", error: "Error de conexión en Disponibilidad" });
            else resolve({ servicio: "A", estado: "OK", datos: "Recurso Disponible" });
        }, 1000);
    });
};

// Servicio B: Información de Usuario (Base para D)
const servicioB_Usuario = (fail = false) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (fail) reject({ servicio: "B", error: "Usuario no encontrado" });
            else resolve({ servicio: "B", estado: "OK", datos: { nombre: "Carlos", nivel: "Gold" } });
        }, 1500);
    });
};

// Servicio C: Historial (Base para D)
const servicioC_Historial = (fail = false) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (fail) reject({ servicio: "C", error: "Timeout en Historial" });
            else resolve({ servicio: "C", estado: "OK", datos: ["Compra 1", "Compra 2"] });
        }, 2000);
    });
};

// Servicio D: Recomendaciones (Depende de B y C)
const servicioD_Recomendaciones = (datosB, datosC, fail = false) => {
    return new Promise((resolve, reject) => {
        console.log("--> Iniciando Servicio D (Recomendaciones) con datos de B y C...");
        setTimeout(() => {
            if (fail) reject({ servicio: "D", error: "Fallo en motor de IA" });
            else resolve({
                servicio: "D",
                estado: "OK",
                datos: `Recomendación para ${datosB.nombre}: Producto Premium basado en ${datosC.length} compras previas.`
            });
        }, 1000);
    });
};

// ORQUESTADOR CENTRAL
const ejecutarIntegracion = async (configFallo = {}) => {
    console.log("=== Iniciando Integración de Servicios ===\n");
    const inicioTotal = Date.now();
    const resultados = [];

    // 1. Ejecutar A en paralelo
    const promesaA = servicioA_Disponibilidad(configFallo.A)
        .then(res => {
            console.log("[FIN] Servicio A");
            return res;
        })
        .catch(err => {
            console.log("[ERROR] Servicio A");
            return err; // Retornamos el error como valor para que no rompa Promise.allSettled global si quisiéramos usarlo así, pero aquí lo manejamos individualmente en el flujo macro
        });

    // 2. Ejecutar B y C en paralelo, y si ambos tienen éxito, ejecutar D
    const promesaRamaD = Promise.all([
        servicioB_Usuario(configFallo.B),
        servicioC_Historial(configFallo.C)
    ]).then(([resB, resC]) => {
        console.log("[FIN] Servicios B y C. Procediendo a D...");
        // Agregar resultados intermedios al registro (opcional, o solo guardarlos)
        resultados.push(resB, resC);
        // Ejecutar D
        return servicioD_Recomendaciones(resB.datos, resC.datos, configFallo.D)
            .then(resD => {
                console.log("[FIN] Servicio D");
                return resD;
            });
    }).catch(err => {
        // Si B o C fallan, capturamos el error aquí
        console.log(`[ERROR] Fallo en dependencia (B o C): ${err.error}. Se cancela Servicio D.`);
        return { servicio: "Rama B-C-D", error: "Dependencias fallidas", detalle: err };
    });

    // Esperamos a que terminen la Rama A y la Rama D (que incluye B y C)
    const [resultadoA, resultadoRamaD] = await Promise.all([promesaA, promesaRamaD]);

    const finTotal = Date.now();

    // Consolidación final
    // Nota: resultadoRamaD puede ser el resultado de D (si todo OK) o el error de B/C/D.
    // Si B y C tuvieron éxito, resultadoRamaD es lo que retornó D. Pero necesitamos asegurarnos de tener los datos de B y C en el reporte final si quisiéramos mostrarlos explícitamente siempre.
    // En la implementación actual, 'resultados' array ya tiene B y C si tuvieron éxito. Si fallaron, el catch devolvió el error.

    // Vamos a armar una lista plana para el reporte
    const reporteFinal = [];
    if (resultadoA.servicio) reporteFinal.push(resultadoA);

    // Para la rama compleja, inferimos
    if (resultadoRamaD.servicio === "D") {
        // Si llegó D, B y C exitosos están en 'resultados'
        reporteFinal.push(...resultados);
        reporteFinal.push(resultadoRamaD);
    } else {
        // Falló algo en la cadena.
        reporteFinal.push(resultadoRamaD);
    }

    console.log("\n========================================");
    console.log("INFORME FINAL UNIFICADO");
    console.log("========================================");

    let hayErrores = false;
    reporteFinal.forEach(item => {
        if (item.error) {
            hayErrores = true;
            console.log(`❌ [${item.servicio}] Error: ${item.error} ${item.detalle ? '(' + item.detalle.servicio + ')' : ''}`);
        } else {
            console.log(`✅ [${item.servicio}] ${JSON.stringify(item.datos)}`);
        }
    });

    console.log("----------------------------------------");
    console.log(`Estado Global: ${hayErrores ? "⚠️ CON ERRORES" : "✅ INTEGRACIÓN EXITOSA"}`);
    console.log(`Tiempo Total: ${(finTotal - inicioTotal) / 1000} segundos`);
    console.log("========================================");
};

// EJECUCIÓN
// Escenario 1: Todo Exitoso
ejecutarIntegracion();

// Escenario 2: Falla Servicio B (Descomentar para probar)
// setTimeout(() => {
//    console.log("\n\n--- Probando Fallo en B ---");
//    ejecutarIntegracion({ B: true });
// }, 5000);
