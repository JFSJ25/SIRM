import { Component, computed, input } from '@angular/core';

// Copiada de frontend/web/src/app/shared/table-mark: la app no importa código de la web.

// Mitad del lado corto de la mesa rectangular
const halfHeight = 46;

// Una silla: su posición desde el centro de la mesa y hacia dónde mira
interface Seat {
  x: number;
  y: number;
  angle: number;
}

// Copiada de frontend/web/src/app/shared/table-mark (la app no importa código de la web).
// Mesa vista desde arriba, con un puesto por persona. Redonda en la terraza y rectangular en el
// interior. Es solo un dibujo: los datos siempre se escriben también como texto.
@Component({
  selector: 'app-table-mark',
  templateUrl: './table-mark.html',
  styleUrl: './table-mark.css',
})
export class TableMark {
  readonly people = input.required<number>();
  readonly round = input(false);
  // Número de la mesa. Sin él se dibujan los platos
  readonly label = input<string | number>('');

  // Una mesa tiene de 1 a 10 puestos (RN-10)
  private readonly count = computed(() =>
    Math.min(Math.max(Math.trunc(this.people()) || 1, 1), 10),
  );
  protected readonly radius = computed(() => 46 + this.count() * 2.4);
  protected readonly halfWidth = computed(() => {
    const count = this.count();
    return count <= 4 ? halfHeight : longSide(count) * 17 + 20;
  });
  protected readonly seats = computed(() =>
    this.round()
      ? roundSeats(this.count(), this.radius())
      : straightSeats(this.count(), this.halfWidth()),
  );
}

// Sillas repartidas en círculo, desde abajo
function roundSeats(count: number, radius: number): Seat[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = (360 / count) * index;
    const radians = (angle * Math.PI) / 180;
    return { x: -Math.sin(radians) * radius, y: Math.cos(radians) * radius, angle };
  });
}

// Hasta 4 personas, una por lado. Desde 5, dos lados largos y las puntas
function straightSeats(count: number, halfWidth: number): Seat[] {
  const bottom = { x: 0, y: halfHeight, angle: 0 };
  const top = { x: 0, y: -halfHeight, angle: 180 };
  const left = { x: -halfWidth, y: 0, angle: 90 };
  const right = { x: halfWidth, y: 0, angle: 270 };
  if (count <= 4) return [bottom, top, left, right].slice(0, count);

  const long = longSide(count);
  const ends = count === 5 ? [left] : [left, right];
  const row = (length: number, side: Seat) =>
    Array.from({ length }, (_, index) => ({ ...side, x: (index - (length - 1) / 2) * 34 }));
  return [...row(long, bottom), ...row(count - ends.length - long, top), ...ends];
}

function longSide(count: number): number {
  return count === 5 ? 2 : Math.ceil((count - 2) / 2);
}
