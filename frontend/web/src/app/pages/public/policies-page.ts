import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// Las reglas de la reserva escritas en palabras del cliente. Los números son los mismos
// que aplica la base (tabla configuracion): 2 horas, 15 minutos, 10 personas, 3 reservas.
@Component({
  selector: 'app-policies-page',
  imports: [RouterLink],
  templateUrl: './policies-page.html',
  styleUrl: './policies-page.css',
})
export class PoliciesPage {}
