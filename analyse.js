// Analyse indicative par règles. Aucune requête, aucun stockage.
const normaliser = t => t.normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F]/g, '').toLowerCase();

const REGLES = [
  { poids: 3, titre: 'Demande de code ou d’information sensible',
    motif: /mot de passe|code (secret|confidentiel|pin|de (confirmation|verification|validation))|\b(otp|cvv|cvc)\b|(numero|coordonnees) (de (votre )?carte|bancaires?)|\brib\b|الرقم السري|كلمة (السر|المرور)|رمز التحقق/,
    explication: 'Ces informations permettent d’accéder à vos comptes. Ne les communiquez pas en réponse à un message.' },
  { poids: 2, titre: 'Lien présent dans le message',
    motif: /https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|ma|info|xyz|top|link|ly|me)\b/,
    explication: 'L’adresse affichée peut imiter un site connu. Ne l’ouvrez pas avant d’avoir vérifié.' },
  { poids: 2, titre: 'Pression ou urgence',
    motif: /urgent|immediatement|dans les 24|dernier delai|expire|sera (bloque|suspendu|ferme)|(est|a ete) (bloque|suspendu)|عاجل|فورا|دغيا|daba daba|deghya/,
    explication: 'L’urgence pousse à agir sans contrôler.' },
  { poids: 2, titre: 'Demande de paiement',
    motif: /payez|payer|paiement|reglez|frais|virement|envoyez.{0,30}(argent|dh|mad)|recharge|ادفع|الاداء|حول|sift.{0,15}flous/,
    explication: 'Vérifiez le destinataire et le motif par un canal officiel avant tout paiement.' },
  { poids: 2, titre: 'Gain, cadeau ou aide inattendue',
    motif: /felicitations|vous avez (gagne|ete selectionne)|cadeau|gratuit|tombola|remboursement|ربحت|مبروك|جائزة|rbe?7ti/,
    explication: 'Une récompense non sollicitée sert souvent d’appât.' },
  { poids: 1, titre: 'Invitation à agir ou à répondre',
    motif: /cliquez|confirmez|mettez a jour|activez votre|repondez|اضغط|انقر|cliqui/,
    explication: 'Contrôlez qui vous le demande avant de suivre l’instruction.' }
];

function analyser(texte) {
  const t = normaliser(texte);
  const indices = REGLES.filter(r => new RegExp(normaliser(r.motif.source)).test(t));
  const score = indices.reduce((s, r) => s + r.poids, 0);
  return { indices, niveau: score >= 4 ? 2 : score >= 1 ? 1 : 0 };
}
if (typeof module !== 'undefined') module.exports = { analyser };
