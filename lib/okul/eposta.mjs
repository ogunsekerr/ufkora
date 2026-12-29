/* Şifre yenileme mektubu. İletişim formuyla aynı Resend hesabını kullanır. */
import { Hata } from './guvenlik.mjs';

export const epostaHazir = () => Boolean(process.env.RESEND_API_KEY);
export async function sifreMektubu(eposta, ad, adres) {
  let s = null;
  try {
    s = await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(10000),
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'Ufkora <hesap@bildirim.ufkora.com>', to: [eposta], subject: 'Ufkora şifreni yenile',
        text: `Merhaba ${ad},\n\nYeni şifre belirlemek için bir saat içinde bu bağlantıyı aç:\n${adres}\n\nBunu sen istemediysen bir şey yapmana gerek yok, şifren değişmez.\n\nUfkora` }),
    });
  } catch { /* aşağıda ele alınır */ }
  if (!s || !s.ok) { console.error('Şifre mektubu gönderilemedi', { durum: s && s.status }); throw new Hata('E-posta şu an gönderilemedi. Biraz sonra yeniden dene.', 502); }
}
