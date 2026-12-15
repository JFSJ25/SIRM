import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface Question {
  question: string;
  answer: string;
}

// Las diez preguntas que más nos hacen. Se abren con <details>, que ya trae el navegador:
// el acordeón de Bootstrap necesitaría su JavaScript y aquí solo usamos su CSS.
@Component({
  selector: 'app-faq-page',
  imports: [RouterLink],
  templateUrl: './faq-page.html',
  styleUrl: './faq-page.css',
})
export class FaqPage {
  protected readonly questions: Question[] = [
    {
      question: '¿Cómo reservo una mesa?',
      answer:
        'Desde esta web, en la sección Reservar. Creas tu cuenta, eliges el día, la hora, cuántas personas son y la zona que prefieres. Recibes una confirmación con el código de tu reserva.',
    },
    {
      question: '¿Con cuánta anticipación debo reservar?',
      answer:
        'Con al menos 2 horas. Te recomendamos hacerlo con más tiempo los fines de semana y en fechas especiales, para asegurar tu mesa.',
    },
    {
      question: '¿Puedo modificar o cancelar mi reserva?',
      answer:
        'Sí. Desde tu cuenta puedes cambiar la fecha, la hora o el número de personas, o cancelarla. Los cambios se hacen hasta 2 horas antes, y la nueva hora también tiene que cumplir esas 2 horas de anticipación.',
    },
    {
      question: '¿Cuántas personas pueden reservar por mesa?',
      answer:
        'Hasta 10 personas por mesa, y nunca unimos mesas. Si tu grupo es más grande, haz varias reservas o escríbenos por WhatsApp al 099 776 4217 para coordinarlo.',
    },
    {
      question: '¿Qué pasa si llego tarde?',
      answer:
        'Tienes una tolerancia de 15 minutos. Pasado ese tiempo la reserva puede marcarse como inasistencia y la mesa se libera para otros clientes.',
    },
    {
      question: '¿Tienen estacionamiento?',
      answer:
        'Hay espacios de estacionamiento cerca del local. En horarios de alta demanda conviene llegar con algo de tiempo.',
    },
    {
      question: '¿Aceptan mascotas?',
      answer:
        'Sí, en la zona de Terraza, siempre con correa y bajo el cuidado de su dueño. Elige Terraza al reservar para asegurar el sitio.',
    },
    {
      question: '¿Puedo celebrar mi cumpleaños en Hermos?',
      answer:
        'Claro. Organizamos cumpleaños y eventos familiares. Escríbenos por WhatsApp al 099 776 4217 para acordar los detalles y apartar el espacio.',
    },
    {
      question: '¿Cuál es el horario de atención?',
      answer:
        'De martes a domingo, de 12:00 a 22:00. Los lunes descansamos. En temporada alta, como diciembre y feriados, el horario puede extenderse y lo avisamos en nuestras redes.',
    },
    {
      question: '¿Dónde están ubicados?',
      answer:
        'En la Av. Joffre Lima y Olga Morla, Santa Rosa, El Oro. En la página de Contacto está el mapa para llegar.',
    },
  ];
}
