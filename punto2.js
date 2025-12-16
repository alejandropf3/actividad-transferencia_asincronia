const paquetes = [
    { id: 1001, destino: "Zona Norte", tiempo: 3000 },
    { id: 1002, destino: "Zona Sur", tiempo: 1500 },
    { id: 1003, destino: "Zona Este", tiempo: 4000 },
    { id: 1004, destino: "Zona Oeste", tiempo: 2000 },
    { id: 1005, destino: "Centro", tiempo: 1000 }
];

// Función para simular la entrega de un paquete
const entregarPaquete = (paquete) => {
    return new Promise((resolve, reject) => {
        console.log(`[INICIO] Paquete ${paquete.id} saliendo hacia ${paquete.destino}...`);

        setTimeout(() => {
            // Simulamos una posibilidad de fallo del 20%
            const exito = Math.random() > 0.2;

            if (exito) {
                console.log(`[ENTREGADO] Paquete ${paquete.id} entregado en ${paquete.destino}`);
                resolve({
                    id: paquete.id,
                    estado: "Exitoso",
                    mensaje: `Entregado en ${paquete.destino} (${paquete.tiempo / 1000}s)`
                });
            } else {
                console.log(`[FALLO] Paquete ${paquete.id} no pudo ser entregado en ${paquete.destino}`);
                reject({
                    id: paquete.id,
                    estado: "Fallido",
                    mensaje: `Error en entrega a ${paquete.destino}`
                });
            }
        }, paquete.tiempo);
    });
};

// Función principal para gestionar las entregas en paralelo
const gestionarEntregas = async (listaPaquetes) => {
    console.log("=== Iniciando Jornada de Entregas ===\n");
    const inicioProceso = Date.now();
    const ordenFinalizacion = [];

    // Envolvemos promesas básicas para capturar el momento de finalización para el reporte de orden
    const promesasConSeguimiento = listaPaquetes.map(pkg => {
        return entregarPaquete(pkg)
            .then(res => {
                ordenFinalizacion.push(res.id);
                return res;
            })
            .catch(err => {
                ordenFinalizacion.push(err.id);
                throw err;
            });
    });

    // Promise.allSettled espera a que TODAS terminen, sea éxito o error
    const resultados = await Promise.allSettled(promesasConSeguimiento);

    const finProceso = Date.now();

    console.log("\n========================================");
    console.log("Reporte Final de Entregas");
    console.log("========================================");

    // Mostrar resultados individuales
    resultados.forEach((resultado) => {
        if (resultado.status === 'fulfilled') {
            console.log(`✅ ID: ${resultado.value.id} | Estado: ${resultado.value.estado} | Detalle: ${resultado.value.mensaje}`);
        } else {
            console.log(`❌ ID: ${resultado.reason.id} | Estado: ${resultado.reason.estado} | Detalle: ${resultado.reason.mensaje}`);
        }
    });

    console.log("----------------------------------------");
    console.log(`Orden de finalización real: ${ordenFinalizacion.join(" -> ")}`);
    console.log(`Tiempo total de operación: ${(finProceso - inicioProceso) / 1000} segundos`);
    console.log("========================================");
};

// Ejecutar la simulación
gestionarEntregas(paquetes);
