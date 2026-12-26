// Analyse indicative par règles. Aucune requête, aucun stockage, aucun lien ouvert.
const normaliser = t => t.normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F]/g, '').replace(/[’]/g, "'").toLowerCase();
const motif = r => new RegExp(normaliser(r.source), 'g');

const ORGANISME = /\b(banques?|bank al.?maghrib|banque populaire|attijari(wafa)?|bmce|bank of africa|cih|al barid|cnss|cnops|amo|dgi|tgr|narsa|impots|ministere|administration|prefecture|gendarmerie|police|tresorerie|(compte|service|agence) bancaire)\b|بنك|الضمان الاجتماعي|الضرائب|وزارة/;
const MENACE = /(compte|carte|acces|ligne|service)\b.{0,40}?(bloque|suspendu|desactive|ferme|cloture|restreint)|(bloquer|suspendre|desactiver|fermer|blocage|suspension|desactivation|cloture) (de )?(votre |du |de la )?(compte|carte|acces|ligne)|(حساب|بطاق).{0,30}(توقيف|اغلاق|حظر|تعليق|موقوف)|(توقيف|اغلاق|حظر|تعليق).{0,20}(حساب|بطاق)/;
const VERBE = /(confirm|verifi|envoy|communiqu|saisi|entrez|donnez|fourni|renseign|actualis|partagez|validez|mett(ez|re) a jour|mise a jour|repondez avec|sift|اكد|تاكيد|ارسل|ادخل|تحديث)/;
// Verbes de transmission, pour les codes, mots de passe et identifiants.
const TRANSMETTRE = /(envoy|envoi|communiqu|indiqu|donn(ez|er|ant)|transm|renvoy|fourni|partag|saisi|entrez|tapez|dict(ez|er)|dites|precise|renseign|confirm(ez|er|ant)|repond(ez|re) (avec|en|par)|besoin de|demandons|il (nous )?faut|quel est|sift|3tini|ارسل|ادخل|اعط|عطيني|صيفط)/;
const SECRETS = ['motdepasse', 'pin', 'codesms'];
// Un objet précis par type de donnée ; « coordonnées » seules restent ambiguës.
const OBJETS = {
  motdepasse: /mot de passe|كلمة (السر|المرور)/,
  identifiant: /identifiants?|اسم المستخدم/,
  pin: /code (pin|secret|confidentiel)|\b(pin|cvv|cvc)\b|الرقم السري/,
  codesms: /code (que vous (avez|venez de) )?(recu|sms|de (confirmation|verification|validation))|code[^.!?\n]{0,15}par sms|\botp\b|\b(le|ce|votre) code\b(?! (postal|promo|pin|secret|confidentiel))|رمز|\bl ?code\b|كود/,
  bancaire: /(coordonnees|informations|donnees) bancaires|\brib\b|numero de (votre )?(carte(?! nationale| d'identite)|compte)|carte bancaire|(معلومات|بيانات) (بنكية|البنكية)|البطاقة البنكية/,
  perso: /(informations|donnees) personnelles|\bcin\b|carte (nationale|d'identite)|numero de (votre )?carte (nationale|d'identite)|piece d'identite|votre identite|date de naissance|(معلومات|بيانات)(ك)? (شخصية|الشخصية)|البطاقة الوطنية/,
  coordonnees: /(vos|votre|les) (coordonnees|informations|donnees|profil)(?! (bancaires?|personnelles))|معلوماتك|بياناتك/
};
const PAIEMENT = /payez|payer|paiement|reglez|reglement|frais|amende|virement|envoyez.{0,30}(argent|dh|mad)|recharge|ادفع|الاداء|اداء|sift.{0,15}flous/;
const URGENCE = /urgent|immediatement|sans (delai|tarder)|avant ce soir|aujourd'hui|dans les \d+ ?(h|heures|minutes)|sous \d+ ?(h|heures)|dernier (delai|rappel|avis)|expire|عاجل|فورا|حالا|دغيا|daba daba|deghya/;
const GAIN = /felicitations|vous avez (gagne|ete selectionne)|cadeau|gratuit|tombola|remboursement|ربحت|مبروك|جائزة|rbe?7ti/;
const ACTION = /cliquez|confirmez|activez|repondez|اضغط|انقر|cliqui/;

// Offre d’emploi : ces règles ne s’appliquent que si le message parle d’un travail.
const EMPLOI = /emploi|travail|\bjob\b|recrut|embauch|salaire|candidat|candidature|cherche (des )?personnes|liker des|(un|ce) poste|poste (de |d'|a pourvoir)|mission|(commencer|demarrer) (votre |une |l')?activite|خدمة|وظيفة|توظيف|عمل|khedma|khdma/;
const SANS_FRAIS = /\b(aucuns?|sans) (frais|paiement|caution)|ne (payez|versez) (jamais|aucun|rien)[^.!?\n]*|ne (vous )?demand\w* (jamais |aucun )[^.!?\n]*|frais[^.!?\n]{0,30}(rembourses|pris en charge)|formation gratuite|salaire[^.!?\n]{0,30}par virement/g;
const FRAIS = /frais|payez|versez|reglez|caution|deposez|investi(ssez|r|ssement)|(inscription|formation|kit|dossier)[^.!?\n]{0,20}\d+ ?(dh|mad)|\d+ ?(dh|mad)[^.!?\n]{0,25}(inscription|formation|dossier|kit|commencer)|envoyez[^.!?\n]{0,20}\d+ ?(dh|mad|dirhams?)|ادفع|رسوم|khel+es/;
const REVENUS = /([3-9]\d{2}|\d[ .]?\d{3}) ?(dh|mad|dirhams?|درهم|€) ?(par jour|\/ ?jour|chaque jour|في اليوم)|argent facile|sans effort|revenus? (tres )?(eleves?|illimites?)/;
const SANS_EXPERIENCE = /(sans|aucune) experience|بدون خبرة/;
const GARANTI = /garanti|assure|مضمون/;
const PLACES = /places? (sont )?(tres )?limitees?|plus que \d+ places?|dernieres? places?|(recrutement|embauche) immediate?|a pourvoir immediatement|أماكن محدودة/g;

// Livraison : ces règles ne s’appliquent que si le message parle d’un envoi.
const LIVRAISON = /colis|livraison|livreur|paquet|expedit|chronopost|amana|طرد|الطرد|توصيل|التوصيل/;
const SANS_FRAIS_LIVRAISON = /\b(aucuns?|sans) (frais|paiement|reglement)( supplementaires?)?|(l'expediteur|le vendeur) (doit|devra)[^.!?\n]*|ne (payez|versez) (jamais|aucun|rien)[^.!?\n]*|(livraison|expedition) (est )?(gratuite|offerte)|frais[^.!?\n]{0,30}(deja (payes|regles)|inclus|offerts|rembourses)/g;
const LIVRE_AUJOURDHUI = /(livre|livraison|livreur|arrive|passera)[^.!?\n]{0,25}aujourd'hui/g;
const DEMANDE_FRAIS = /payez|reglez|acquittez|versez|veuillez (payer|regler)|necessite[^.!?\n]{0,30}(reglement|paiement)|(doit|doivent|devez) (le |la |les )?(regler|payer|s'acquitter)|(doit|doivent) etre (paye|regle)|(paiement|reglement)[^.!?\n]{0,30}(obligatoire|necessaire)|(devez|merci de|il faut) (payer|regler)|envoyez[^.!?\n]{0,20}\d+ ?(dh|mad)|(frais|paiement)[^.!?\n]{0,30}(requis|necessaires?|exiges?|pour (debloquer|liberer|recevoir))|pour (debloquer|liberer|recevoir)[^.!?\n]{0,40}(frais|paiement|\d+ ?(dh|mad))|ادفع|خلص|khel+es/;
const MENTION_FRAIS = /frais|paiement|\d+ ?(dh|mad|درهم)|رسوم/;
const BLOQUE = /(colis|paquet|envoi|livraison)[^.!?\n]{0,40}(bloque|retenu|en attente|suspendu|immobilise)|(الطرد|طردك)[^.!?\n]{0,30}(محجوز|متوقف|عالق)/;
const RETOUR = /(retourne|renvoye|retour|renvoi)[^.!?\n]{0,30}expediteur|(colis|paquet)[^.!?\n]{0,40}(sera (retourne|renvoye|detruit))|ارجاع[^.!?\n]{0,30}(المرسل|الطرد)/;
const POUR_RECEVOIR = '(pour|afin de) (pouvoir )?(debloquer|liberer|recevoir|recuperer|retirer)';
const CONDITION = new RegExp([
  '(payez|payer|reglez|regler|reglement|paiement|frais|\\d+ ?(dh|mad))[^.!?\\n]{0,60}avant (la |sa )?(remise|livraison|reception|distribution)',
  '(payez|payer|reglez|regler|acquittez|versez|paiement|reglement|frais|\\d+ ?(dh|mad))[^.!?\\n]{0,60}' + POUR_RECEVOIR,
  POUR_RECEVOIR + '[^.!?\\n]{0,60}(payez|payer|reglez|regler|acquittez|versez|paiement|reglement|frais)',
  '(livre|livraison|remis)[^.!?\\n]{0,30}(qu\'apres|uniquement apres|seulement apres|contre) (le |votre )?(paiement|reglement)',
  '(payez|reglez|acquittez|versez)[^.!?\\n]{0,60}(sinon|faute de quoi|a defaut)',
  '(ادفع|خلص)[^.!?\\n]{0,40}(لاستلام|لتسلم|باش)'
].join('|'));

// Investissement : ces règles ne s’appliquent que dans un contexte financier.
const INVEST = /invest|placement|rendement|benefices?\b|profits?\b|\bgains?\b|capital|trading|crypto|bitcoin|forex|bourse|doublez|triplez|multipliez|transform(ez|er) [\d .]+ ?(dh|mad)|(mettez|envoyez|donnez) [\d .]+ ?(dh|mad)[^.!?\n]{0,15}(recevez|gagnez|recuperez) [\d .]+ ?(dh|mad)|استثمار|استثمر|ارباح|الارباح/;
// Les mises en garde (« aucun rendement n’est garanti ») ne sont pas des promesses.
const PRUDENCE = /(ne |n')(\w+ )?garanti\w*[^.!?\n]*|(aucun|pas de) (rendement|gain|benefice|profit)[^.!?\n]{0,30}garanti\w*|(rendements?|gains?|benefices?|capital)[^.!?\n]{0,30}(ne sont|n'est|ne peut)[^.!?\n]{0,20}garanti\w*|non garanti\w*|(n'est|ne sont|pas) (jamais )?sans risques?|aucun (investissement|placement)[^.!?\n]{0,20}sans risques?/g;
const INV_GARANTI = /(rendements?|benefices?|gains?|profits?|revenus?)[^.!?\n]{0,30}(garanti|assure)|(garantissons|garantie? d[eu']s?) ?(rendement|benefice|gain|profit)|ارباح[^.!?\n]{0,15}مضمون|ربح مضمون/;
const INV_ELEVE = /transform(ez|er) [\d .]+ ?(dh|mad)? en [\d .]+|[\d .]+ ?(dh|mad) (deviennent|devient|en) [\d .]+ ?(dh|mad) en \d+|doublez|triplez|multipliez|(doubler|tripler) (votre|vos)|([2-9]\d|\d{3,}) ?% (par|en) (\d+ )?(jours?|semaines?|mois|heures?)|\d+ ?% par (jour|semaine)/;
// « Versez X, recevez Y » : Y vaut au moins 1,5 fois X, en quelques jours ou semaines.
const MONTANT = '(\\d{1,3}(?:[\\s.]\\d{3})+|\\d+) ?(?:dh|mad|dirhams?|درهم)';
const ECHANGE = new RegExp('(?:investissez|versez|deposez|placez|mettez|envoyez|donnez) ' + MONTANT
  + '[^.!?\\n]{0,30}?(?:recevez|gagnez|recuperez|obtenez|touchez) ' + MONTANT
  + '[^.!?\\n]{0,30}?(?:en|dans|sous|apres) (?:seulement )?(?:(?:\\d+|une?|quelques) (?:heures?|jours?|semaines?)|(?:1|un) mois)');
const gainRapide = t => {
  const m = t.match(ECHANGE);
  const nombre = v => Number(v.replace(/[\s.]/g, ''));
  return !!m && nombre(m[2]) >= 1.5 * nombre(m[1]);
};
const SANS_RISQUE = /sans (aucun )?risques?|aucun risque|zero risque|risque zero|بدون (اي )?(مخاطر|مخاطرة)/;
const VERSEMENT = /mettez [\d]|investissez|versez|deposez|misez|placez [\d]|(envoyez|transferez)[^.!?\n]{0,25}(\d+ ?(dh|mad)|argent|fonds)|ارسل[^.!?\n]{0,20}درهم|استثمر/;

// Saisie dans l’application officielle : la phrase doit s’arrêter là, sans transmission.
const SAISIE_APPLI = /(saisissez|entrez|tapez) (le |votre |ce )?code[^.!?,;\n]{0,40}? (dans|sur) (l'application officielle|votre application( bancaire| mobile)?( officielle)?)(?=\s*([.!]|$))/g;
const INSTALLATION = /telecharg|installez|\bapk\b|\blien\b/;

const RACCOURCIS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'cutt.ly', 'ow.ly', 'rb.gy', 'shorturl.at', 't.ly', 'rebrand.ly', 's.id'];
const EXTENSIONS = /\.(xyz|top|click|icu|link|info|buzz|rest|cfd|sbs|monster|live|work|tk|ml|ga|cf|gq|zip)$/;
const LIENS = /(?<![@\p{L}\p{N}._-])(?:https?:\/\/[^\s<>"«»]+|www\.[^\s<>"«»]+|(?:[\p{L}\p{N}-]+\.)+(?:com|net|org|ma|info|xyz|top|click|icu|link|ly|me|co|gl|gd|gy|at|id|live|online|site|shop)(?![\p{L}\p{N}-])(?:\/[^\s<>"«»]*)?)/giu;

function typeDeLien(lien) {
  const brut = lien.replace(/[.,;:!?)]+$/, '').toLowerCase();
  const autorite = brut.replace(/^https?:\/\//, '').split(/[\/?#]/)[0];
  const hote = autorite.split('@').pop().split(':')[0].replace(/^www\./, '');
  if (RACCOURCIS.includes(hote)) return 'court';
  if (brut.startsWith('http://') || autorite.includes('@') || /^[\d.]+$/.test(hote) || /[^a-z0-9.-]/.test(hote)
    || hote.includes('xn--') || EXTENSIONS.test(hote) || (hote.match(/-/g) || []).length >= 2 || hote.split('.').length > 3) return 'inhabituel';
  return 'ordinaire';
}

const INDICES = {
  saisieCode: [0, 'Saisie d’un code dans une application', 'Ouvrez vous-même l’application officielle et ne transmettez ce code à personne.'],
  invGaranti: [3, 'Rendement ou bénéfice présenté comme garanti', 'Un investissement comporte en général une incertitude.'],
  invEleve: [3, 'Gain très élevé sur une courte période', 'Une telle progression mérite des justifications vérifiables.'],
  invSansRisque: [3, 'Investissement présenté comme sans risque', 'Demandez par écrit les risques de perte.'],
  invVersement: [2, 'Versement demandé pour investir', 'Ne versez rien avant d’avoir vérifié l’intermédiaire.'],
  fraisDemandes: [2, 'Demande de paiement supplémentaire pour une livraison', 'Des frais peuvent être normaux. Vérifiez-les avec le numéro de suivi sur le site officiel du transporteur.'],
  colisBloque: [1, 'Colis annoncé comme bloqué ou retenu', 'Un colis peut être réellement retenu : contrôlez son suivi.'],
  retourColis: [2, 'Retour à l’expéditeur annoncé', 'Cette échéance peut pousser à payer sans vérifier.'],
  livraisonConditionnee: [0, 'Paiement exigé pour débloquer ou recevoir un colis', 'Confirmez cette condition auprès du transporteur avant tout versement.'],
  mentionFrais: [0, 'Frais de livraison mentionnés', 'La mention de frais n’est pas suspecte en soi.'],
  emploiFrais: [3, 'Frais demandés pour accéder à un emploi', 'Des frais avant de commencer justifient une vérification de l’employeur.'],
  emploiRevenus: [2, 'Revenus très élevés ou faciles annoncés', 'Comparez la somme promise avec le travail réellement demandé.'],
  emploiSansExperience: [2, 'Rémunération garantie sans expérience', 'Demandez les missions et les conditions par écrit.'],
  emploiPlaces: [1, 'Recrutement immédiat ou places limitées', 'Un recrutement rapide est courant à lui seul.'],
  menace: [2, 'Menace de blocage ou de suspension', 'Annoncer la perte d’un compte ou d’une carte peut servir à vous faire réagir vite. Vérifiez auprès de l’organisme.'],
  motdepasse: [3, 'Demande de mot de passe', 'Ne le communiquez pas en réponse à un message.'],
  identifiant: [2, 'Demande d’identifiant', 'Vérifiez qui le demande avant de le transmettre.'],
  pin: [3, 'Demande de code PIN ou de code secret', 'Ce code est strictement personnel.'],
  codesms: [3, 'Demande d’un code reçu', 'Un code reçu par SMS peut valider une opération.'],
  bancaire: [3, 'Demande de coordonnées bancaires', 'Vérifiez auprès de votre banque avant toute transmission.'],
  perso: [3, 'Demande d’informations personnelles', 'Elles peuvent servir à usurper votre identité.'],
  coordonnees: [0, 'Invitation à vérifier ou mettre à jour vos informations', 'Aucune donnée sensible précise n’est demandée. Passez par votre espace habituel.'],
  organisme: [1, 'Banque ou administration mentionnée', 'Un nom cité ne prouve pas qui a envoyé le message. Contactez l’organisme par un canal que vous connaissez.'],
  paiement: [2, 'Demande ou mention de paiement', 'Vérifiez le destinataire et le motif avant de payer.'],
  paiementUrgent: [1, 'Paiement présenté comme urgent', 'L’association d’un paiement et d’un délai court mérite un contrôle attentif.'],
  urgence: [2, 'Pression ou urgence', 'L’urgence pousse à agir sans contrôler.'],
  court: [2, 'Lien raccourci', 'Il masque l’adresse de destination. Des services légitimes en utilisent aussi.'],
  inhabituel: [2, 'Adresse web inhabituelle', 'Sa forme (connexion non chiffrée, chiffres, extension peu courante, nombreux tirets…) mérite vérification.'],
  ordinaire: [0, 'Lien présent', 'Un lien n’est pas suspect en soi. Comparez l’adresse avec celle du site officiel.'],
  gain: [2, 'Gain, cadeau ou remboursement annoncé', 'Une récompense non sollicitée peut servir d’appât.'],
  action: [0, 'Invitation à agir ou à répondre', 'Contrôlez qui vous le demande avant de suivre l’instruction.']
};

function analyser(texte) {
  const liens = (texte.match(LIENS) || []).map(typeDeLien);
  // Les liens sont retirés pour que leurs mots ne comptent pas comme du texte.
  const t = normaliser(texte.replace(LIENS, ' '));
  // « Ne partagez jamais votre code » est un conseil, pas une demande.
  // « Ne partagez jamais votre code » est un conseil, pas une demande.
  const sansConseils = t
    .replace(/\b(ne |n')(jamais )?(le |la |les )?(partag|communiqu|donn|envoy|transm|indiqu)[^.!?,;\n]*/g, ' ')
    .replace(/\bne (vous )?demand\w* jamais[^.!?\n]*/g, ' ');
  const emploi = motif(EMPLOI).test(t);
  const sansFrais = emploi ? t.replace(SANS_FRAIS, ' ') : t;
  // « Recrutement immédiat » est classé comme tel, pas comme une urgence générale.
  const sansPlaces = emploi ? sansFrais.replace(motif(PLACES), ' ') : t;
  const trouve = (r, source = t) => motif(r).test(source);
  const livraison = !emploi && trouve(LIVRAISON);
  const utile = livraison ? t.replace(SANS_FRAIS_LIVRAISON, ' ') : t;
  const fraisDemandes = livraison && trouve(DEMANDE_FRAIS, utile);
  const envoi = {
    fraisDemandes,
    colisBloque: livraison && trouve(BLOQUE),
    retourColis: livraison && trouve(RETOUR),
    livraisonConditionnee: fraisDemandes && trouve(CONDITION, utile),
    mentionFrais: livraison && !fraisDemandes && trouve(MENTION_FRAIS, utile)
  };
  const revenus = emploi && trouve(REVENUS);
  const offre = {
    emploiFrais: emploi && trouve(FRAIS, sansFrais),
    emploiRevenus: revenus,
    emploiSansExperience: emploi && trouve(SANS_EXPERIENCE) && (revenus || trouve(GARANTI)),
    emploiPlaces: emploi && trouve(PLACES)
  };
  const saisieOfficielle = !liens.length && !INSTALLATION.test(t) && motif(SAISIE_APPLI).test(t);
  const sansSaisie = saisieOfficielle ? sansConseils.replace(SAISIE_APPLI, ' ') : sansConseils;
  const demandes = {};
  for (const [id, objet] of Object.entries(OBJETS)) {
    const verbe = SECRETS.includes(id) || id === 'identifiant' ? TRANSMETTRE : VERBE;
    const o = '(' + objet.source + ')';
    demandes[id] = motif(new RegExp(verbe.source + '[^.!?\\n]{0,60}?' + o
      + '|' + o + '[^.!?\\n]{0,60}?(doit|doivent) (nous )?etre (communique|envoye|transmis|indique)')).test(sansSaisie);
  }
  const sensible = ['motdepasse', 'identifiant', 'pin', 'codesms', 'bancaire', 'perso'].some(id => demandes[id]);
  if (sensible) demandes.coordonnees = false;
  const invest = motif(INVEST).test(t) || gainRapide(t);
  const prudent = invest ? t.replace(PRUDENCE, ' ') : t;
  const placement = {
    invGaranti: invest && trouve(INV_GARANTI, prudent),
    invEleve: invest && (trouve(INV_ELEVE) || gainRapide(t)),
    invSansRisque: invest && trouve(SANS_RISQUE, prudent),
    invVersement: invest && !offre.emploiFrais && trouve(VERSEMENT, sansConseils.replace(/\bne (misez|investissez|placez|versez)[^.!?\n]*/g, ' '))
  };
  const promesses = [placement.invGaranti, placement.invEleve, placement.invSansRisque].filter(Boolean).length;
  const vu = {
    ...demandes,
    menace: trouve(MENACE), organisme: trouve(ORGANISME),
    paiement: !placement.invVersement && !offre.emploiFrais && !livraison && trouve(PAIEMENT, sansFrais),
    urgence: trouve(URGENCE, livraison ? utile.replace(LIVRE_AUJOURDHUI, ' ')
      // Une information financière datée du jour n’est pas une urgence.
      : invest && !placement.invVersement ? sansPlaces.replace(/aujourd'hui/g, ' ') : sansPlaces),
    gain: trouve(GAIN, livraison ? utile : sansFrais),
    saisieCode: saisieOfficielle,
    ...envoi,
    ...placement,
    ...offre, action: motif(ACTION).test(sansConseils),
    court: liens.includes('court'), inhabituel: liens.includes('inhabituel'), ordinaire: liens.includes('ordinaire')
  };
  vu.paiementUrgent = (vu.paiement || vu.fraisDemandes || vu.invVersement) && vu.urgence;
  const ids = Object.keys(INDICES).filter(id => vu[id]);
  // Plusieurs types de données dans un message ne comptent qu’une fois.
  const score = ids.filter(id => !OBJETS[id]).reduce((s, id) => s + INDICES[id][0], 0) + (sensible ? Math.max(...ids.filter(id => OBJETS[id]).map(id => INDICES[id][0])) : 0);
  const lienDouteux = vu.court || vu.inhabituel;
  const combinaison = promesses >= 2 || (promesses && vu.invVersement) || (vu.fraisDemandes && (vu.colisBloque || vu.retourColis || lienDouteux)) || (vu.emploiFrais && (vu.urgence || vu.emploiRevenus || vu.emploiSansExperience || vu.emploiPlaces || lienDouteux)) || SECRETS.some(id => vu[id]) || (sensible && (liens.length > 0 || vu.organisme || vu.urgence || vu.menace))
    || vu.paiementUrgent || (lienDouteux && (vu.organisme || vu.menace || vu.paiement || vu.gain));
  const niveau = combinaison || score >= 5 ? 2 : score >= 2 ? 1 : 0;
  return { niveau, indices: ids.map(id => ({ id, titre: INDICES[id][1], explication: INDICES[id][2] })) };
}
if (typeof module !== 'undefined') module.exports = { analyser };
