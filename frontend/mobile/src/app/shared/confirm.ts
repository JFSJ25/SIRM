import { AlertController } from '@ionic/angular';

export interface Question {
  title: string;
  text: string;
  action: string; // texto del botón que acepta
}

// Pregunta antes de algo que no se puede deshacer (cancelar una reserva, eliminar la cuenta).
// Usa el diálogo de Ionic, no confirm() del navegador, que en el WebView se ve fuera de lugar.
export const confirmAction = async (
  alerts: AlertController,
  question: Question,
): Promise<boolean> => {
  let accepted = false;
  const alert = await alerts.create({
    header: question.title,
    message: question.text,
    buttons: [
      { text: 'Volver', role: 'cancel' },
      { text: question.action, role: 'destructive', handler: () => void (accepted = true) },
    ],
  });
  await alert.present();
  await alert.onDidDismiss();
  return accepted;
};
