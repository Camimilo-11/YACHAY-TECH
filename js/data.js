/* Datos de ejemplo de la demo. No hay backend: todo vive en este archivo. */
window.DEMO = {
  student: {
    user: "camilo.vasquez",
    name: "Camilo Vásquez",
    role: "Alumno",
    level: "Pregrado",
    program: "3ER NIVEL/Computación"
  },

  holds: [
    { date: "07/12/2026", name: "Ficha Socioeconómica", effect: "Suspender Inscripción" },
    { date: "07/12/2026", name: "Matrícula Diferenciada", effect: "Suspender Inscripción" }
  ],

  periods: ["2026/SEMESTRE 02"],

  report: {
    period: "2026/SEMESTRE 02",
    serie: "001",
    rows: [
      { session: "ÚNICA", code: "ECMC1010", type: "LECTURE", name: "INTELIGENCIA ARTIFICIAL", section: "CA18", credits: "2,67", points: "6,00", projected: "--", final: "6" },
      { session: "ÚNICA", code: "ECMC1018", type: "LECTURE", name: "ANALISIS DE ALGORITMOS", section: "CA13", credits: "2,67", points: "4,00", projected: "--", final: "4" },
      { session: "ÚNICA", code: "ECMC1020", type: "LECTURE", name: "BASES DE DATOS", section: "CA15", credits: "2,67", points: "6,60", projected: "--", final: "6.6" },
      { session: "ÚNICA", code: "ECMC1022", type: "LECTURE", name: "METODOS DE OPTIMIZACION", section: "CA19", credits: "2,92", points: "6,40", projected: "--", final: "6.4" },
      { session: "ÚNICA", code: "ECMC1023", type: "LECTURE", name: "REDES", section: "CA20", credits: "2,67", points: "7,40", projected: "--", final: "7.4" },
      { session: "ÚNICA", code: "ECMC1024", type: "LECTURE", name: "INGENIERIA DE SOFTWARE", section: "CA21", credits: "2,67", points: "10,00", projected: "--", final: "10" }
    ],
    totals: {
      attempted: "5,00",
      earned: "5,00",
      gpaPeriod: "7,30",
      gpaTotal: "6,80",
      awardsPeriod: "",
      awardsTotal: ""
    }
  },

  checklistRanges: ["Últimos 3 Meses", "Últimos 6 Meses", "Último Año", "Todas"],
  pageSizes: ["10", "25", "50"]
};
