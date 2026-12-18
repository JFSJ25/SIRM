import { Component, input } from '@angular/core';

export interface PhotoCredit {
  // Qué muestra la foto
  name: string;
  author: string;
  license: string;
  source: string;
}

// "Sobre las fotos": autor y licencia de cada foto de la página, como piden CC BY y
// CC BY-SA. Va plegado, para no competir con el contenido. La nota se escribe adentro.
@Component({
  selector: 'app-photo-credits',
  template: `
    <details>
      <summary>Sobre las fotos</summary>
      <p><ng-content /></p>
      <ul>
        @for (credit of credits(); track credit.source) {
          <li>
            {{ credit.name }}: foto de {{ credit.author }},
            <a [href]="credit.source" target="_blank" rel="noopener">{{ credit.license }}</a>
          </li>
        }
      </ul>
    </details>
  `,
  styleUrl: './photo-credits.css',
})
export class PhotoCredits {
  readonly credits = input.required<PhotoCredit[]>();
}
