import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TableMark } from '../../shared/table-mark/table-mark';

// Quiénes somos: historia, lo que nos importa y los datos para venir.
@Component({
  selector: 'app-about-page',
  imports: [RouterLink, TableMark],
  templateUrl: './about-page.html',
  styleUrl: './about-page.css',
})
export class AboutPage {}
