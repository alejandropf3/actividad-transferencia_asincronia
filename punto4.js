// Simulación de funciones del sistema

// 1. Validar stock (Obligatorio)
const validarStock = (producto) => {
    return new Promise((resolve, reject) => {
        console.log(`[STOCK] Validando disponibilidad de ${producto}...`);
        setTimeout(() => {
            if (producto === "Agotado") {
                reject("[STOCK] Error: Producto fuera de stock");
            } else {
                console.log(`[STOCK] ${producto} disponible.`);
                resolve(100); // Precio base simulado
            }
        }, 1000);
    });
};

// 2. Calcular costos (Obligatorio)
const calcularCostos = (precioBase) => {
    return new Promise((resolve) => {
        console.log(`[COSTOS] Calculando impuestos y envío...`);
        setTimeout(() => {
            const total = precioBase * 1.19 + 10; // IVA + Envío
            console.log(`[COSTOS] Costo total calculado: $${total}`);
            resolve(total);
        }, 1500);
    });
};

// 3. Recomendaciones (Opcional - Paralelo)
const generarRecomendaciones = (producto) => {
    return new Promise((resolve) => {
        console.log(`[RECOMENDACIONES] Buscando productos similares a ${producto}... (Segundo plano)`);
        setTimeout(() => {
            console.log(`[RECOMENDACIONES] Cliente, si te gusta ${producto}, te recomendamos: Funda protectora.`);
            resolve("Recomendación generada");
        }, 3000); // Tarda más que los procesos obligatorios para demostrar no-bloqueo
    });
};

// 4. Factura (Obligatorio - Depende de anteriores)
const enviarFactura = (pedidoId, total) => {
    return new Promise((resolve) => {
        console.log(`[FACTURA] Generando factura para pedido #${pedidoId}...`);
        setTimeout(() => {
            console.log(`[FACTURA] Factura enviada por $${total}.`);
            resolve("Factura enviada");
        }, 500);
    });
};

// Flujo Principal
const procesarPedido = async (pedidoId, producto) => {
    console.log(`\n=== Procesando Pedido #${pedidoId} : ${producto} ===`);
    const inicio = Date.now();

    // Paso Opcional: Se lanza sin await para no bloquear
    generarRecomendaciones(producto).then(() => {
        // Callback simple para loguear cuando termine, sin afectar flujo principal
        // Nota: En un caso real podríamos guardar esto en BD
    }).catch(err => console.error(err));

    try {
        // Pasos Obligatorios (Secuenciales)
        const precioBase = await validarStock(producto);
        const total = await calcularCostos(precioBase);
        await enviarFactura(pedidoId, total);

        const fin = Date.now();
        console.log(`\n✅ PEDIDO #${pedidoId} COMPLETADO EXITOSAMENTE`);
        console.log(`Tiempo de flujo obligatorio: ${(fin - inicio) / 1000} segundos`);

    } catch (error) {
        console.error(`\n❌ ERROR EN PEDIDO #${pedidoId}: ${error}`);
        console.log("No se generó factura debido al error en un paso obligatorio.");
    }
    console.log("========================================\n");
};

// Ejecución
// Caso 1: Éxito
procesarPedido(501, "Laptop Gamer");

// Caso 2: Fallo en Stock (Descomentar para probar)
// setTimeout(() => procesarPedido(502, "Agotado"), 5000);
