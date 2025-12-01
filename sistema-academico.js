// Base de datos de estudiantes
const estudiantes = [
  {
    id: 1,
    nombre: 'Ana García',
    edad: 22,
    carrera: 'Ingeniería Informática',
    calificaciones: [
      { asignatura: 'Matemáticas', nota: 8.5, creditos: 6 },
      { asignatura: 'Programación', nota: 9.0, creditos: 8 },
      { asignatura: 'Bases de Datos', nota: 9.5, creditos: 10 }
    ],
    activo: true,
    matriculas: []
  },
  {
    id: 2,
    nombre: 'Carlos López',
    edad: 24,
    carrera: 'Ingeniería Informática',
    calificaciones: [
      { asignatura: 'Matemáticas', nota: 6.0, creditos: 6 },
      { asignatura: 'Programación', nota: 8.5, creditos: 8 },
      { asignatura: 'Redes', nota: 7.0, creditos: 5 }
    ],
    activo: true,
    matriculas: []
  },
  {
    id: 3,
    nombre: 'María Rodríguez',
    edad: 21,
    carrera: 'Arquitectura',
    calificaciones: [
      { asignatura: 'Dibujo Técnico', nota: 9.5, creditos: 4 },
      { asignatura: 'Historia del Arte', nota: 8.0, creditos: 3 }
    ],
    activo: false,
    matriculas: []
  }
];

// Catálogo de asignaturas disponibles
const catalogoAsignaturas = [
  { codigo: 'MAT101', nombre: 'Matemáticas', creditos: 6, prerequisitos: [] },
  { codigo: 'PRG101', nombre: 'Programación', creditos: 8, prerequisitos: [] },
  { codigo: 'BDD101', nombre: 'Bases de Datos', creditos: 4, prerequisitos: ['PRG101'] },
  { codigo: 'RED101', nombre: 'Redes', creditos: 5, prerequisitos: ['PRG101'] },
  { codigo: 'ALG201', nombre: 'Algoritmos Avanzados', creditos: 6, prerequisitos: ['PRG101', 'MAT101'] },
  { codigo: 'DIB101', nombre: 'Dibujo Técnico', creditos: 4, prerequisitos: [] },
  { codigo: 'ART101', nombre: 'Historia del Arte', creditos: 3, prerequisitos: [] },
  { codigo: 'EST101', nombre: 'Estadística', creditos: 5, prerequisitos: ['MAT101'] }
];

// Sistema de análisis académico
const AnalizadorAcademico = {
  calcularPromedioPonderado(estudiante) {
    const { calificaciones } = estudiante;
    if (calificaciones.length === 0) return 0;
    
    const totalCreditos = calificaciones.reduce((sum, cal) => sum + cal.creditos, 0);
    const sumaPonderada = calificaciones.reduce((sum, cal) => sum + (cal.nota * cal.creditos), 0);

    return totalCreditos > 0 ? sumaPonderada / totalCreditos : 0;
  },

  mejoresPorCarrera(estudiantes, limite = 3) {
    const porCarrera = estudiantes.reduce((grupos, estudiante) => {
      const carrera = estudiante.carrera;
      if (!grupos[carrera]) grupos[carrera] = [];
      grupos[carrera].push({
        ...estudiante,
        promedio: this.calcularPromedioPonderado(estudiante)
      });
      return grupos;
    }, {});

    const resultado = {};
    for (const [carrera, estudiantesCarrera] of Object.entries(porCarrera)) {
      resultado[carrera] = estudiantesCarrera
        .sort((a, b) => b.promedio - a.promedio)
        .slice(0, limite);
    }

    return resultado;
  },

  analizarAsignaturas(estudiantes) {
    const todasCalificaciones = estudiantes.flatMap(estudiante =>
      estudiante.calificaciones.map(cal => ({
        asignatura: cal.asignatura,
        nota: cal.nota,
        estudiante: estudiante.nombre,
        carrera: estudiante.carrera
      }))
    );

    const porAsignatura = todasCalificaciones.reduce((grupos, cal) => {
      const asignatura = cal.asignatura;
      if (!grupos[asignatura]) {
        grupos[asignatura] = [];
      }
      grupos[asignatura].push(cal);
      return grupos;
    }, {});

    return Object.entries(porAsignatura).map(([asignatura, calificaciones]) => {
      const notas = calificaciones.map(c => c.nota);
      const promedio = notas.reduce((sum, nota) => sum + nota, 0) / notas.length;

      return {
        asignatura,
        promedio: Math.round(promedio * 100) / 100,
        estudiantes: calificaciones.length,
        maxNota: Math.max(...notas),
        minNota: Math.min(...notas),
        carreras: [...new Set(calificaciones.map(c => c.carrera))]
      };
    });
  },

  generarReporte(estudiante) {
    const promedio = this.calcularPromedioPonderado(estudiante);
    const { calificaciones } = estudiante;

    const {
      nombre,
      edad,
      carrera,
      activo,
      calificaciones: [
        primeraCalificacion,
        segundaCalificacion,
        ...restoCalificaciones
      ] = []
    } = estudiante;

    return {
      estudiante: { nombre, edad, carrera, activo },
      rendimiento: {
        promedio,
        totalAsignaturas: calificaciones.length,
        mejorNota: calificaciones.length > 0 ? Math.max(...calificaciones.map(c => c.nota)) : 0,
        peorNota: calificaciones.length > 0 ? Math.min(...calificaciones.map(c => c.nota)) : 0,
        asignaturasAprobadas: calificaciones.filter(c => c.nota >= 7).length
      },
      detalle: {
        primeraAsignatura: primeraCalificacion,
        segundaAsignatura: segundaCalificacion,
        otrasAsignaturas: restoCalificaciones.length
      }
    };
  }
};

// Sistema de Matrícula con validaciones
const SistemaMatricula = {
  validarMatricula(estudiante, codigoAsignatura, asignaturas) {
    const errores = [];
    
    if (!estudiante.activo) {
      errores.push('El estudiante no está activo');
    }

    const asignatura = asignaturas.find(a => a.codigo === codigoAsignatura);
    if (!asignatura) {
      errores.push('La asignatura no existe en el catálogo');
      return { valido: false, errores };
    }

    const yaMatriculada = estudiante.matriculas.some(m => m.codigo === codigoAsignatura);
    if (yaMatriculada) {
      errores.push('El estudiante ya está matriculado en esta asignatura');
    }

    const yaAprobada = estudiante.calificaciones.some(c => 
      c.asignatura === asignatura.nombre && c.nota >= 7
    );
    if (yaAprobada) {
      errores.push('El estudiante ya aprobó esta asignatura');
    }

    const creditosTotales = estudiante.matriculas.reduce((sum, m) => {
      const asig = asignaturas.find(a => a.codigo === m.codigo);
      return sum + (asig ? asig.creditos : 0);
    }, 0) + asignatura.creditos;

    if (creditosTotales > 24) {
      errores.push('Se excede el límite de créditos por período (máximo 24)');
    }

    const asignaturasAprobadas = estudiante.calificaciones
      .filter(c => c.nota >= 7)
      .map(c => {
        const asig = asignaturas.find(a => a.nombre === c.asignatura);
        return asig ? asig.codigo : null;
      })
      .filter(Boolean);

    const prerequisitosFaltantes = asignatura.prerequisitos.filter(
      pre => !asignaturasAprobadas.includes(pre)
    );

    if (prerequisitosFaltantes.length > 0) {
      errores.push(`Faltan prerequisitos: ${prerequisitosFaltantes.join(', ')}`);
    }

    return {
      valido: errores.length === 0,
      errores,
      asignatura
    };
  },

  matricularEstudiante(estudiante, codigoAsignatura, asignaturas) {
    const validacion = this.validarMatricula(estudiante, codigoAsignatura, asignaturas);
    
    if (!validacion.valido) {
      return {
        exito: false,
        errores: validacion.errores,
        estudiante
      };
    }

    const nuevaMatricula = {
      codigo: codigoAsignatura,
      nombre: validacion.asignatura.nombre,
      creditos: validacion.asignatura.creditos,
      fechaMatricula: new Date().toISOString(),
      estado: 'matriculado'
    };

    return {
      exito: true,
      estudiante: {
        ...estudiante,
        matriculas: [...estudiante.matriculas, nuevaMatricula]
      }
    };
  },

  desmatricularEstudiante(estudiante, codigoAsignatura) {
    const matriculas = estudiante.matriculas.filter(m => m.codigo !== codigoAsignatura);
    
    return {
      ...estudiante,
      matriculas
    };
  },

  obtenerCreditosActuales(estudiante, asignaturas) {
    return estudiante.matriculas.reduce((sum, m) => {
      const asig = asignaturas.find(a => a.codigo === m.codigo);
      return sum + (asig ? asig.creditos : 0);
    }, 0);
  }
};

// Sistema de cálculo de GPA
const SistemaGPA = {
  convertirNotaALetra(nota) {
    if (nota >= 9.0) return 'A';
    if (nota >= 8.0) return 'B';
    if (nota >= 7.0) return 'C';
    if (nota >= 6.0) return 'D';
    return 'F';
  },

  convertirLetraAPuntos(letra) {
    const conversion = { 'A': 4.0, 'B': 3.0, 'C': 2.0, 'D': 1.0, 'F': 0.0 };
    return conversion[letra] || 0.0;
  },

  calcularGPA(estudiante) {
    if (estudiante.calificaciones.length === 0) return 0.0;

    const totalPuntos = estudiante.calificaciones.reduce((sum, cal) => {
      const letra = this.convertirNotaALetra(cal.nota);
      const puntos = this.convertirLetraAPuntos(letra);
      return sum + (puntos * cal.creditos);
    }, 0);

    const totalCreditos = estudiante.calificaciones.reduce((sum, cal) => sum + cal.creditos, 0);

    return totalCreditos > 0 ? totalPuntos / totalCreditos : 0.0;
  },

  calcularGPAConCalificacion(estudiante, nuevaCalificacion) {
    const estudianteActualizado = {
      ...estudiante,
      calificaciones: [...estudiante.calificaciones, nuevaCalificacion]
    };

    return this.calcularGPA(estudianteActualizado);
  },

  obtenerClasificacion(gpa) {
    if (gpa >= 3.5) return 'Summa Cum Laude';
    if (gpa >= 3.0) return 'Magna Cum Laude';
    if (gpa >= 2.5) return 'Cum Laude';
    if (gpa >= 2.0) return 'Satisfactorio';
    return 'Necesita mejorar';
  },

  generarReporteGPA(estudiante) {
    const gpa = this.calcularGPA(estudiante);
    const clasificacion = this.obtenerClasificacion(gpa);

    const detalleCalificaciones = estudiante.calificaciones.map(cal => ({
      asignatura: cal.asignatura,
      nota: cal.nota,
      letra: this.convertirNotaALetra(cal.nota),
      puntos: this.convertirLetraAPuntos(this.convertirNotaALetra(cal.nota)),
      creditos: cal.creditos
    }));

    return {
      estudiante: estudiante.nombre,
      gpa: Math.round(gpa * 100) / 100,
      clasificacion,
      detalleCalificaciones
    };
  }
};

// Sistema de predicción de rendimiento
const SistemaPrediccion = {
  calcularTendencia(calificaciones) {
    if (calificaciones.length < 2) return 0;

    const notas = calificaciones.map(c => c.nota);
    const n = notas.length;
    
    let sumaX = 0;
    let sumaY = 0;
    let sumaXY = 0;
    let sumaX2 = 0;

    for (let i = 0; i < n; i++) {
      sumaX += i;
      sumaY += notas[i];
      sumaXY += i * notas[i];
      sumaX2 += i * i;
    }

    const pendiente = (n * sumaXY - sumaX * sumaY) / (n * sumaX2 - sumaX * sumaX);
    
    return pendiente;
  },

  predecirProximaNota(estudiante) {
    if (estudiante.calificaciones.length === 0) return null;

    const tendencia = this.calcularTendencia(estudiante.calificaciones);
    const ultimaNota = estudiante.calificaciones[estudiante.calificaciones.length - 1].nota;
    
    let notaPredicha = ultimaNota + tendencia;
    notaPredicha = Math.max(0, Math.min(10, notaPredicha));

    return {
      notaPredicha: Math.round(notaPredicha * 100) / 100,
      tendencia: tendencia > 0 ? 'mejorando' : tendencia < 0 ? 'decayendo' : 'estable',
      confianza: this.calcularConfianza(estudiante.calificaciones)
    };
  },

  calcularConfianza(calificaciones) {
    if (calificaciones.length < 3) return 'baja';
    if (calificaciones.length < 5) return 'media';
    return 'alta';
  },

  analizarRiesgo(estudiante) {
    const promedio = AnalizadorAcademico.calcularPromedioPonderado(estudiante);
    const prediccion = this.predecirProximaNota(estudiante);
    
    let nivelRiesgo = 'bajo';
    let recomendaciones = [];

    if (promedio < 6.0) {
      nivelRiesgo = 'alto';
      recomendaciones.push('Considerar tutoría académica');
      recomendaciones.push('Reducir carga de créditos');
    } else if (promedio < 7.0) {
      nivelRiesgo = 'medio';
      recomendaciones.push('Revisar hábitos de estudio');
    }

    if (prediccion && prediccion.tendencia === 'decayendo') {
      nivelRiesgo = nivelRiesgo === 'bajo' ? 'medio' : 'alto';
      recomendaciones.push('Atención: tendencia negativa detectada');
    }

    return {
      estudiante: estudiante.nombre,
      nivelRiesgo,
      promedio: Math.round(promedio * 100) / 100,
      prediccion,
      recomendaciones
    };
  },

  generarPrediccionCarrera(estudiante, asignaturas) {
    const creditosAprobados = estudiante.calificaciones
      .filter(c => c.nota >= 7)
      .reduce((sum, c) => sum + c.creditos, 0);

    const creditosTotalesCarrera = 180;
    const progreso = (creditosAprobados / creditosTotalesCarrera) * 100;

    const promedio = AnalizadorAcademico.calcularPromedioPonderado(estudiante);
    const creditosPorPeriodo = 18;
    
    const periodosRestantes = Math.ceil((creditosTotalesCarrera - creditosAprobados) / creditosPorPeriodo);
    const fechaEstimadaGraduacion = new Date();
    fechaEstimadaGraduacion.setMonth(fechaEstimadaGraduacion.getMonth() + (periodosRestantes * 6));

    return {
      estudiante: estudiante.nombre,
      creditosAprobados,
      creditosTotales: creditosTotalesCarrera,
      progreso: Math.round(progreso * 100) / 100 + '%',
      periodosRestantes,
      fechaEstimadaGraduacion: fechaEstimadaGraduacion.toISOString().split('T')[0],
      promedioActual: Math.round(promedio * 100) / 100
    };
  }
};

// Sistema de generación de reportes PDF
const GeneradorReportesPDF = {
  generarEncabezado() {
    return [
      '='.repeat(80),
      'UNIVERSIDAD NACIONAL - SISTEMA DE GESTIÓN ACADÉMICA',
      'Reporte Generado: ' + new Date().toLocaleString(),
      '='.repeat(80),
      ''
    ];
  },

  generarPie() {
    return [
      '',
      '-'.repeat(80),
      'Documento generado automáticamente',
      'Para uso académico únicamente',
      '-'.repeat(80)
    ];
  },

  generarReporteEstudiante(estudiante, incluirPredicciones = true) {
    const lineas = [];
    lineas.push('PDF ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++');
    lineas.push(...this.generarEncabezado());
    lineas.push('INFORMACIÓN DEL ESTUDIANTE');
    lineas.push('-'.repeat(80));
    lineas.push(`ID: ${estudiante.id}`);
    lineas.push(`Nombre: ${estudiante.nombre}`);
    lineas.push(`Edad: ${estudiante.edad}`);
    lineas.push(`Carrera: ${estudiante.carrera}`);
    lineas.push(`Estado: ${estudiante.activo ? 'Activo' : 'Inactivo'}`);
    lineas.push('');

    const promedio = AnalizadorAcademico.calcularPromedioPonderado(estudiante);
    const gpa = SistemaGPA.calcularGPA(estudiante);
    const clasificacion = SistemaGPA.obtenerClasificacion(gpa);

    lineas.push('RENDIMIENTO ACADÉMICO');
    lineas.push('-'.repeat(80));
    lineas.push(`Promedio Ponderado: ${Math.round(promedio * 100) / 100}`);
    lineas.push(`GPA: ${Math.round(gpa * 100) / 100}`);
    lineas.push(`Clasificación: ${clasificacion}`);
    lineas.push('');
    lineas.push('CALIFICACIONES');
    lineas.push('-'.repeat(80));
    lineas.push(String.prototype.padEnd.call('Asignatura', 30) + 
                String.prototype.padEnd.call('Nota', 10) + 
                String.prototype.padEnd.call('Letra', 10) + 
                'Créditos');
    lineas.push('-'.repeat(80));
    
    estudiante.calificaciones.forEach(cal => {
      const letra = SistemaGPA.convertirNotaALetra(cal.nota);
      lineas.push(
        String.prototype.padEnd.call(cal.asignatura, 30) +
        String.prototype.padEnd.call(cal.nota.toString(), 10) +
        String.prototype.padEnd.call(letra, 10) +
        cal.creditos
      );
    });
    lineas.push('');

    if (estudiante.matriculas.length > 0) {
      lineas.push('MATRÍCULAS ACTUALES');
      lineas.push('-'.repeat(80));
      estudiante.matriculas.forEach(m => {
        lineas.push(`${m.nombre} (${m.codigo}) - ${m.creditos} créditos`);
      });
      lineas.push('');
    }

    if (incluirPredicciones) {
      const prediccion = SistemaPrediccion.predecirProximaNota(estudiante);
      const riesgo = SistemaPrediccion.analizarRiesgo(estudiante);
      lineas.push('ANÁLISIS PREDICTIVO');
      lineas.push('-'.repeat(80));
      
      if (prediccion) {
        lineas.push(`Nota predicha próxima asignatura: ${prediccion.notaPredicha}`);
        lineas.push(`Tendencia: ${prediccion.tendencia}`);
        lineas.push(`Confianza: ${prediccion.confianza}`);
      }
      
      lineas.push(`Nivel de riesgo: ${riesgo.nivelRiesgo}`);
      
      if (riesgo.recomendaciones.length > 0) {
        lineas.push('Recomendaciones:');
        riesgo.recomendaciones.forEach(rec => {
          lineas.push(`  - ${rec}`);
        });
      }
      lineas.push('');
    }

    lineas.push(...this.generarPie());

    return lineas.join('\n');
  },

  generarReporteCarrera(estudiantes, carrera) {
    const lineas = [];
    
    lineas.push(...this.generarEncabezado());
    lineas.push(`REPORTE DE CARRERA: ${carrera}`);
    lineas.push('-'.repeat(80));
    
    const estudiantesCarrera = estudiantes.filter(e => e.carrera === carrera);
    
    lineas.push(`Total de estudiantes: ${estudiantesCarrera.length}`);
    lineas.push(`Estudiantes activos: ${estudiantesCarrera.filter(e => e.activo).length}`);
    lineas.push('');

    const promedios = estudiantesCarrera.map(e => 
      AnalizadorAcademico.calcularPromedioPonderado(e)
    );
    
    const promedioCarrera = promedios.reduce((sum, p) => sum + p, 0) / promedios.length;
    
    lineas.push('ESTADÍSTICAS');
    lineas.push('-'.repeat(80));
    lineas.push(`Promedio de la carrera: ${Math.round(promedioCarrera * 100) / 100}`);
    lineas.push(`Mejor promedio: ${Math.max(...promedios).toFixed(2)}`);
    lineas.push(`Promedio más bajo: ${Math.min(...promedios).toFixed(2)}`);
    lineas.push('');
    lineas.push('RANKING DE ESTUDIANTES');
    lineas.push('-'.repeat(80));
    
    const ranking = estudiantesCarrera
      .map(e => ({
        nombre: e.nombre,
        promedio: AnalizadorAcademico.calcularPromedioPonderado(e)
      }))
      .sort((a, b) => b.promedio - a.promedio);

    ranking.forEach((item, index) => {
      lineas.push(`${index + 1}. ${item.nombre}: ${Math.round(item.promedio * 100) / 100}`);
    });

    lineas.push(...this.generarPie());

    return lineas.join('\n');
  },

  generarReporteGeneral(estudiantes) {
    const lineas = [];
    
    lineas.push(...this.generarEncabezado());
    
    lineas.push('REPORTE GENERAL DEL SISTEMA');
    lineas.push('-'.repeat(80));
    
    const totalEstudiantes = estudiantes.length;
    const estudiantesActivos = estudiantes.filter(e => e.activo).length;
    
    const carreras = [...new Set(estudiantes.map(e => e.carrera))];
    
    lineas.push(`Total de estudiantes: ${totalEstudiantes}`);
    lineas.push(`Estudiantes activos: ${estudiantesActivos}`);
    lineas.push(`Carreras: ${carreras.length}`);
    lineas.push('');

    lineas.push('DISTRIBUCIÓN POR CARRERA');
    lineas.push('-'.repeat(80));
    
    carreras.forEach(carrera => {
      const cantidad = estudiantes.filter(e => e.carrera === carrera).length;
      lineas.push(`${carrera}: ${cantidad} estudiantes`);
    });
    lineas.push('');

    const promedioGeneral = estudiantes.reduce((sum, e) => 
      sum + AnalizadorAcademico.calcularPromedioPonderado(e), 0
    ) / estudiantes.length;

    lineas.push('ESTADÍSTICAS GENERALES');
    lineas.push('-'.repeat(80));
    lineas.push(`Promedio general: ${Math.round(promedioGeneral * 100) / 100}`);
    
    const totalCalificaciones = estudiantes.reduce((sum, e) => 
      sum + e.calificaciones.length, 0
    );
    lineas.push(`Total de calificaciones registradas: ${totalCalificaciones}`);

    lineas.push(...this.generarPie());

    return lineas.join('\n');
  },

  guardarReporte(contenido, nombreArchivo) {
    return {
      exito: true,
      nombreArchivo,
      tamaño: contenido.length,
      lineas: contenido.split('\n').length,
      mensaje: `Reporte generado: ${nombreArchivo}`
    };
  }
};

// Operaciones
const OperacionesInmutables = {
  agregarCalificacion(estudiante, nuevaCalificacion) {
    return {
      ...estudiante,
      calificaciones: [...estudiante.calificaciones, nuevaCalificacion]
    };
  },

  actualizarCalificacion(estudiante, asignatura, nuevaNota) {
    return {
      ...estudiante,
      calificaciones: estudiante.calificaciones.map(cal =>
        cal.asignatura === asignatura
          ? { ...cal, nota: nuevaNota }
          : cal
      )
    };
  },

  eliminarCalificacion(estudiante, asignatura) {
    return {
      ...estudiante,
      calificaciones: estudiante.calificaciones.filter(cal => 
        cal.asignatura !== asignatura
      )
    };
  },

  activarEstudiante(estudiante) {
    return { ...estudiante, activo: true };
  },

  desactivarEstudiante(estudiante) {
    return { ...estudiante, activo: false };
  },

  actualizarDatos(estudiante, datos) {
    return { ...estudiante, ...datos };
  },

  clonarEstudiante(estudiante) {
    return {
      ...estudiante,
      id: Math.floor(Math.random() * 10000),
      calificaciones: estudiante.calificaciones.map(cal => ({ ...cal })),
      matriculas: estudiante.matriculas.map(m => ({ ...m }))
    };
  }
};

//Sistema
console.log('SISTEMA ACADÉMICO EXTENDIDO - DEMOSTRACIÓN\n');

console.log('=== 1. SISTEMA DE MATRÍCULA ===\n');

let estudianteTest = { ...estudiantes[0] };

console.log('Matriculando en Algoritmos Avanzados...');
let resultadoMatricula = SistemaMatricula.matricularEstudiante(
  estudianteTest, 
  'ALG201', 
  catalogoAsignaturas
);

if (resultadoMatricula.exito) {
  estudianteTest = resultadoMatricula.estudiante;
  console.log('Matrícula exitosa');
  console.log('Créditos actuales:', SistemaMatricula.obtenerCreditosActuales(estudianteTest, catalogoAsignaturas));
} else {
  console.log('Errores:', resultadoMatricula.errores);
}

console.log('\nIntentando matricular sin prerequisitos (Estadística)...');
resultadoMatricula = SistemaMatricula.matricularEstudiante(
  estudianteTest,
  'EST101',
  catalogoAsignaturas
);

if (!resultadoMatricula.exito) {
  console.log('Errores detectados:', resultadoMatricula.errores);
}

console.log('\n=== 2. CÁLCULO DE GPA ===\n');

estudiantes.forEach(est => {
  const reporteGPA = SistemaGPA.generarReporteGPA(est);
  console.log(`${reporteGPA.estudiante}:`);
  console.log(`  GPA: ${reporteGPA.gpa}`);
  console.log(`  Clasificación: ${reporteGPA.clasificacion}`);
  console.log('');
});

console.log('=== 3. PREDICCIÓN DE RENDIMIENTO ===\n');

estudiantes.forEach(est => {
  const prediccion = SistemaPrediccion.predecirProximaNota(est);
  const riesgo = SistemaPrediccion.analizarRiesgo(est);
  
  console.log(`${est.nombre}:`);
  if (prediccion) {
    console.log(`  Próxima nota estimada: ${prediccion.notaPredicha}`);
    console.log(`  Tendencia: ${prediccion.tendencia}`);
  }
  console.log(`  Nivel de riesgo: ${riesgo.nivelRiesgo}`);
  if (riesgo.recomendaciones.length > 0) {
    console.log(`  Recomendaciones: ${riesgo.recomendaciones.join(', ')}`);
  }
  console.log('');
});

console.log('=== 4. PREDICCIÓN DE CARRERA ===\n');

const prediccionCarrera = SistemaPrediccion.generarPrediccionCarrera(
  estudiantes[0],
  catalogoAsignaturas
);

console.log(prediccionCarrera);

console.log('\n=== 5. OPERACIONES INMUTABLES ===\n');
const estudianteOriginal = estudiantes[1];
console.log('Estudiante original:', estudianteOriginal.nombre, '- Calificaciones:', estudianteOriginal.calificaciones.length);
const estudianteConNuevaNota = OperacionesInmutables.agregarCalificacion(
estudianteOriginal,
{ asignatura: 'Sistemas Operativos', nota: 8.8, creditos: 6 }
);
console.log('Después de agregar calificación (inmutable):');
console.log('  Original:', estudianteOriginal.calificaciones.length, 'calificaciones');
console.log('  Nuevo:', estudianteConNuevaNota.calificaciones.length, 'calificaciones');
const estudianteActualizado = OperacionesInmutables.actualizarCalificacion(
estudianteOriginal,
'Matemáticas',
9.5
);
console.log('\nActualización de nota (inmutable):');
console.log('  Original - Matemáticas:', estudianteOriginal.calificaciones.find(c => c.asignatura === 'Matemáticas').nota);
console.log('  Actualizado - Matemáticas:', estudianteActualizado.calificaciones.find(c => c.asignatura === 'Matemáticas').nota);
console.log('\n=== 6. GENERACIÓN DE REPORTES PDF (Simulacion) ===\n');
console.log('Generando reporte individual...\n');
const reporteIndividual = GeneradorReportesPDF.generarReporteEstudiante(estudiantes[0], true);
console.log(reporteIndividual);
console.log('\n' + '='.repeat(80) + '\n');
console.log('Generando reporte de carrera...\n');
const reporteCarrera = GeneradorReportesPDF.generarReporteCarrera(
estudiantes,
'Ingeniería Informática'
);
console.log(reporteCarrera);
console.log('\n' + '='.repeat(80) + '\n');
console.log('Generando reporte general...\n');
const reporteGeneral = GeneradorReportesPDF.generarReporteGeneral(estudiantes);
console.log(reporteGeneral);
console.log('\n' + '='.repeat(80) + '\n');
const guardado = GeneradorReportesPDF.guardarReporte(
reporteIndividual,
'reporte_ana_garcia.pdf'
);
console.log('Resultado de guardado:', guardado);
console.log('\nSistema completado exitosamente');