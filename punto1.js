const usuarios = [
    { id: 1, nombre: "Ana", tiempo: 3000 },
    { id: 2, nombre: "Beto", tiempo: 2000 },
    { id: 3, nombre: "Carla", tiempo: 4000 },
    { id: 4, nombre: "David", tiempo: 1000 }
];

// Función para simular la atención de un usuario
const atenderUsuario = (usuario) => {
    return new Promise((resolve) => {
        console.log(`\n--- Comenzando atención a ${usuario.nombre} ---`);
        console.log(`Tiempo estimado: ${usuario.tiempo / 1000} segundos`);

        setTimeout(() => {
            console.log(`--- Fin de atención a ${usuario.nombre} ---`);
            resolve({
                ...usuario,
                atendido: true
            });
        }, usuario.tiempo);
    });
};

// Función principal para gestionar la cola
const gestionarCola = async (listaUsuarios) => {
    console.log("Iniciando proceso de atención de la cola...");
    const inicioProceso = Date.now();
    const ordenAtencion = [];

    // Procesamiento secuencial (uno a la vez)
    for (const usuario of listaUsuarios) {
        // Esperamos a que termine de atender al usuario actual antes de pasar al siguiente
        const usuarioAtendido = await atenderUsuario(usuario);
        ordenAtencion.push(usuarioAtendido);
    }

    const finProceso = Date.now();
    const tiempoTotal = (finProceso - inicioProceso) / 1000;

    console.log("\n========================================");
    console.log("Resumen del Proceso:");
    console.log("========================================");
    console.log(`Orden de atención: ${ordenAtencion.map(u => u.nombre).join(" -> ")}`);
    console.log(`Tiempo total del proceso: ${tiempoTotal} segundos`);
    console.log("========================================");
};

// Ejecutar la simulación
gestionarCola(usuarios);