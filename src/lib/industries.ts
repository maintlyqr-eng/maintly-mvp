import type { AppLocale } from "@/i18n/routing";

// Contenido de /industries/<rubro> en los tres idiomas. Solo lo usa el servidor
// (la página se arma ahí), así que no pesa en el navegador del visitante.
// Los historiales son ejemplos inventados, nunca datos de clientes.

type ServiceKey = "service" | "repair" | "inspection" | "oilChange" | "filterChange" | "tireChange" | "brakeService" | "other";

type IndustryText = {
  h1: string;
  title: string;        // para Google
  description: string;  // para Google
  intro: string;
  log: [string, string][];
  machine: string;
  notes: [string, string, string];
  faq: [string, string][];
  notice?: string;
};

export type Industry = {
  slug: string;
  n: number;            // industryNTitle en messages
  unit: "km" | "h" | "none";
  rows: [string, number | null, ServiceKey][];
  text: Record<AppLocale, IndustryText>;
};

export const INDUSTRIES: Industry[] = [
  {
    slug: "automotive", n: 1, unit: "km",
    rows: [["2026-11-12", 84200, "oilChange"], ["2026-06-03", 76500, "brakeService"], ["2026-01-20", 69100, "tireChange"]],
    text: {
      es: {
        h1: "Historial de service para autos, motos y flotas",
        title: "Historial de service para autos, motos y flotas con QR | MaintlyQR",
        description: "Llevá el historial de mantenimiento de tu auto, moto, camión o flota con un código QR. Aceite, frenos, cubiertas y kilómetros en un solo lugar. Gratis.",
        intro: "El papelito del último cambio de aceite se borra, y la libreta de service se pierde cuando el vehículo cambia de manos. Con un QR pegado en el vehículo, cualquier mecánico ve qué se hizo, cuándo y con cuántos kilómetros.",
        log: [
          ["Aceite y filtros", "Kilómetros del cambio, qué aceite lleva y qué filtros se pusieron."],
          ["Frenos", "Pastillas, discos y líquido, y cómo estaban al revisarlos."],
          ["Cubiertas", "Cambio, rotación, alineación y balanceo."],
          ["Correas y cadenas", "Distribución y accesorios, o la transmisión si es una moto."],
          ["Batería y electricidad", "Fecha de la batería y fallas que ya se diagnosticaron."],
          ["Reparaciones", "Qué falló y qué repuesto se usó, para no empezar de cero la próxima vez."],
        ],
        machine: "Camioneta de reparto 07",
        notes: ["Cambio de aceite y filtros de aceite y aire.", "Pastillas delanteras nuevas. Discos dentro de medida.", "Cuatro cubiertas nuevas, alineación y balanceo."],
        faq: [
          ["¿Sirve para una flota?", "Sí. Cada vehículo tiene su QR y su historial, y vos los ves todos juntos en tu panel, con los próximos services."],
          ["¿Y si vendo el auto?", "El historial queda con el vehículo. El comprador escanea el QR y ve cómo se lo cuidó."],
        ],
      },
      en: {
        h1: "Service history for cars, motorcycles and fleets",
        title: "Car, motorcycle and fleet service history by QR code | MaintlyQR",
        description: "Keep the maintenance history of your car, motorcycle, truck or fleet on a QR code. Oil, brakes, tyres and mileage in one place. Free.",
        intro: "The oil change sticker fades, and the logbook goes missing when the vehicle changes hands. With a QR on the vehicle, any mechanic can see what was done, when, and at what mileage.",
        log: [
          ["Oil and filters", "Mileage at the change, which oil it takes and which filters went in."],
          ["Brakes", "Pads, discs and fluid, and what condition they were in."],
          ["Tyres", "Replacement, rotation, alignment and balancing."],
          ["Belts and chains", "Timing and accessory belts, or the drive chain on a motorcycle."],
          ["Battery and electrical", "Battery date and faults already diagnosed."],
          ["Repairs", "What failed and which part was used, so nobody starts from zero next time."],
        ],
        machine: "Delivery van 07",
        notes: ["Oil change, oil and air filters.", "New front pads. Discs within limits.", "Four new tyres, alignment and balancing."],
        faq: [
          ["Does it work for a fleet?", "Yes. Each vehicle has its own QR and history, and you see them all together in your dashboard, with upcoming services."],
          ["What if I sell the vehicle?", "The history stays with it. The buyer scans the QR and sees how it was looked after."],
        ],
      },
      pt: {
        h1: "Histórico de manutenção para carros, motos e frotas",
        title: "Histórico de manutenção de carros, motos e frotas com QR | MaintlyQR",
        description: "Mantenha o histórico de manutenção do seu carro, moto, caminhão ou frota em um QR code. Óleo, freios, pneus e quilometragem em um só lugar. Grátis.",
        intro: "A etiqueta da troca de óleo se apaga, e o manual de revisões some quando o veículo muda de dono. Com um QR no veículo, qualquer mecânico vê o que foi feito, quando e com qual quilometragem.",
        log: [
          ["Óleo e filtros", "Quilometragem da troca, qual óleo usa e quais filtros foram colocados."],
          ["Freios", "Pastilhas, discos e fluido, e em que estado estavam."],
          ["Pneus", "Troca, rodízio, alinhamento e balanceamento."],
          ["Correias e correntes", "Correia dentada e de acessórios, ou a relação no caso de motos."],
          ["Bateria e elétrica", "Data da bateria e falhas já diagnosticadas."],
          ["Reparos", "O que falhou e qual peça foi usada, para não começar do zero na próxima vez."],
        ],
        machine: "Van de entregas 07",
        notes: ["Troca de óleo e dos filtros de óleo e ar.", "Pastilhas dianteiras novas. Discos dentro da medida.", "Quatro pneus novos, alinhamento e balanceamento."],
        faq: [
          ["Serve para uma frota?", "Sim. Cada veículo tem seu QR e seu histórico, e você vê todos juntos no seu painel, com as próximas revisões."],
          ["E se eu vender o carro?", "O histórico fica com o veículo. O comprador escaneia o QR e vê como ele foi cuidado."],
        ],
      },
    },
  },
  {
    slug: "electrical", n: 2, unit: "none",
    rows: [["2026-10-08", null, "inspection"], ["2026-04-15", null, "repair"], ["2025-10-02", null, "inspection"]],
    text: {
      es: {
        h1: "Historial de mantenimiento para tableros e instalaciones eléctricas",
        title: "Registro de mantenimiento de tableros eléctricos con QR | MaintlyQR",
        description: "Registrá inspecciones, mediciones y reparaciones de tableros, transformadores y sistemas solares con un código QR en cada equipo. Gratis.",
        intro: "Cuando salta una protección, lo primero que hace falta saber es qué se tocó la última vez. Con un QR en la puerta del tablero, el electricista que llega lee el historial antes de abrir.",
        log: [
          ["Inspecciones", "Fecha, quién revisó y qué encontró."],
          ["Mediciones", "Aislación, puesta a tierra, tensión y carga, para comparar con la vez anterior."],
          ["Termografía", "Puntos calientes detectados y qué se hizo con cada uno."],
          ["Ajuste y limpieza", "Bornes reapretados y limpieza del gabinete."],
          ["Protecciones", "Interruptores y diferenciales probados o cambiados."],
          ["Modificaciones", "Circuitos agregados o cambiados desde la instalación."],
        ],
        machine: "Tablero general, planta baja",
        notes: ["Termografía sin puntos calientes. Bornes verificados.", "Se cambió el interruptor del circuito 12, disparaba sin carga.", "Prueba de diferenciales y medición de puesta a tierra. Todo en orden."],
        faq: [
          ["¿Reemplaza el certificado de la instalación?", "No. Es el historial de trabajo del equipo. Los certificados que exija tu país se siguen haciendo por su vía oficial."],
          ["¿Lo puede ver el cliente?", "Sí. Escanea el QR y ve las inspecciones, sin instalar nada ni crear una cuenta."],
        ],
      },
      en: {
        h1: "Maintenance history for switchboards and electrical installations",
        title: "Switchboard and electrical maintenance log by QR code | MaintlyQR",
        description: "Log inspections, test readings and repairs for switchboards, transformers and solar systems with a QR code on each one. Free.",
        intro: "When a breaker trips, the first thing you need to know is what was touched last time. With a QR on the switchboard door, the electrician reads the history before opening it.",
        log: [
          ["Inspections", "Date, who checked it and what they found."],
          ["Test readings", "Insulation, earthing, voltage and load, to compare with last time."],
          ["Thermal imaging", "Hot spots found and what was done about each one."],
          ["Tightening and cleaning", "Terminals retightened and enclosure cleaned."],
          ["Protection devices", "Breakers and residual current devices tested or replaced."],
          ["Changes", "Circuits added or altered since installation."],
        ],
        machine: "Main switchboard, ground floor",
        notes: ["Thermal scan, no hot spots. Terminals checked.", "Replaced breaker on circuit 12, tripping with no load.", "Residual current devices and earthing tested. All in order."],
        faq: [
          ["Does it replace the installation certificate?", "No. It is the work history of the equipment. Any certificates your country requires are still issued through the official channel."],
          ["Can the customer see it?", "Yes. They scan the QR and see the inspections, with no app and no account."],
        ],
      },
      pt: {
        h1: "Histórico de manutenção para quadros e instalações elétricas",
        title: "Registro de manutenção de quadros elétricos com QR | MaintlyQR",
        description: "Registre inspeções, medições e reparos de quadros, transformadores e sistemas solares com um QR code em cada equipamento. Grátis.",
        intro: "Quando um disjuntor desarma, a primeira coisa a saber é o que foi mexido da última vez. Com um QR na porta do quadro, o eletricista lê o histórico antes de abrir.",
        log: [
          ["Inspeções", "Data, quem verificou e o que encontrou."],
          ["Medições", "Isolação, aterramento, tensão e carga, para comparar com a vez anterior."],
          ["Termografia", "Pontos quentes encontrados e o que foi feito com cada um."],
          ["Reaperto e limpeza", "Bornes reapertados e limpeza do gabinete."],
          ["Proteções", "Disjuntores e DRs testados ou trocados."],
          ["Modificações", "Circuitos adicionados ou alterados desde a instalação."],
        ],
        machine: "Quadro geral, térreo",
        notes: ["Termografia sem pontos quentes. Bornes verificados.", "Trocado o disjuntor do circuito 12, desarmava sem carga.", "Teste dos DRs e medição do aterramento. Tudo em ordem."],
        faq: [
          ["Substitui o laudo da instalação?", "Não. É o histórico de trabalho do equipamento. Os laudos exigidos no seu país continuam sendo emitidos pela via oficial."],
          ["O cliente pode ver?", "Sim. Ele escaneia o QR e vê as inspeções, sem instalar nada e sem criar conta."],
        ],
      },
    },
  },
  {
    slug: "hvac", n: 3, unit: "h",
    rows: [["2026-11-25", 6120, "filterChange"], ["2026-08-14", 5480, "repair"], ["2026-03-05", 4300, "service"]],
    text: {
      es: {
        h1: "Historial de service para aire acondicionado y refrigeración",
        title: "Historial de service de aire acondicionado y chillers con QR | MaintlyQR",
        description: "Registrá filtros, presiones, carga de refrigerante y reparaciones de aires, cámaras y chillers con un código QR en cada equipo. Gratis.",
        intro: "Un equipo que pierde gas de a poco se nota comparando visitas, no en una sola. Con un QR en la unidad, el técnico ve las presiones y las cargas anteriores antes de sacar los manómetros.",
        log: [
          ["Filtros y limpieza", "Limpieza o cambio de filtros, serpentinas y bandejas."],
          ["Presiones y temperaturas", "Lecturas de cada visita, para ver la tendencia."],
          ["Refrigerante", "Tipo, cuánto se agregó o recuperó, y dónde estaba la fuga."],
          ["Compresor", "Consumo, aceite y ruidos."],
          ["Ventiladores y bombas", "Correas, rodamientos y motores."],
          ["Controles", "Sensores, alarmas y ajustes cambiados."],
        ],
        machine: "Chiller 2, azotea",
        notes: ["Filtros nuevos y limpieza de condensador.", "Fuga en válvula de servicio reparada. Prueba de presión y recarga.", "Service general. Presiones y consumo registrados."],
        faq: [
          ["¿Sirve si atiendo muchos clientes?", "Sí. Podés cargar tus clientes, asignarles sus equipos y ver qué services se vienen."],
          ["¿Reemplaza el registro oficial de refrigerantes?", "No. Te ayuda a tener los datos a mano, pero si tu país exige un registro oficial, ese se sigue llevando aparte."],
        ],
      },
      en: {
        h1: "Service history for air conditioning and refrigeration",
        title: "HVAC, air conditioning and chiller service log by QR code | MaintlyQR",
        description: "Log filters, pressures, refrigerant charges and repairs for AC units, cold rooms and chillers with a QR code on each one. Free.",
        intro: "A slow refrigerant leak shows up by comparing visits, not in a single one. With a QR on the unit, the technician sees earlier pressures and charges before getting the gauges out.",
        log: [
          ["Filters and cleaning", "Filters, coils and drain pans cleaned or replaced."],
          ["Pressures and temperatures", "Readings from each visit, so you can see the trend."],
          ["Refrigerant", "Type, how much was added or recovered, and where the leak was."],
          ["Compressor", "Current draw, oil and noise."],
          ["Fans and pumps", "Belts, bearings and motors."],
          ["Controls", "Sensors, alarms and settings that were changed."],
        ],
        machine: "Chiller 2, rooftop",
        notes: ["New filters, condenser cleaned.", "Leak at service valve repaired. Pressure tested and recharged.", "General service. Pressures and current draw recorded."],
        faq: [
          ["Does it work if I look after many customers?", "Yes. You can add your customers, assign their equipment to them and see which services are coming up."],
          ["Does it replace official refrigerant records?", "No. It keeps the data at hand, but if your country requires an official record, you still keep that separately."],
        ],
      },
      pt: {
        h1: "Histórico de manutenção para ar-condicionado e refrigeração",
        title: "Histórico de manutenção de ar-condicionado e chillers com QR | MaintlyQR",
        description: "Registre filtros, pressões, carga de fluido refrigerante e reparos de ar-condicionado, câmaras frias e chillers com um QR code. Grátis.",
        intro: "Um equipamento que perde gás aos poucos se percebe comparando visitas, não em uma só. Com um QR na unidade, o técnico vê as pressões e cargas anteriores antes de pegar os manômetros.",
        log: [
          ["Filtros e limpeza", "Limpeza ou troca de filtros, serpentinas e bandejas."],
          ["Pressões e temperaturas", "Leituras de cada visita, para ver a tendência."],
          ["Fluido refrigerante", "Tipo, quanto foi adicionado ou recolhido e onde estava o vazamento."],
          ["Compressor", "Corrente, óleo e ruídos."],
          ["Ventiladores e bombas", "Correias, rolamentos e motores."],
          ["Controles", "Sensores, alarmes e ajustes alterados."],
        ],
        machine: "Chiller 2, cobertura",
        notes: ["Filtros novos e limpeza do condensador.", "Vazamento na válvula de serviço reparado. Teste de pressão e recarga.", "Manutenção geral. Pressões e corrente registradas."],
        faq: [
          ["Serve se eu atendo muitos clientes?", "Sim. Você pode cadastrar seus clientes, vincular os equipamentos deles e ver as próximas manutenções."],
          ["Substitui o registro oficial de refrigerantes?", "Não. Ajuda a ter os dados à mão, mas se o seu país exige um registro oficial, ele continua sendo feito à parte."],
        ],
      },
    },
  },
  {
    slug: "heavy-equipment", n: 4, unit: "h",
    rows: [["2026-12-02", 7510, "service"], ["2026-09-18", 7020, "repair"], ["2026-06-30", 6500, "oilChange"]],
    text: {
      es: {
        h1: "Historial de mantenimiento para maquinaria pesada",
        title: "Historial de mantenimiento de maquinaria pesada por horas con QR | MaintlyQR",
        description: "Services por horas, hidráulica, tren rodante y reparaciones de excavadoras, cargadoras y grúas, en un código QR pegado en la máquina. Gratis.",
        intro: "La máquina cambia de obra, de operador y de mecánico, y el cuaderno queda en la obra anterior. Con el QR pegado en la máquina, el historial viaja con ella.",
        log: [
          ["Services por horas", "Qué se hizo y con cuántas horas, para saber cuándo toca el próximo."],
          ["Sistema hidráulico", "Mangueras, cilindros, filtros y aceite."],
          ["Tren rodante o cubiertas", "Desgaste medido en cada revisión."],
          ["Engrase", "Puntos engrasados y pernos o bujes con juego."],
          ["Desgaste", "Dientes, cuchillas y balde."],
          ["Fallas", "Código, causa y repuesto usado."],
        ],
        machine: "Excavadora 20 t, unidad 3",
        notes: ["Service completo. Muestras de aceite enviadas.", "Manguera del cilindro del brazo reemplazada.", "Aceite de motor y filtros."],
        faq: [
          ["¿El QR aguanta en una máquina?", "Depende de cómo lo imprimas. Conviene una etiqueta de vinilo laminado, en un lugar protegido como la puerta de la cabina."],
          ["¿Funciona sin señal en la obra?", "Los que ya tienen cuenta pueden seguir cargando services sin señal: se guardan en el celular y se suben solos al volver la conexión."],
        ],
      },
      en: {
        h1: "Maintenance history for heavy equipment",
        title: "Heavy equipment maintenance log by hours, on a QR code | MaintlyQR",
        description: "Hour-based services, hydraulics, undercarriage and repairs for excavators, loaders and cranes, on a QR code stuck to the machine. Free.",
        intro: "The machine moves to another site, another operator and another mechanic, and the logbook stays behind. With the QR on the machine, the history travels with it.",
        log: [
          ["Hour-based services", "What was done and at how many hours, so you know when the next one is due."],
          ["Hydraulics", "Hoses, cylinders, filters and oil."],
          ["Undercarriage or tyres", "Wear measured at each check."],
          ["Greasing", "Points greased, and pins or bushes with play."],
          ["Wear parts", "Teeth, cutting edges and bucket."],
          ["Faults", "Code, cause and part used."],
        ],
        machine: "20 t excavator, unit 3",
        notes: ["Full service. Oil samples sent.", "Boom cylinder hose replaced.", "Engine oil and filters."],
        faq: [
          ["Will the QR survive on a machine?", "It depends on how you print it. A laminated vinyl label in a sheltered spot, such as the cab door, works best."],
          ["Does it work with no signal on site?", "People with an account can keep logging services offline: they are stored on the phone and upload by themselves once the connection is back."],
        ],
      },
      pt: {
        h1: "Histórico de manutenção para máquinas pesadas",
        title: "Histórico de manutenção de máquinas pesadas por horas com QR | MaintlyQR",
        description: "Revisões por horas, hidráulica, material rodante e reparos de escavadeiras, carregadeiras e guindastes, em um QR code colado na máquina. Grátis.",
        intro: "A máquina muda de obra, de operador e de mecânico, e o caderno fica na obra anterior. Com o QR colado na máquina, o histórico viaja com ela.",
        log: [
          ["Revisões por horas", "O que foi feito e com quantas horas, para saber quando é a próxima."],
          ["Sistema hidráulico", "Mangueiras, cilindros, filtros e óleo."],
          ["Material rodante ou pneus", "Desgaste medido em cada verificação."],
          ["Lubrificação", "Pontos engraxados e pinos ou buchas com folga."],
          ["Peças de desgaste", "Dentes, lâminas e caçamba."],
          ["Falhas", "Código, causa e peça usada."],
        ],
        machine: "Escavadeira 20 t, unidade 3",
        notes: ["Revisão completa. Amostras de óleo enviadas.", "Mangueira do cilindro da lança trocada.", "Óleo do motor e filtros."],
        faq: [
          ["O QR aguenta em uma máquina?", "Depende de como você imprime. O melhor é uma etiqueta de vinil laminado, em um lugar protegido como a porta da cabine."],
          ["Funciona sem sinal na obra?", "Quem já tem conta pode continuar registrando sem sinal: os serviços ficam no celular e sobem sozinhos quando a conexão volta."],
        ],
      },
    },
  },
  {
    slug: "industrial", n: 5, unit: "h",
    rows: [["2026-10-21", 12800, "service"], ["2026-07-09", 11150, "repair"], ["2026-02-11", 8900, "inspection"]],
    text: {
      es: {
        h1: "Historial de mantenimiento para máquinas industriales",
        title: "Registro de mantenimiento de bombas, compresores y máquinas con QR | MaintlyQR",
        description: "Un código QR en cada bomba, compresor o línea con sus lubricaciones, vibraciones, cambios y paradas. Sin instalar programas. Gratis.",
        intro: "En una planta con turnos, lo que hizo la noche no siempre le llega a la mañana. Con un QR en cada máquina, el turno que entra lee qué pasó en el lugar.",
        log: [
          ["Lubricación", "Qué grasa o aceite, cuánto y en qué puntos."],
          ["Vibración y temperatura", "Lecturas para comparar y ver venir la falla."],
          ["Rodamientos y sellos", "Fecha de cambio y horas que duró el anterior."],
          ["Alineación y correas", "Ajustes, tensión y cambios."],
          ["Válvulas y filtros", "Limpieza, prueba y reemplazo."],
          ["Paradas", "Causa, cuánto tiempo y cómo se resolvió."],
        ],
        machine: "Compresor de tornillo, sala 1",
        notes: ["Aceite, filtro separador y filtro de aire.", "Rodamiento del motor reemplazado por ruido.", "Vibración tomada como referencia. Dentro de lo normal."],
        faq: [
          ["¿Necesito un sistema de mantenimiento grande?", "No. Podés empezar con una máquina y un QR impreso en tu oficina."],
          ["¿Quién puede cargar un trabajo?", "Quien tenga una cuenta gratis. Cada registro queda con fecha y nombre."],
        ],
      },
      en: {
        h1: "Maintenance history for industrial machines",
        title: "Pump, compressor and machine maintenance log by QR code | MaintlyQR",
        description: "A QR code on each pump, compressor or line with its lubrication, vibration readings, part changes and downtime. No software to install. Free.",
        intro: "In a plant that runs shifts, what the night crew did doesn't always reach the morning crew. With a QR on each machine, the next shift reads what happened on the spot.",
        log: [
          ["Lubrication", "Which grease or oil, how much and at which points."],
          ["Vibration and temperature", "Readings to compare, so you see a failure coming."],
          ["Bearings and seals", "Date changed and how many hours the last one lasted."],
          ["Alignment and belts", "Adjustments, tension and replacements."],
          ["Valves and filters", "Cleaned, tested and replaced."],
          ["Downtime", "Cause, how long and how it was solved."],
        ],
        machine: "Screw compressor, room 1",
        notes: ["Oil, separator filter and air filter.", "Motor bearing replaced due to noise.", "Baseline vibration reading taken. Within normal range."],
        faq: [
          ["Do I need a big maintenance system?", "No. You can start with one machine and a QR printed in your office."],
          ["Who can log a job?", "Anyone with a free account. Every record keeps its date and name."],
        ],
      },
      pt: {
        h1: "Histórico de manutenção para máquinas industriais",
        title: "Registro de manutenção de bombas, compressores e máquinas com QR | MaintlyQR",
        description: "Um QR code em cada bomba, compressor ou linha com lubrificações, vibração, trocas e paradas. Sem instalar programas. Grátis.",
        intro: "Em uma fábrica com turnos, o que a noite fez nem sempre chega à manhã. Com um QR em cada máquina, o turno que entra lê ali mesmo o que aconteceu.",
        log: [
          ["Lubrificação", "Qual graxa ou óleo, quanto e em quais pontos."],
          ["Vibração e temperatura", "Leituras para comparar e perceber a falha antes."],
          ["Rolamentos e vedações", "Data da troca e quantas horas durou o anterior."],
          ["Alinhamento e correias", "Ajustes, tensão e trocas."],
          ["Válvulas e filtros", "Limpeza, teste e substituição."],
          ["Paradas", "Causa, quanto tempo e como foi resolvido."],
        ],
        machine: "Compressor de parafuso, sala 1",
        notes: ["Óleo, filtro separador e filtro de ar.", "Rolamento do motor trocado por ruído.", "Vibração medida como referência. Dentro do normal."],
        faq: [
          ["Preciso de um sistema de manutenção grande?", "Não. Você pode começar com uma máquina e um QR impresso no escritório."],
          ["Quem pode registrar um trabalho?", "Quem tiver uma conta grátis. Cada registro fica com data e nome."],
        ],
      },
    },
  },
  {
    slug: "generators", n: 6, unit: "h",
    rows: [["2026-11-30", 1250, "inspection"], ["2026-08-22", 1000, "service"], ["2026-03-14", 750, "oilChange"]],
    text: {
      es: {
        h1: "Historial de mantenimiento para generadores",
        title: "Historial de mantenimiento de generadores con código QR | MaintlyQR",
        description: "Horas, aceite, filtros, refrigerante, baterías y pruebas con carga de cada generador o UPS, en un código QR pegado en el equipo. Gratis.",
        intro: "Un generador de respaldo puede estar meses parado y tiene que arrancar justo el día que falta la luz. Con un QR en el equipo, se ve cuándo se probó por última vez, con qué carga y qué quedó pendiente.",
        log: [
          ["Aceite y filtros", "Horas del cambio y filtros de aceite, combustible y aire."],
          ["Refrigerante", "Nivel, concentración y cambio, mangueras y correas."],
          ["Baterías y arranque", "Tensión, estado del cargador y fecha de las baterías."],
          ["Prueba con carga", "Porcentaje de carga, duración, presión y temperatura."],
          ["Combustible", "Estado del tanque, agua en el combustible y limpieza."],
          ["Alarmas", "Código del controlador, causa y solución."],
        ],
        machine: "Generador 150 kVA, respaldo",
        notes: ["Prueba con carga durante 2 horas. Presión y temperatura estables.", "Service general. Refrigerante controlado, correas en buen estado.", "Aceite de motor y filtros de aceite y combustible."],
        faq: [
          ["¿Sirve para equipos de alquiler?", "Sí. El equipo va de un sitio a otro con su historial, y el que lo recibe lo ve escaneando el QR."],
          ["¿Puedo programar el próximo service?", "Le ponés la fecha o las horas del próximo a cualquier service que cargaste, y lo ves en Servicios Programados."],
        ],
      },
      en: {
        h1: "Maintenance history for generators",
        title: "Generator maintenance log on a QR code | MaintlyQR",
        description: "Hours, oil, filters, coolant, batteries and load tests for every generator or UPS, on a QR code stuck to the unit. Free.",
        intro: "A standby generator can sit for months and has to start on the very day the power fails. With a QR on the unit, you can see when it was last tested, at what load and what was left pending.",
        log: [
          ["Oil and filters", "Hours at the change, and oil, fuel and air filters."],
          ["Coolant", "Level, concentration and changes, hoses and belts."],
          ["Batteries and starting", "Voltage, charger condition and battery date."],
          ["Load test", "Load percentage, duration, pressure and temperature."],
          ["Fuel", "Tank condition, water in fuel and cleaning."],
          ["Alarms", "Controller code, cause and fix."],
        ],
        machine: "150 kVA standby generator",
        notes: ["2-hour load test. Pressure and temperature stable.", "General service. Coolant checked, belts in good condition.", "Engine oil, oil and fuel filters."],
        faq: [
          ["Does it work for rental units?", "Yes. The unit moves from site to site with its history, and whoever receives it sees it by scanning the QR."],
          ["Can I schedule the next service?", "You set the date or hours for the next one on any service you logged, and it shows up in Scheduled Services."],
        ],
      },
      pt: {
        h1: "Histórico de manutenção para geradores",
        title: "Histórico de manutenção de geradores com QR code | MaintlyQR",
        description: "Horas, óleo, filtros, líquido de arrefecimento, baterias e testes com carga de cada gerador ou nobreak, em um QR code no equipamento. Grátis.",
        intro: "Um gerador de emergência pode ficar meses parado e precisa ligar justo no dia em que falta energia. Com um QR no equipamento, dá para ver quando foi testado pela última vez, com que carga e o que ficou pendente.",
        log: [
          ["Óleo e filtros", "Horas da troca e filtros de óleo, combustível e ar."],
          ["Arrefecimento", "Nível, concentração e troca do líquido, mangueiras e correias."],
          ["Baterias e partida", "Tensão, estado do carregador e data das baterias."],
          ["Teste com carga", "Percentual de carga, duração, pressão e temperatura."],
          ["Combustível", "Estado do tanque, água no combustível e limpeza."],
          ["Alarmes", "Código do controlador, causa e solução."],
        ],
        machine: "Gerador 150 kVA, emergência",
        notes: ["Teste com carga por 2 horas. Pressão e temperatura estáveis.", "Manutenção geral. Líquido verificado, correias em bom estado.", "Óleo do motor e filtros de óleo e combustível."],
        faq: [
          ["Serve para equipamentos de aluguel?", "Sim. O equipamento vai de um local a outro com seu histórico, e quem recebe vê tudo escaneando o QR."],
          ["Posso programar a próxima manutenção?", "Você define a data ou as horas do próximo em qualquer serviço registrado, e ele aparece nos Serviços Programados."],
        ],
      },
    },
  },
  {
    slug: "agriculture", n: 7, unit: "h",
    rows: [["2026-10-05", 3420, "service"], ["2026-05-19", 3100, "repair"], ["2026-01-12", 2850, "filterChange"]],
    text: {
      es: {
        h1: "Historial de mantenimiento para maquinaria agrícola",
        title: "Historial de mantenimiento de tractores y maquinaria agrícola con QR | MaintlyQR",
        description: "Services, engrase, filtros y reparaciones de tractores, cosechadoras y equipos de riego en un código QR pegado en la máquina. Gratis.",
        intro: "En plena cosecha no hay tiempo para buscar qué filtro lleva. Con un QR en el tractor, el que está en el lote ve el último service y qué se le puso.",
        log: [
          ["Services por horas", "Aceite, filtros y horas del motor."],
          ["Engrase", "Puntos, frecuencia y último engrase."],
          ["Transmisión y toma de fuerza", "Aceite, embrague y cardán."],
          ["Sistema hidráulico", "Mangueras, levante y pérdidas."],
          ["Puesta a punto de campaña", "Qué se revisó antes de sembrar o cosechar."],
          ["Riego", "Bombas, filtros, válvulas y boquillas."],
        ],
        machine: "Tractor 120 HP",
        notes: ["Puesta a punto antes de la siembra. Aceite y filtros.", "Pérdida en manguera del levante, reemplazada.", "Filtro de aire y de combustible."],
        faq: [
          ["¿Y si no hay señal en el campo?", "Con tu cuenta podés cargar el service igual. Queda en el celular y se sube solo cuando vuelve la señal."],
          ["¿Lo pueden usar varios?", "Sí. Compartís la máquina con otra persona que tenga cuenta y las dos ven el mismo historial."],
        ],
      },
      en: {
        h1: "Maintenance history for farm machinery",
        title: "Tractor and farm machinery maintenance log by QR code | MaintlyQR",
        description: "Services, greasing, filters and repairs for tractors, harvesters and irrigation, on a QR code stuck to the machine. Free.",
        intro: "In the middle of harvest there's no time to hunt for the right filter number. With a QR on the tractor, whoever is in the field sees the last service and what went in.",
        log: [
          ["Hour-based services", "Oil, filters and engine hours."],
          ["Greasing", "Points, frequency and last time it was done."],
          ["Transmission and PTO", "Oil, clutch and driveline."],
          ["Hydraulics", "Hoses, lift and leaks."],
          ["Pre-season checks", "What was checked before planting or harvest."],
          ["Irrigation", "Pumps, filters, valves and nozzles."],
        ],
        machine: "120 HP tractor",
        notes: ["Pre-planting service. Oil and filters.", "Leaking lift hose replaced.", "Air and fuel filters."],
        faq: [
          ["What if there's no signal in the field?", "With your account you can log the service anyway. It stays on the phone and uploads by itself when the signal returns."],
          ["Can several people use it?", "Yes. Share the machine with someone else who has an account and you both see the same history."],
        ],
      },
      pt: {
        h1: "Histórico de manutenção para máquinas agrícolas",
        title: "Histórico de manutenção de tratores e máquinas agrícolas com QR | MaintlyQR",
        description: "Revisões, lubrificação, filtros e reparos de tratores, colheitadeiras e irrigação em um QR code colado na máquina. Grátis.",
        intro: "No meio da colheita não há tempo para procurar qual filtro usa. Com um QR no trator, quem está no campo vê a última revisão e o que foi colocado.",
        log: [
          ["Revisões por horas", "Óleo, filtros e horas do motor."],
          ["Lubrificação", "Pontos, frequência e última vez."],
          ["Transmissão e tomada de força", "Óleo, embreagem e cardã."],
          ["Sistema hidráulico", "Mangueiras, levante e vazamentos."],
          ["Preparação da safra", "O que foi verificado antes do plantio ou da colheita."],
          ["Irrigação", "Bombas, filtros, válvulas e bicos."],
        ],
        machine: "Trator 120 cv",
        notes: ["Revisão antes do plantio. Óleo e filtros.", "Vazamento na mangueira do levante, trocada.", "Filtros de ar e de combustível."],
        faq: [
          ["E se não houver sinal no campo?", "Com sua conta você registra mesmo assim. Fica no celular e sobe sozinho quando o sinal volta."],
          ["Várias pessoas podem usar?", "Sim. Você compartilha a máquina com outra pessoa que tenha conta e as duas veem o mesmo histórico."],
        ],
      },
    },
  },
  {
    slug: "marine", n: 8, unit: "h",
    rows: [["2026-11-03", 480, "service"], ["2026-07-26", 455, "repair"], ["2025-12-10", 400, "inspection"]],
    text: {
      es: {
        h1: "Historial de mantenimiento para lanchas y motores marinos",
        title: "Historial de mantenimiento de lanchas y motores marinos con QR | MaintlyQR",
        description: "Horas de motor, impulsor, ánodos, casco y sistemas a bordo de tu lancha, velero o barco de trabajo en un código QR. Gratis.",
        intro: "El agua salada no perdona un ánodo olvidado. Con un QR a bordo, el que hace la invernada o el que compra el barco ve qué se cambió y cuándo.",
        log: [
          ["Service del motor", "Horas, aceite, filtros y bujías."],
          ["Impulsor y refrigeración", "Cambio del impulsor y limpieza del circuito."],
          ["Ánodos", "Desgaste y fecha de cambio."],
          ["Casco y hélice", "Pintura, limpieza, golpes y hélice."],
          ["Pata y transmisión", "Aceite, fuelles y retenes."],
          ["Sistemas a bordo", "Achique, baterías y electricidad."],
        ],
        machine: "Lancha 5,5 m, motor 115 HP",
        notes: ["Service de temporada. Aceite de motor y de pata.", "Impulsor de la bomba de agua reemplazado.", "Ánodos al 50 %. Casco sin golpes."],
        faq: [
          ["¿Dónde pego el QR?", "En un lugar seco y a la vista, como la consola. Conviene vinilo laminado."],
          ["¿Reemplaza el control del equipo de seguridad?", "No. Podés anotar cuándo se revisó, pero las inspecciones que exija tu autoridad marítima se hacen por su vía."],
        ],
      },
      en: {
        h1: "Maintenance history for boats and marine engines",
        title: "Boat and marine engine maintenance log by QR code | MaintlyQR",
        description: "Engine hours, impeller, anodes, hull and onboard systems for your boat, yacht or workboat on a QR code. Free.",
        intro: "Salt water doesn't forgive a forgotten anode. With a QR on board, whoever does the winter lay-up or buys the boat sees what was changed and when.",
        log: [
          ["Engine service", "Hours, oil, filters and spark plugs."],
          ["Impeller and cooling", "Impeller replaced and circuit flushed."],
          ["Anodes", "Wear and date replaced."],
          ["Hull and propeller", "Paint, cleaning, damage and propeller."],
          ["Drive and gearbox", "Oil, bellows and seals."],
          ["Onboard systems", "Bilge, batteries and electrics."],
        ],
        machine: "5.5 m boat, 115 HP outboard",
        notes: ["Season service. Engine and gearcase oil.", "Water pump impeller replaced.", "Anodes at 50%. No hull damage."],
        faq: [
          ["Where do I put the QR?", "Somewhere dry and visible, such as the console. Laminated vinyl works best."],
          ["Does it replace safety equipment checks?", "No. You can note when they were done, but any inspections your maritime authority requires still go through the official channel."],
        ],
      },
      pt: {
        h1: "Histórico de manutenção para barcos e motores marítimos",
        title: "Histórico de manutenção de lanchas e motores marítimos com QR | MaintlyQR",
        description: "Horas de motor, rotor, ânodos, casco e sistemas de bordo da sua lancha, veleiro ou barco de trabalho em um QR code. Grátis.",
        intro: "A água salgada não perdoa um ânodo esquecido. Com um QR a bordo, quem faz a revisão da temporada ou compra o barco vê o que foi trocado e quando.",
        log: [
          ["Revisão do motor", "Horas, óleo, filtros e velas."],
          ["Rotor e arrefecimento", "Troca do rotor e limpeza do circuito."],
          ["Ânodos", "Desgaste e data da troca."],
          ["Casco e hélice", "Pintura, limpeza, avarias e hélice."],
          ["Rabeta e transmissão", "Óleo, foles e retentores."],
          ["Sistemas de bordo", "Bomba de porão, baterias e elétrica."],
        ],
        machine: "Lancha 5,5 m, motor 115 HP",
        notes: ["Revisão de temporada. Óleo do motor e da rabeta.", "Rotor da bomba d'água trocado.", "Ânodos em 50%. Casco sem avarias."],
        faq: [
          ["Onde colo o QR?", "Em um lugar seco e visível, como o console. O melhor é vinil laminado."],
          ["Substitui a verificação dos itens de segurança?", "Não. Você pode anotar quando foi feita, mas as inspeções exigidas pela autoridade marítima seguem a via oficial."],
        ],
      },
    },
  },
  {
    slug: "aviation", n: 9, unit: "h",
    rows: [["2026-11-18", 640, "inspection"], ["2026-08-07", 612, "repair"], ["2026-04-29", 570, "service"]],
    text: {
      es: {
        h1: "Historial de mantenimiento para drones y equipos de aviación",
        title: "Historial de mantenimiento de drones y equipos de tierra con QR | MaintlyQR",
        description: "Horas, baterías, hélices y reparaciones de drones, y mantenimiento de equipos de apoyo en tierra, en un código QR. Gratis.",
        intro: "Entre drones, baterías y equipos de tierra es fácil perder la cuenta de qué se cambió y cuándo. Con un QR en cada uno, lo ve cualquiera del equipo antes de usarlo.",
        log: [
          ["Horas de uso", "Lectura en cada revisión."],
          ["Hélices y motores", "Cambio, golpes y vibración."],
          ["Baterías", "Ciclos, estado y fecha de alta."],
          ["Actualizaciones y calibración", "Versión instalada y calibración de sensores."],
          ["Equipos de tierra", "Remolques, grupos de arranque, escaleras y generadores."],
          ["Incidentes", "Qué pasó, qué se revisó y qué se cambió."],
        ],
        machine: "Tractor de remolque, hangar 2",
        notes: ["Revisión general. Frenos y enganche en orden.", "Manguera hidráulica reemplazada.", "Aceite, filtros y engrase."],
        faq: [
          ["¿Lo puedo usar en un avión tripulado?", "Como consulta rápida, sí. Pero nunca en lugar de los libros oficiales de la aeronave."],
          ["¿Sirve para una flota de drones?", "Sí. Cada dron tiene su QR y ves todos en tu panel."],
        ],
        notice: "MaintlyQR no reemplaza los libros de a bordo, los registros de aeronavegabilidad ni las certificaciones que exija la autoridad aeronáutica de tu país.",
      },
      en: {
        h1: "Maintenance history for drones and aviation equipment",
        title: "Drone and ground support equipment maintenance log by QR | MaintlyQR",
        description: "Hours, batteries, propellers and repairs for drones, plus maintenance of ground support equipment, on a QR code. Free.",
        intro: "Between drones, batteries and ground equipment, it's easy to lose track of what was changed and when. With a QR on each one, anyone on the team can check before using it.",
        log: [
          ["Hours of use", "Reading at each check."],
          ["Propellers and motors", "Replacement, damage and vibration."],
          ["Batteries", "Cycles, condition and date put into service."],
          ["Updates and calibration", "Installed version and sensor calibration."],
          ["Ground equipment", "Tugs, ground power units, stairs and generators."],
          ["Incidents", "What happened, what was checked and what was replaced."],
        ],
        machine: "Tow tractor, hangar 2",
        notes: ["General check. Brakes and hitch in order.", "Hydraulic hose replaced.", "Oil, filters and greasing."],
        faq: [
          ["Can I use it on a crewed aircraft?", "As a quick reference, yes. But never in place of the aircraft's official logbooks."],
          ["Does it work for a drone fleet?", "Yes. Each drone has its own QR and you see them all in your dashboard."],
        ],
        notice: "MaintlyQR does not replace aircraft logbooks, airworthiness records or any certification required by your country's aviation authority.",
      },
      pt: {
        h1: "Histórico de manutenção para drones e equipamentos de aviação",
        title: "Histórico de manutenção de drones e equipamentos de solo com QR | MaintlyQR",
        description: "Horas, baterias, hélices e reparos de drones, e manutenção de equipamentos de apoio em solo, em um QR code. Grátis.",
        intro: "Entre drones, baterias e equipamentos de solo é fácil perder a conta do que foi trocado e quando. Com um QR em cada um, qualquer pessoa da equipe confere antes de usar.",
        log: [
          ["Horas de uso", "Leitura em cada verificação."],
          ["Hélices e motores", "Troca, danos e vibração."],
          ["Baterias", "Ciclos, estado e data de entrada em uso."],
          ["Atualizações e calibração", "Versão instalada e calibração dos sensores."],
          ["Equipamentos de solo", "Rebocadores, fontes de partida, escadas e geradores."],
          ["Incidentes", "O que aconteceu, o que foi verificado e o que foi trocado."],
        ],
        machine: "Trator de reboque, hangar 2",
        notes: ["Verificação geral. Freios e engate em ordem.", "Mangueira hidráulica trocada.", "Óleo, filtros e lubrificação."],
        faq: [
          ["Posso usar em uma aeronave tripulada?", "Como consulta rápida, sim. Mas nunca no lugar dos livros oficiais da aeronave."],
          ["Serve para uma frota de drones?", "Sim. Cada drone tem seu QR e você vê todos no seu painel."],
        ],
        notice: "O MaintlyQR não substitui os livros de bordo, os registros de aeronavegabilidade nem as certificações exigidas pela autoridade aeronáutica do seu país.",
      },
    },
  },
  {
    slug: "facilities", n: 10, unit: "none",
    rows: [["2026-12-04", null, "inspection"], ["2026-09-11", null, "repair"], ["2026-06-02", null, "service"]],
    text: {
      es: {
        h1: "Historial de mantenimiento para edificios e instalaciones",
        title: "Registro de mantenimiento de edificios e instalaciones con QR | MaintlyQR",
        description: "Un código QR en cada bomba, caldera, portón o luminaria del edificio, con sus revisiones y reparaciones. Para administradores y encargados. Gratis.",
        intro: "Cambia la administración, cambia el proveedor y nadie sabe cuándo se revisó la bomba. Con un QR en cada equipo, el edificio guarda su propia memoria.",
        log: [
          ["Bombas y tanques", "Limpieza, sellos y cambios de bomba."],
          ["Climatización y calderas", "Services, filtros y controles."],
          ["Iluminación", "Cambios, tableros y luces de emergencia."],
          ["Portones y accesos", "Motores, sensores y ajustes."],
          ["Ascensores", "Fecha de cada visita del proveedor y qué hizo."],
          ["Techos y desagües", "Limpieza, filtraciones y arreglos."],
        ],
        machine: "Bomba de agua, subsuelo",
        notes: ["Control de presión y arranque. Sin pérdidas.", "Sello mecánico reemplazado por goteo.", "Limpieza y prueba de la bomba de reserva."],
        faq: [
          ["¿Los vecinos lo pueden ver?", "Quien escanee el QR ve el historial de ese equipo. Si preferís que no, pegalo en una zona de acceso restringido."],
          ["¿Reemplaza las inspecciones obligatorias?", "No. Podés anotar cuándo se hicieron, pero las inspecciones de ascensores, calderas o incendio las sigue haciendo quien corresponda."],
        ],
      },
      en: {
        h1: "Maintenance history for buildings and facilities",
        title: "Building and facility maintenance log by QR code | MaintlyQR",
        description: "A QR code on every pump, boiler, gate or light in the building, with its checks and repairs. For property and facility managers. Free.",
        intro: "The manager changes, the contractor changes, and nobody knows when the pump was last checked. With a QR on each piece of equipment, the building keeps its own memory.",
        log: [
          ["Pumps and tanks", "Cleaning, seals and pump replacements."],
          ["Heating and cooling", "Services, filters and controls."],
          ["Lighting", "Replacements, panels and emergency lights."],
          ["Gates and access", "Motors, sensors and adjustments."],
          ["Lifts", "Date of each contractor visit and what they did."],
          ["Roofs and drains", "Cleaning, leaks and repairs."],
        ],
        machine: "Water pump, basement",
        notes: ["Pressure and start-up check. No leaks.", "Mechanical seal replaced due to dripping.", "Cleaned, standby pump tested."],
        faq: [
          ["Can residents see it?", "Anyone who scans the QR sees that equipment's history. If you'd rather they didn't, place it in a restricted area."],
          ["Does it replace mandatory inspections?", "No. You can note when they were done, but lift, boiler or fire inspections are still carried out by whoever is authorised."],
        ],
      },
      pt: {
        h1: "Histórico de manutenção para prédios e instalações",
        title: "Registro de manutenção predial com QR code | MaintlyQR",
        description: "Um QR code em cada bomba, caldeira, portão ou luminária do prédio, com verificações e reparos. Para síndicos e gestores. Grátis.",
        intro: "Muda a administração, muda o prestador e ninguém sabe quando a bomba foi revisada. Com um QR em cada equipamento, o prédio guarda a própria memória.",
        log: [
          ["Bombas e reservatórios", "Limpeza, vedações e trocas de bomba."],
          ["Climatização e caldeiras", "Manutenções, filtros e controles."],
          ["Iluminação", "Trocas, quadros e luzes de emergência."],
          ["Portões e acessos", "Motores, sensores e ajustes."],
          ["Elevadores", "Data de cada visita da empresa e o que foi feito."],
          ["Telhados e drenagem", "Limpeza, infiltrações e consertos."],
        ],
        machine: "Bomba d'água, subsolo",
        notes: ["Verificação de pressão e partida. Sem vazamentos.", "Selo mecânico trocado por gotejamento.", "Limpeza e teste da bomba reserva."],
        faq: [
          ["Os moradores podem ver?", "Quem escanear o QR vê o histórico daquele equipamento. Se preferir que não, cole em uma área de acesso restrito."],
          ["Substitui as inspeções obrigatórias?", "Não. Você pode anotar quando foram feitas, mas as inspeções de elevadores, caldeiras ou incêndio continuam com quem é habilitado."],
        ],
      },
    },
  },
];

export const INDUSTRY_SLUGS = INDUSTRIES.map((i) => i.slug);

export const INDUSTRY_UI: Record<AppLocale, Record<"back" | "logTitle" | "example" | "exampleNote" | "howTitle" | "how1" | "how2" | "how3" | "faqTitle" | "ctaTitle" | "ctaButton" | "demoButton" | "othersTitle", string>> = {
  es: {
    back: "Todas las industrias", logTitle: "Qué conviene registrar", example: "Así se vería al escanear el QR", exampleNote: "Ejemplo",
    howTitle: "Cómo empezar", how1: "Creá tu cuenta gratis y cargá el equipo.", how2: "Imprimí su código QR y pegalo.", how3: "Desde ahí, quien lo escanee ve el historial, y vos sumás cada service.",
    faqTitle: "Preguntas frecuentes", ctaTitle: "Que el historial quede con la máquina, no en un cuaderno.", ctaButton: "Empezá gratis", demoButton: "Ver un ejemplo en vivo", othersTitle: "Otras industrias",
  },
  en: {
    back: "All industries", logTitle: "What to record", example: "What people see when they scan the QR", exampleNote: "Example",
    howTitle: "How to start", how1: "Create your free account and add the equipment.", how2: "Print its QR code and stick it on.", how3: "From then on, anyone who scans it sees the history, and you add each service.",
    faqTitle: "Common questions", ctaTitle: "Keep the history on the machine, not in a notebook.", ctaButton: "Get started free", demoButton: "See a live example", othersTitle: "Other industries",
  },
  pt: {
    back: "Todas as indústrias", logTitle: "O que vale a pena registrar", example: "O que aparece ao escanear o QR", exampleNote: "Exemplo",
    howTitle: "Como começar", how1: "Crie sua conta grátis e cadastre o equipamento.", how2: "Imprima o QR code e cole nele.", how3: "A partir daí, quem escanear vê o histórico, e você registra cada serviço.",
    faqTitle: "Perguntas frequentes", ctaTitle: "Que o histórico fique com a máquina, não em um caderno.", ctaButton: "Comece grátis", demoButton: "Ver um exemplo ao vivo", othersTitle: "Outras indústrias",
  },
};
