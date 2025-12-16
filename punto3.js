// Datos simulados de entrada
const usuario = {
    nombre: "Juan Perez",
    correo: "juan.perez@example.com",
    documento: "123456789"
};

// 1. Validar correo en un servicio externo
const validarCorreo = (correo) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Simulamos que correos con "error" en el nombre fallan
            if (correo.includes("error")) {
                reject({ validacion: "Correo", estado: "Rechazado", error: "Formato inválido o dominio no permitido" });
            } else {
                resolve({ validacion: "Correo", estado: "Aprobado" });
            }
        }, 1500); // 1.5 segundos
    });
};

// 2. Validar documento en una base remota
const validarDocumento = (documento) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Simulamos que documentos que empiezan con "0" fallan
            if (documento.startsWith("0")) {
                reject({ validacion: "Documento", estado: "Rechazado", error: "Documento reportado o inexistente" });
            } else {
                resolve({ validacion: "Documento", estado: "Aprobado" });
            }
        }, 2000); // 2 segundos
    });
};

// 3. Validar disponibilidad del usuario en un registro global
const validarDisponibilidad = (nombre) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Simulamos éxito siempre para este ejemplo, o falla al azar si se quisiera
            const disponible = true;
            if (disponible) {
                resolve({ validacion: "Disponibilidad", estado: "Aprobado" });
            } else {
                reject({ validacion: "Disponibilidad", estado: "Rechazado", error: "Usuario ya registrado" });
            }
        }, 1000); // 1 segundo
    });
};

const validarFormulario = async (datos) => {
    console.log("Iniciando validación de formulario...");
    const inicio = Date.now();

    // Ejecutamos todas en paralelo
    const validaciones = [
        validarCorreo(datos.correo),
        validarDocumento(datos.documento),
        validarDisponibilidad(datos.nombre)
    ];

    const resultados = await Promise.allSettled(validaciones);
    const fin = Date.now();

    // Procesar resultados
    const estadoValidaciones = resultados.map(res => {
        if (res.status === 'fulfilled') {
            return res.value;
        } else {
            return res.reason;
        }
    });

    // Verificar si TODAS fueron aprobadas
    const todosAprobados = estadoValidaciones.every(v => v.estado === "Aprobado");

    // Resultados individuales
    console.log("\n--- Detalles de Validación ---");
    estadoValidaciones.forEach(v => {
        const icono = v.estado === "Aprobado" ? "✅" : "❌";
        const mensajeError = v.error ? ` - Razón: ${v.error}` : "";
        console.log(`${icono} ${v.validacion}: ${v.estado}${mensajeError}`);
    });

    // Resultado final consolidado
    console.log("\n========================================");
    if (todosAprobados) {
        console.log("RESULTADO FINAL: Formulario Validado Exitosamente");
    } else {
        console.log("RESULTADO FINAL: Validación Fallida - Revise los errores");
    }
    console.log(`Tiempo total de validación: ${(fin - inicio) / 1000} segundos`);
    console.log("========================================");
};

// Ejecutar prueba
validarFormulario(usuario);
