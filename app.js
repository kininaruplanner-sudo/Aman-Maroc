const $ = id => document.getElementById(id);
const NIVEAUX = [
  ['Aucun signal repéré par nos règles', 'Cela ne veut pas dire que le message est sûr. Vérifiez l’expéditeur.'],
  ['Vigilance modérée', 'Prenez le temps de contrôler cette demande.'],
  ['Vigilance élevée', 'Prenez le temps de contrôler cette demande. N’ouvrez aucun lien et ne payez rien avant vérification.']
];
const CONSEILS = [
  'Ne partagez jamais vos codes confidentiels.',
  'Contactez l’organisme par un numéro ou un site que vous connaissez déjà.',
  'Si vous avez déjà transmis des données bancaires, appelez votre banque sans attendre.'
];
const element = (nom, texte) => Object.assign(document.createElement(nom), { textContent: texte });

function masquer() { $('result').hidden = true; $('err').textContent = ''; }

$('go').addEventListener('click', () => {
  masquer();
  const texte = $('msg').value.trim();
  if (!texte) { $('err').textContent = 'Collez d’abord un message à analyser.'; $('msg').focus(); return; }
  const { indices, niveau } = analyser(texte);
  $('result').dataset.level = niveau;
  [$('level').textContent, $('summary').textContent] = NIVEAUX[niveau];
  $('clues').replaceChildren(...(indices.length ? indices.map(i => {
    const li = element('li', ' : ' + i.explication);
    li.prepend(element('strong', i.titre));
    return li;
  }) : [element('li', 'Aucun.')]));
  $('tips').replaceChildren(...CONSEILS.map(c => element('li', c)));
  $('result').hidden = false;
  $('result').focus();
});
$('msg').addEventListener('input', masquer);
$('clear').addEventListener('click', () => { $('msg').value = ''; masquer(); $('msg').focus(); });
// Efface le texte si la page est restaurée par le navigateur.
window.addEventListener('pageshow', () => { $('msg').value = ''; masquer(); });
