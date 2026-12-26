// Lancer avec : node --test
const test = require('node:test');
const assert = require('node:assert');
const { analyser } = require('../js/analyse.js');

// [message, indices attendus, niveau attendu, indices interdits]
const CAS = [
  ['Votre compte sera suspendu.', ['menace'], 1],
  ['Nous allons bloquer votre carte.', ['menace'], 1],
  ['سيتم توقيف حسابك', ['menace'], 1],
  ['Veuillez confirmer vos coordonnées bancaires.', ['bancaire'], 1],
  ['Envoyez une copie de votre carte nationale.', ['perso'], 1, ['bancaire']],
  ['CNSS : mettez à jour vos informations personnelles.', ['perso', 'organisme'], 2],
  ['Votre agence bancaire ferme à 16h. La banque vous remercie.', ['organisme'], 0, ['menace']],
  ['Message de la DGI concernant vos impôts.', ['organisme'], 0],
  ['Payez 15 DH de frais de livraison.', ['fraisDemandes'], 1, ['paiementUrgent']],
  ['Réglez votre amende immédiatement.', ['paiement', 'urgence', 'paiementUrgent'], 2],
  ['Suivez votre colis : bit.ly/3abcd', ['court'], 1],
  ['Voir http://192.168.4.2/login', ['inhabituel'], 1],
  ['Banque : https://cih-secure-client.xyz', ['organisme', 'inhabituel'], 2],
  ['Voici l’article : https://fr.wikipedia.org/wiki/Maroc', ['ordinaire'], 0, ['court', 'inhabituel']],
  ['Écris-moi à sara@exemple.com', [], 0, ['ordinaire']],
  ['Votre code est 4821. Ne le partagez jamais.', [], 0, ['codesms']],
  ['Ne tardez pas, confirmez votre mot de passe.', ['motdepasse'], 2],
  ['Félicitations, vous avez gagné un cadeau.', ['gain'], 1],
  ['On se voit demain ?', [], 0],
  ['URGENT : votre compte bancaire sera bloqué, confirmez vos informations sur http://bit.ly/x', ['menace', 'coordonnees', 'organisme', 'urgence', 'court'], 2],
  ['Vérifiez vos coordonnées depuis votre espace personnel.', ['coordonnees'], 0, ['bancaire', 'perso', 'pin']],
  ['Mettez à jour vos informations dans l’application.', ['coordonnees'], 0, ['perso']],
  ['Entrez votre code PIN.', ['pin'], 2, ['codesms']],
  ['Envoyez-nous le code reçu par SMS.', ['codesms'], 2, ['pin']],
  ['Communiquez votre RIB.', ['bancaire'], 1],
  ['Confirmez votre mot de passe et votre code PIN.', ['motdepasse', 'pin'], 2],
  ['Saisissez votre code postal.', [], 0, ['codesms']],
  ['Banque : vérifiez vos coordonnées sur http://cih-client.xyz', ['coordonnees', 'inhabituel'], 2],
  ["Afin de finaliser la vérification de votre espace client, veuillez répondre à ce message en indiquant votre identifiant et le code de confirmation reçu par SMS.", ['identifiant', 'codesms'], 2],
  ['Merci de nous transmettre votre code de validation par téléphone.', ['codesms'], 2],
  ['Indiquez votre code de vérification sur WhatsApp.', ['codesms'], 2],
  ['Répondez avec votre mot de passe.', ['motdepasse'], 2],
  ['Veuillez indiquer votre identifiant.', ['identifiant'], 1, ['motdepasse', 'codesms']],
  ['Votre code de confirmation est 123456. Ne le communiquez à personne.', [], 0, ['codesms']],
  ['Votre commande a été expédiée. Consultez votre espace client.', [], 0],
  ['La vérification de votre compte est en cours.', [], 0],
  ['Nous ne vous demanderons jamais votre mot de passe.', [], 0, ['motdepasse']],
  ['La vérification de votre identifiant est terminée.', [], 0, ['identifiant']],
  ['Quel est le code que vous venez de recevoir ?', ['codesms'], 2],
  ['Il nous faut votre mot de passe pour débloquer le dossier.', ['motdepasse'], 2],
  ['3tini l code li wslk f SMS', ['codesms'], 2],
  ['عطيني الكود اللي وصلك', ['codesms'], 2],
  ['Quel est le code postal de votre ville ?', [], 0, ['codesms']],
  ['Offre d’emploi : payez 200 DH de frais d’inscription pour commencer.', ['emploiFrais'], 1, ['paiement']],
  ['Travail à domicile : versez 150 DH de frais de dossier, places limitées.', ['emploiFrais', 'emploiPlaces'], 2, ['paiement']],
  ['Job facile : gagnez 800 DH par jour avec 1 heure de travail.', ['emploiRevenus'], 1],
  ['Emploi sans expérience, salaire garanti.', ['emploiSansExperience'], 1],
  ['Recrutement immédiat pour un poste de serveur.', ['emploiPlaces'], 0, ['urgence']],
  ['Nous recrutons un vendeur sans expérience, salaire 3500 DH par mois, formation gratuite.', [], 0, ['emploiSansExperience', 'emploiFrais', 'gain']],
  ['Offre d’emploi : aucun frais demandé. Envoyez votre CV.', [], 0, ['emploiFrais', 'paiement']],
  ['Poste de comptable : frais de transport remboursés.', [], 0, ['emploiFrais', 'paiement']],
  ['Poste Maroc : payez 15 DH de frais de livraison.', ['fraisDemandes'], 1, ['emploiFrais']],
  ['Cherche personnes pour liker des vidéos, 500 dirhams par jour.', ['emploiRevenus'], 1],
  ['Votre candidature est retenue. Envoyez 300 DH pour le badge.', ['emploiFrais'], 1, ['paiement']],
  ['Notre entreprise recrute. Le salaire est versé par virement chaque mois.', [], 0, ['paiement']],
  ['Votre colis est bloqué. Payez 25 DH de frais supplémentaires, sinon il sera retourné à l’expéditeur.', ['colisBloque', 'fraisDemandes', 'retourColis'], 2],
  ['Pour débloquer votre colis, réglez 19 DH immédiatement.', ['fraisDemandes', 'livraisonConditionnee', 'urgence'], 2],
  ['Colis retenu : des frais sont requis pour la livraison.', ['colisBloque', 'fraisDemandes'], 2],
  ['Sans réponse, votre paquet sera renvoyé à l’expéditeur.', ['retourColis'], 1, ['fraisDemandes']],
  ['Votre colis sera livré aujourd’hui.', [], 0, ['urgence', 'fraisDemandes']],
  ['Commande confirmée. Frais de livraison : 30 DH.', ['mentionFrais'], 0, ['fraisDemandes', 'paiement']],
  ['Livraison gratuite pour votre commande.', [], 0, ['gain', 'fraisDemandes']],
  ['Votre colis est en attente au point relais. Aucun frais supplémentaire.', ['colisBloque'], 0, ['fraisDemandes']],
  ['Les frais de livraison sont déjà payés.', [], 0, ['fraisDemandes']],
  ['Amana : votre envoi est retenu en douane, acquittez 40 DH sous 24h.', ['fraisDemandes', 'colisBloque', 'urgence'], 2],
  ['Le paiement de 30 DH est obligatoire pour récupérer votre colis.', ['fraisDemandes', 'livraisonConditionnee'], 1, ['urgence']],
  ['Veuillez régler 30 DH de frais supplémentaires pour votre livraison.', ['fraisDemandes'], 1, ['livraisonConditionnee']],
  ['Payez 30 DH aujourd’hui pour recevoir votre colis.', ['fraisDemandes', 'livraisonConditionnee', 'urgence'], 2],
  ['Votre colis ne sera livré qu’après paiement. Vous devez payer sous 24h.', ['fraisDemandes', 'livraisonConditionnee', 'urgence'], 2],
  ['Aucun paiement n’est requis pour récupérer votre colis.', [], 0, ['livraisonConditionnee', 'fraisDemandes']],
  ['Vous n’avez rien à payer pour recevoir votre colis.', [], 0, ['livraisonConditionnee', 'fraisDemandes']],
  ['Pour récupérer votre colis, présentez-vous à l’agence.', [], 0, ['livraisonConditionnee', 'fraisDemandes']],
  ['Transformez 500 DH en 1 500 DH en seulement 7 jours, gains garantis et sans aucun risque !', ['invGaranti', 'invEleve', 'invSansRisque'], 2],
  ['Investissement : versez 1000 DH avant ce soir.', ['invVersement', 'urgence'], 2, ['paiement']],
  ['Notre fonds d’investissement comporte un risque de perte en capital. Aucun rendement n’est garanti.', [], 0, ['invGaranti', 'invSansRisque']],
  ['Les gains ne sont pas garantis et aucun placement n’est sans risque.', [], 0, ['invGaranti', 'invSansRisque']],
  ['La bourse de Casablanca a terminé en hausse de 2 % aujourd’hui.', [], 0, ['urgence', 'invEleve']],
  ['Rendement garanti sur votre placement.', ['invGaranti'], 1],
  ['Pour participer à notre investissement, envoyez 500 DH.', ['invVersement'], 1],
  ['Doublez votre capital : investissez 500 DH.', ['invEleve', 'invVersement'], 2],
  ['Mettez 500 DH, recevez 1500 DH dans une semaine.', ['invEleve', 'invVersement'], 2],
  ['Investir comporte des risques : ne misez que ce que vous pouvez perdre.', [], 0, ['invVersement']],
  // Livraison
  ['Une vérification administrative nécessite le règlement de 25 DH supplémentaires avant la remise du colis', ['fraisDemandes', 'livraisonConditionnee'], 1],
  ['Vous devez régler 25 DH pour recevoir votre colis.', ['fraisDemandes', 'livraisonConditionnee'], 1],
  ['Règlement obligatoire de 25 DH avant la livraison de votre colis.', ['fraisDemandes', 'livraisonConditionnee'], 1],
  ['La remise du colis ne nécessite aucun règlement.', [], 0, ['fraisDemandes']],
  ['L’expéditeur doit régler les frais de ce colis.', [], 0, ['fraisDemandes']],
  // Codes
  ['Saisissez le code reçu par SMS dans l’application officielle.', ['saisieCode'], 0, ['codesms']],
  ['Saisissez le code reçu par SMS dans l’application officielle, puis envoyez-nous ce code.', ['codesms'], 2],
  ['Saisissez le code reçu par SMS dans l’application officielle. Communiquez le code à notre agent.', ['codesms'], 2],
  ['Saisissez le code reçu par SMS sur http://cih-client.xyz', ['codesms'], 2],
  ['Téléchargez notre fichier. Saisissez le code reçu par SMS dans votre application.', ['codesms'], 2],
  // Investissements
  ['Investissez 500 DH et recevez 1 500 DH en seulement 7 jours', ['invEleve', 'invVersement'], 2],
  ['Versez 1000 DH et obtenez 3000 DH en 2 semaines.', ['invEleve', 'invVersement'], 2],
  ['Placement : versez 1000 DH et recevez 1030 DH dans 1 mois.', ['invVersement'], 1, ['invEleve']]
];

for (const [message, attendus, niveau, interdits = []] of CAS) {
  test(message, () => {
    const r = analyser(message);
    const ids = r.indices.map(i => i.id);
    for (const id of attendus) assert.ok(ids.includes(id), `manque ${id} : ${ids}`);
    for (const id of interdits) assert.ok(!ids.includes(id), `en trop ${id}`);
    assert.strictEqual(r.niveau, niveau);
  });
}

