export const BUSINESS_CONFIG = {
  name: 'Barbería Corrientes',
  tagline: 'Peluquería y Barbería Masculina · Exclusivo Hombres y Niños',
  instagram: '@barberiacorrientesok',
  instagramUrl: 'https://www.instagram.com/barberiacorrientesok/',
  facebook: 'Barbería Corrientes',
  phoneDisplay: '3794-032431',
  whatsappNumber: '5493794032431',
  openHour: 15,
  closeHour: 22,
  slotIntervalMinutes: 30,
  // 0 = Domingo (cerrado), 1 = Lunes ... 6 = Sábado
  openDays: [1, 2, 3, 4, 5, 6],
  seasonalText: 'Especial Fiestas · Últimos turnos disponibles de lunes a sábados (15 a 22 hs)'
};

export const INITIAL_BARBERS = [
  { id: 'any', name: 'Cualquiera disponible', role: 'Asignación más rápida', initials: '★' },
  { id: 'barber-1', name: 'Barbero Principal', role: 'Cortes, fade y barba (editable)', initials: 'B1' },
  { id: 'barber-2', name: 'Barbero 2', role: 'Hombres y peques (editable)', initials: 'B2' }
];

export const INITIAL_SERVICES = [
  {
    id: 'srv-corte',
    name: 'Corte Clásico / Fade',
    category: 'Hombres',
    duration: 45,
    price: 10000,
    description: 'Asesoramiento, degradé limpio y terminación a navaja.',
    img: './assets/img/srv-corte.jpg',
    active: true
  },
  {
    id: 'srv-corte-barba',
    name: 'Corte + Barba',
    category: 'Combo',
    duration: 60,
    price: 15000,
    description: 'Servicio completo con perfilado y toalla caliente.',
    img: './assets/img/srv-corte-barba.jpg',
    active: true
  },
  {
    id: 'srv-barba',
    name: 'Perfilado de Barba',
    category: 'Hombres',
    duration: 30,
    price: 7000,
    description: 'Dale fuerza y estilo a tu mejor accesorio: prolijo e hidratado.',
    img: './assets/img/srv-barba.jpg',
    active: true
  },
  {
    id: 'srv-peques',
    name: 'Corte Peques',
    category: 'Niños',
    duration: 30,
    price: 8000,
    description: 'Atención paciente y cómoda pensada para los más chicos.',
    img: './assets/img/srv-peques.jpg',
    active: true
  },
  {
    id: 'srv-padre-hijo',
    name: 'Combo Padre + Hijo',
    category: 'Combo',
    duration: 60,
    price: 16500,
    description: 'Dos cortes en un solo turno para salir listos juntos.',
    img: './assets/img/srv-padre-hijo.jpg',
    active: true
  }
];

export const HIGHLIGHTS_DATA = [
  {
    id: 'cortes',
    label: 'CORTES',
    icon: 'scissors',
    title: 'Cortes y Barba',
    summary: 'Imitá estos looks: degradés, perfilados a navaja y cortes clásicos.',
    items: [
      { title: 'Fade y Corte + Barba', text: 'Degradé limpio con transición suave y contorno de barba definido.' },
      { title: 'Tu mejor accesorio: la barba', text: 'Perfilado, rebaje parejo e hidratación final.' },
      { title: 'Galería actualizada', text: 'En la versión activa se suben sus mejores fotos reales en alta calidad.' }
    ]
  },
  {
    id: 'peques',
    label: 'Peques',
    icon: 'smile',
    title: 'Especial Peques',
    summary: 'Atención exclusiva para niños en un ambiente cómodo y tranquilo.',
    items: [
      { title: 'Cortes infantiles y escolares', text: 'Prolijos, cómodos y fáciles de peinar todos los días.' },
      { title: 'Combo Padre + Hijo', text: 'Dos cortes en un mismo turno para aprovechar la tarde.' }
    ]
  },
  {
    id: 'clientes',
    label: 'Clientes',
    icon: 'users',
    title: 'Clientes felices',
    summary: 'Reseñas reales de la comunidad de @barberiacorrientesok (+3.000 seguidores).',
    items: [
      { title: '“Muy bueno el servicio y la atención, che. ¡Gracias!”', text: 'Opinión real rescatada de sus destacadas de clientes.' },
      { title: 'Turnos sin espera', text: 'Cada cliente elige su horario libre desde el celu y recibe aviso al toque.' }
    ]
  },
  {
    id: 'premios',
    label: 'Premios',
    icon: 'trophy',
    title: 'Sorteos y Premios',
    summary: 'Espacio para destacar los sorteos, promos y regalos para clientes fieles.',
    items: [
      { title: 'Premios para la comunidad', text: 'Ideal para anunciar sorteos especiales (Fiestas, Día del Padre, aniversarios).' },
      { title: 'Actualización incluida', text: 'Avisás por WhatsApp y se publica la promo en el banner principal.' }
    ]
  },
  {
    id: 'nosotros',
    label: 'NOSOTROS',
    icon: 'star',
    title: 'Barbería Corrientes',
    summary: 'Confía en las manos de nuestros barberos · Exclusivo Hombres y Niños.',
    items: [
      { title: 'Identidad propia', text: 'Estética pizarra oscura y acento rojo inspirada directo en su marca.' },
      { title: 'App instalable', text: 'Se guarda en la pantalla de inicio del celular con el logo oficial.' }
    ]
  },
  {
    id: 'info',
    label: 'INFO',
    icon: 'info',
    title: 'Horarios y Contacto',
    summary: 'Toda la información clara antes de reservar.',
    items: [
      { title: 'Días y horario', text: 'Lunes a Sábados de 15:00 a 22:00 hs. Domingos cerrado.' },
      { title: 'Ubicación', text: 'Calle Las Heras, Corrientes Capital (altura y mapa exacto al activar).' },
      { title: 'WhatsApp oficial', text: '3794-032431 · Instagram: @barberiacorrientesok · Facebook: Barbería Corrientes.' }
    ]
  }
];

export function buildSeedAppointments(todayStr, nextOpenStr) {
  return [
    {
      id: 'demo-1',
      clientName: 'Tomás Fernández',
      clientPhone: '3794551201',
      note: 'Fade medio con navaja',
      serviceId: 'srv-corte-barba',
      serviceName: 'Corte + Barba',
      price: 15000,
      duration: 60,
      barberId: 'barber-1',
      barberName: 'Barbero Principal',
      date: todayStr,
      time: '15:30',
      status: 'atendido',
      createdAt: Date.now() - 7200000
    },
    {
      id: 'demo-2',
      clientName: 'Mateo (Peques)',
      clientPhone: '3794662380',
      note: 'Corte clásico escolar',
      serviceId: 'srv-peques',
      serviceName: 'Corte Peques',
      price: 8000,
      duration: 30,
      barberId: 'barber-2',
      barberName: 'Barbero 2',
      date: todayStr,
      time: '17:00',
      status: 'confirmado',
      createdAt: Date.now() - 5400000
    },
    {
      id: 'demo-3',
      clientName: 'Franco Ramírez',
      clientPhone: '3794774410',
      note: '',
      serviceId: 'srv-corte',
      serviceName: 'Corte Clásico / Fade',
      price: 10000,
      duration: 45,
      barberId: 'barber-1',
      barberName: 'Barbero Principal',
      date: todayStr,
      time: '18:30',
      status: 'confirmado',
      createdAt: Date.now() - 3600000
    },
    {
      id: 'demo-4',
      clientName: 'Nicolás Acosta',
      clientPhone: '3794889921',
      note: 'Padre + hijo juntos',
      serviceId: 'srv-padre-hijo',
      serviceName: 'Combo Padre + Hijo',
      price: 16500,
      duration: 60,
      barberId: 'barber-2',
      barberName: 'Barbero 2',
      date: nextOpenStr,
      time: '19:00',
      status: 'confirmado',
      createdAt: Date.now() - 1800000
    }
  ];
}