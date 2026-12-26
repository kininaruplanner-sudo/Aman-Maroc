const $ = id => document.getElementById(id);
const NIVEAUX = [
  ['Résultat de l’analyse', 'Aucun indice suspect n’a été repéré par nos règles. Cela ne garantit pas que le message est authentique.'],
  ['Vigilance modérée', 'Prenez le temps de contrôler cette demande.'],
  ['Vigilance élevée', 'Prenez le temps de contrôler cette demande avant toute action.']
];
// Conseils choisis selon les indices. Sert à l’affichage, pas à la détection.
function conseils(indices) {
  const a = (...ids) => indices.some(i => ids.includes(i.id));
  const financier = a('paiement', 'invVersement', 'fraisDemandes', 'emploiFrais', 'bancaire', 'pin');
  const liste = [
    a(...INVEST_IDS) && 'Avant tout versement, vérifiez auprès de l’AMMC que l’intermédiaire est autorisé.',
    a('fraisDemandes', 'colisBloque', 'retourColis') && 'Vérifiez le suivi sur le site officiel du transporteur, saisi par vous-même.',
    a('emploiFrais') && 'Avant tout versement, vérifiez l’entreprise et demandez les conditions par écrit.',
    a('emploiRevenus', 'emploiSansExperience') && 'Recherchez l’employeur et son offre par des canaux officiels.',
    a('codesms', 'pin') && 'Un code de confirmation est personnel. Ne le communiquez jamais à un interlocuteur qui vous le demande par message ou téléphone.',
    a('motdepasse', 'pin', 'codesms') && 'Ne partagez jamais vos codes confidentiels.',
    a('identifiant') && 'Vérifiez qui demande votre identifiant avant de le transmettre.',
    a('bancaire') && 'Ne transmettez pas de données bancaires en réponse à ce message.',
    a('perso') && 'N’envoyez ni pièce d’identité ni informations personnelles en réponse.',
    a('coordonnees') && 'Connectez-vous par votre accès habituel, sans utiliser un lien reçu.',
    a('menace') && 'Consultez votre compte par le site ou l’application officiels, sans passer par le message.',
    a('urgence') && 'Accordez-vous quelques minutes avant de répondre.',
    a('gain') && 'Ne versez aucun frais pour recevoir un cadeau ou un remboursement.',
    a('court', 'inhabituel') && 'En cas de doute, n’ouvrez pas le lien reçu.',
    financier && 'Si vous avez déjà payé ou transmis des données bancaires, contactez votre banque sans attendre.'
  ].filter(Boolean);
  return liste.length ? liste : ['Si vous ne connaissez pas l’expéditeur, renseignez-vous avant de répondre.'];
}
const element = (nom, texte) => Object.assign(document.createElement(nom), { textContent: texte });

// Regroupement pour l’affichage seulement : le niveau vient du moteur.
const EMPLOI_IDS = ['emploiFrais', 'emploiRevenus', 'emploiSansExperience', 'emploiPlaces'];
const INVEST_IDS = ['invGaranti', 'invEleve', 'invSansRisque', 'invVersement'];
const GROUPES = [
  { titre: 'Investissements et promesses de gains', titreNeutre: 'Investissement', ids: INVEST_IDS,
    texte: (vu, explications) => explications.join(' ') },
  { titre: 'Frais de livraison suspects', titreNeutre: 'Livraison', requis: 'fraisDemandes',
    ids: ['fraisDemandes', 'colisBloque', 'retourColis', 'livraisonConditionnee', 'mentionFrais'],
    texte: (vu, explications, tous) => {
      if (!vu.includes('fraisDemandes')) return explications.join(' ');
      const delai = tous.includes('urgence');
      const retour = vu.includes('retourColis');
      if (delai && retour) return 'Une menace de retour associée à un délai court laisse peu de temps pour vérifier. Contrôlez le suivi sur le site officiel du transporteur avant de payer.';
      if (delai && vu.includes('livraisonConditionnee')) return 'La livraison est liée à un paiement urgent. Prenez le temps de vérifier le suivi sur le site officiel du transporteur.';
      return 'Des frais supplémentaires peuvent être légitimes. Vérifiez leur motif et le numéro de suivi auprès du transporteur.';
    } },
  { titre: 'Offre d’emploi suspecte', titreNeutre: 'Offre d’emploi', ids: EMPLOI_IDS,
    texte: (vu, explications) => explications.join(' ') },
  { titre: 'Pression exercée', ids: ['menace', 'urgence'],
    texte: () => 'Le message incite à agir vite. Vous pouvez prendre le temps de vérifier.' },
  { titre: 'Données et argent', ids: ['motdepasse', 'identifiant', 'pin', 'codesms', 'bancaire', 'perso', 'paiement', 'paiementUrgent', 'gain'],
    texte: vu => [
      vu.includes('gain') && 'Une récompense inattendue est à confirmer par un canal officiel.',
      ['motdepasse', 'identifiant', 'pin', 'codesms', 'bancaire', 'perso'].some(id => vu.includes(id)) && 'Ne transmettez pas de données en réponse à ce message.',
      vu.includes('paiement') && 'Avant de payer, vérifiez le destinataire et le motif.'
    ].filter(Boolean).join(' ') },
  { titre: 'Liens', ids: ['court', 'inhabituel', 'ordinaire'],
    texte: vu => vu.includes('court') || vu.includes('inhabituel')
      ? 'La destination est à vérifier avant d’ouvrir. Préférez saisir vous-même l’adresse officielle.'
      : 'Un lien n’est pas suspect en soi. Comparez l’adresse avec celle du site officiel.' },
  { titre: 'Expéditeur et action demandée', ids: ['organisme', 'coordonnees', 'saisieCode', 'action'],
    texte: vu => vu.includes('saisieCode')
      ? 'Vérifiez que vous utilisez bien l’application officielle, ouverte par vous-même. Ne communiquez le code à personne.'
      : vu.includes('coordonnees')
      ? 'La demande reste générale. Elle peut être légitime : vérifiez-la depuis votre espace habituel.'
      : 'Confirmez l’origine du message par un contact que vous connaissez déjà.' }
];

function afficherGroupes(indices, niveau) {
  return GROUPES.flatMap(groupe => {
    const trouves = indices.filter(i => groupe.ids.includes(i.id));
    if (!trouves.length) return [];
    const bloc = element('li', '');
    const liste = element('ul', '');
    liste.append(...trouves.map(i => element('li', i.titre)));
    bloc.append(element('strong', ((!niveau || (groupe.requis && !trouves.some(i => i.id === groupe.requis))) && groupe.titreNeutre) || groupe.titre), liste, element('p', groupe.texte(trouves.map(i => i.id), trouves.map(i => i.explication), indices.map(i => i.id))));
    return [bloc];
  });
}

function masquer() { $('result').hidden = true; $('err').textContent = ''; }

$('go').addEventListener('click', () => {
  masquer();
  const texte = $('msg').value.trim();
  if (!texte) { $('err').textContent = 'Collez d’abord un message à analyser.'; $('msg').focus(); return; }
  const { indices, niveau } = analyser(texte);
  $('result').dataset.level = niveau;
  [$('level').textContent, $('summary').textContent] = NIVEAUX[niveau];
  if (indices.some(i => ['motdepasse', 'pin', 'codesms'].includes(i.id))) $('level').textContent = 'Alerte importante';
  $('clues').replaceChildren(...afficherGroupes(indices, niveau));
  $('tips').replaceChildren(...conseils(indices).map(t => element('li', t)));
  // Au niveau le plus bas, les éléments neutres ne sont pas présentés comme suspects.
  const titre = $('clues').previousElementSibling;
  titre.textContent = niveau ? 'Indices détectés' : 'Éléments à noter';
  titre.hidden = $('clues').hidden = !indices.length;
  $('result').hidden = false;
  $('result').focus();
});
$('msg').addEventListener('input', masquer);
$('clear').addEventListener('click', () => { $('msg').value = ''; masquer(); $('msg').focus(); });
// Efface le texte si la page est restaurée par le navigateur.
window.addEventListener('pageshow', () => { $('msg').value = ''; masquer(); });
