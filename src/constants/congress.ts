import type { ImageSourcePropType } from 'react-native';

export type CongressSponsor = {
  id: string;
  name: string;
  image?: ImageSourcePropType;
};

export const congressSponsors: CongressSponsor[] = [
  { id: 'pro-plan', name: 'Purina Pro Plan', image: require('@/assets/images/purina.png') },
  { id: 'rapivet', name: 'RapiVet Pharma', image: require('@/assets/images/RapiVet.png') },
  { id: 'konig', name: 'Laboratorios König', image: require('@/assets/images/König.jpg') },
  { id: 'innovett', name: 'Innovett Animal Care', image: require('@/assets/images/innovett.jpeg') },
  { id: 'golden-vets', name: 'Golden Vets', image: require('@/assets/images/goldenvets.jpg') },
  { id: 'agriquimvet', name: 'Agriquimvet', image: require('@/assets/images/Agriquimvet.jpg') },
  { id: 'hdc', name: 'HDC', image: require('@/assets/images/HDC.jpg') },
  { id: 'jc', name: 'JC', image: require('@/assets/images/JC.jpg') },
  { id: 'glovetz', name: 'Glovetz' },
];

export type AgendaEntry = {
  start: string;
  end: string;
  title: string;
  speaker?: string;
  tag?: 'Apertura' | 'Pausa';
};

export type AgendaRoom = {
  name: string;
  entries: AgendaEntry[];
};

export type AgendaDay = {
  id: string;
  label: string;
  rooms: AgendaRoom[];
};

export type CongressSpeaker = {
  id: string;
  name: string;
  role: string;
  country: string;
  bio: string;
  topics: string[];
  image: ImageSourcePropType;
  objectPosition?: string;
};

export const congressSpeakers: CongressSpeaker[] = [
  {
    id: 'alejandro-paludi',
    name: 'Dr Alejandro Paludi',
    role: 'Médico Veterinario',
    country: 'Argentina',
    image: require('@/assets/images/paludi.png'),
    bio: 'Médico Veterinario egresado de la Universidad Nacional de Buenos Aires. Con más de 20 años de experiencia exclusiva en clínica felina, es referente latinoamericano en medicina interna felina, ha dictado conferencias en más de 15 países y es autor de múltiples publicaciones científicas sobre enfermedad renal crónica y endocrinopatías felinas.',
    topics: ['Enfermedad renal crónica', 'Hipertiroidismo felino', 'Diabetes felina'],
  },
  {
    id: 'michaell-villa',
    name: 'Dr Michaell Villa',
    role: 'Médico Veterinario Zootecnista',
    country: 'México',
    image: require('@/assets/images/michael-villa.png'),
    bio: 'Médico Veterinario Zootecnista egresado de la Universidad de Guadalajara (México), reconocido en Latinoamérica por su trayectoria en medicina y cirugía de pequeñas especies (perros y gatos), así como por su labor como conferencista internacional y docente en educación continua para médicos veterinarios.',
    topics: ['Medicina interna', 'Etología', 'Oncología'],
  },
  {
    id: 'rodrigo-lugo',
    name: 'Dr Rodrigo Lugo',
    role: 'Médico Veterinario Zootecnista',
    country: 'Colombia',
    image: require('@/assets/images/lugo.png'),
    bio: 'Médico veterinario y zootecnista de la Universidad del Tolima, especialista en laboratorio clínico veterinario de la UDCA, magíster en clínica médica y quirúrgica de pequeños animales de la Universidad del Tolima y doctorando en ciencias aplicadas de la Universidad Santiago de Cali. Docente e investigador en inmunología, laboratorio clínico y dermatología animal.',
    topics: ['Inmunología', 'Laboratorio clínico', 'Dermatología animal'],
  },
  {
    id: 'alejandra-mejia',
    name: 'Dra Alejandra Mejía',
    role: 'Médica Veterinaria',
    country: 'Colombia',
    image: require('@/assets/images/mejia.png'),
    objectPosition: 'center 0%',
    bio: 'Médica Veterinaria con Maestría en Gestión de Ciencia, Tecnología e Innovación y especialización en Gerencia de Marketing. Con más de 16 años de experiencia en el desarrollo estratégico del sector veterinario, ha acompañado la transformación de clínicas, hospitales y empresas del ecosistema, articulando academia, industria y sector público para construir modelos de negocio sostenibles y de alto impacto.',
    topics: ['Gestión y desarrollo de negocios veterinarios'],
  },
  {
    id: 'juan-carlos-montoya',
    name: 'Dr Juan Carlos Montoya Gómez',
    role: 'Médico Veterinario',
    country: 'Venezuela',
    image: require('@/assets/images/Juan Carlos Montoya.png'),
    bio: 'Médico veterinario egresado de la Universidad Centro Occidental “Lisandro Alvarado” (UCLA), en Cabudare, estado Lara, Venezuela. Cursó estudios en el Decanato de Ciencias Veterinarias entre 2000 y 2007 y obtuvo su título en noviembre de 2007. En 2014 completó la especialización en Medicina Veterinaria Preventiva y posteriormente realizó un diplomado en Imagenología Veterinaria.',
    topics: ['Diagnóstico por imagen mediante ultrasonido', 'Ecografía clínica de pequeñas especies'],
  },
  {
    id: 'ernesto-bruzzone',
    name: 'Dr Ernesto Rodolfo Bruzzone',
    role: 'Médico Veterinario',
    country: 'Argentina',
    image: require('@/assets/images/bruzzone.png'),
    bio: 'Médico Veterinario egresado de la Universidad Nacional de La Plata (UNLP) en 1984, con más de cuatro décadas de trayectoria profesional. Su formación y experiencia se han desarrollado principalmente en gastroenterología veterinaria, endoscopia, ecografía, diagnóstico radiológico y cirugía laparoscópica.',
    topics: ['Gastroenterología en caninos y felinos', 'Endoscopia digestiva: indicaciones, diagnóstico y técnicas'],
  },
];

const pausa = (start: string, end: string, title: string): AgendaEntry => ({ start, end, title, tag: 'Pausa' });

export const congressAgenda: AgendaDay[] = [
  {
    id: 'dia-1',
    label: '25 Feb · Día 1',
    rooms: [
      {
        name: 'Sala 1',
        entries: [
          { start: '07:00', end: '09:00', title: 'Registro', tag: 'Apertura' },
          { start: '09:00', end: '09:45', title: 'Análisis de orina rápido como maniobra semiológica', speaker: 'Dr. Paludi' },
          { start: '10:00', end: '10:45', title: 'PCR LAMP en la clínica felina', speaker: 'Dr. Lugo' },
          pausa('11:00', '11:30', 'Receso'),
          { start: '11:30', end: '12:15', title: 'Manejo de las emergencias en los gatos pediátricos', speaker: 'Dr. Michael Villa' },
          pausa('12:15', '14:00', 'Almuerzo'),
          { start: '14:00', end: '14:45', title: 'Gastritis Crónica Felina', speaker: 'Dr. Bruzzone' },
          { start: '15:00', end: '15:45', title: 'Características farmacológicas de los gatos', speaker: 'Dr. Michael Villa' },
          pausa('16:00', '16:30', 'Receso'),
          { start: '16:30', end: '17:15', title: 'Diarrea crónica en gatos', speaker: 'Dr. Michael Villa' },
          { start: '17:30', end: '18:15', title: 'Interpretación de la disnea por efusión pleural', speaker: 'Dr. Paludi' },
        ],
      },
      {
        name: 'Sala 2',
        entries: [
          { start: '07:00', end: '09:00', title: 'Registro', tag: 'Apertura' },
          { start: '09:00', end: '09:45', title: 'Abordaje diagnóstico del paciente hepático', speaker: 'Dr. Lugo' },
          { start: '10:00', end: '10:45', title: 'El Arte de Cobrar por la Especialidad Felina', speaker: 'Dra. Alejandra Mejia' },
          pausa('11:00', '11:30', 'Receso'),
          { start: '11:30', end: '12:15', title: 'Manejo racional del flutd', speaker: 'Dr. Paludi' },
          pausa('12:15', '14:00', 'Almuerzo'),
          { start: '14:00', end: '14:45', title: 'Triaditis como se diagnóstica y trata', speaker: 'Dr. Paludi' },
          { start: '15:00', end: '15:45', title: 'Marketing de Atracción Felina', speaker: 'Dra. Alejandra Mejia' },
          pausa('16:00', '16:30', 'Receso'),
          { start: '16:30', end: '17:15', title: 'Esofagitis y manejo de cuerpos extraños', speaker: 'Dr. Bruzzone' },
          { start: '17:30', end: '18:15', title: 'Citología diagnóstica: Líquidos corporales', speaker: 'Dr. Lugo' },
        ],
      },
    ],
  },
  {
    id: 'dia-2',
    label: '26 Feb · Día 2',
    rooms: [
      {
        name: 'Sala 1',
        entries: [
          { start: '09:00', end: '09:45', title: 'Dolor en gatos, estrategias de la medicina interna', speaker: 'Dr. Michael Villa' },
          { start: '10:00', end: '10:45', title: 'Peritonitis infecciosa lo importante es el diagnóstico', speaker: 'Dr. Paludi' },
          pausa('11:00', '11:30', 'Receso'),
          { start: '11:30', end: '12:15', title: 'Estrés conocerlo es entender el camino a la clínica', speaker: 'Dr. Paludi' },
          pausa('12:15', '14:00', 'Almuerzo'),
          { start: '14:00', end: '14:45', title: 'Rinitis y sinusitis', speaker: 'Dr. Bruzzone' },
          { start: '15:00', end: '15:45', title: 'Lavado traqueobronquial en gatos', speaker: 'Dr. Lugo' },
          pausa('16:00', '16:30', 'Receso'),
          { start: '16:30', end: '17:15', title: 'Corticoides ángeles o demonios', speaker: 'Dr. Paludi' },
          { start: '17:30', end: '18:15', title: 'Lesión renal aguda en gatos', speaker: 'Dr. Michael Villa' },
        ],
      },
      {
        name: 'Sala 2',
        entries: [
          { start: '09:00', end: '09:45', title: 'Abordaje diagnóstico del VIF', speaker: 'Dr. Lugo' },
          { start: '10:00', end: '10:45', title: 'El Modelo CVI y la Ética como Estrategia de Negocio', speaker: 'Dra. Alejandra Mejia' },
          pausa('11:00', '11:30', 'Receso'),
          { start: '11:30', end: '12:15', title: 'Abordaje diagnóstico de la diabetes felina', speaker: 'Dr. Lugo' },
          pausa('12:15', '14:00', 'Almuerzo'),
          { start: '14:00', end: '14:45', title: 'Manejo de la anemia en gatos', speaker: 'Dr. Michael Villa' },
          { start: '15:00', end: '15:45', title: 'Disrupción en el Modelo de Negocio Felino', speaker: 'Dra. Alejandra Mejia' },
          pausa('16:00', '16:30', 'Receso'),
          { start: '16:30', end: '17:15', title: 'Laringitis obstructiva', speaker: 'Dr. Bruzzone' },
          { start: '17:30', end: '18:15', title: 'Abordaje diagnóstico del pénfigo felino', speaker: 'Dr. Lugo' },
        ],
      },
    ],
  },
];
