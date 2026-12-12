import { Component, ElementRef, signal, viewChild } from '@angular/core';

export interface Question {
  title: string;
  text: string;
  action: string; // texto del botón que acepta
}

// Pregunta antes de algo que no se puede deshacer. Se usa con ask() desde la página:
// <app-confirm-dialog #dialog /> y dialog.ask(pregunta, lo que se hace si acepta)
@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.css',
})
export class ConfirmDialog {
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  protected readonly question = signal<Question | null>(null);
  private accepted = () => {};

  ask(question: Question, accepted: () => void): void {
    this.question.set(question);
    this.accepted = accepted;
    this.dialog().nativeElement.showModal();
  }

  protected accept(): void {
    this.close();
    this.accepted();
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }
}
