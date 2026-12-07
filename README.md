# Faceless Shortform Studio

Crée une application web full-stack responsive et installable en PWA en français nommée « ViralAI Studio ». L'entreprise vend un service semi-manuel de création de vidéos verticales sans montrer le visage du client (TikTok, Instagram Reels, YouTube Shorts). Identité visuelle premium : fond noir profond, dégradés violet/bleu néon, touches lumineuses, typographie moderne, animations discrètes, design mobile-first, navigation claire. Signature : « Tes idées. Nos créations. Ton impact. »

OFFRES EXACTES : Starter : 4 vidéos/mois à 9 € ; Creator : 8 vidéos/mois à 19 € ; Pro : 12 vidéos/mois à 29 €. Afficher clairement que les vidéos sont créées manuellement à partir des consignes du client, pas générées automatiquement par l'application. Pas de paiement par carte, pas de PayPal, pas d'abonnement bancaire automatique. Paiement uniquement par virement bancaire, vérifié manuellement par l'administrateur avant validation de la commande et démarrage de la production. Ne jamais inventer ni afficher de coordonnées bancaires. Prévoir un écran admin sécurisé permettant d'ajouter/modifier le bénéficiaire, IBAN et instructions de virement, non visibles tant qu'ils ne sont pas configurés. Afficher l'email de contact : bijou62300@sfr.fr.

FONCTIONS CLIENT : pages Accueil, Offres, Comment ça marche, Contact ; inscription/connexion sécurisée ; espace personnel listant les commandes et leur statut ; formulaire de commande avec forfait, univers (gaming, streaming, réseaux sociaux, business/produits, voyage/lifestyle, motivation, IA/tech, autre), plateforme (TikTok, Instagram Reels, YouTube Shorts, plusieurs), description de l'idée, style (voix IA et visuels, texte animé et musique, vidéo cinématique sans visage), notes et upload de fichiers image/vidéo ; page de confirmation expliquant le virement bancaire et le contrôle manuel ; statuts visibles : reçue / paiement à vérifier / payée / en préparation / terminée. Prévoir la livraison avec lien sécurisé ou fichier accessible depuis l'espace client.

FONCTIONS ADMIN : espace protégé réservé au compte administrateur identifié par l'email bijou62300@sfr.com. Ne pas créer de mot de passe fixe ni de porte dérobée ; mettre en place une authentification réelle et un mécanisme sûr de désignation du premier administrateur (documenter l'étape de configuration si elle nécessite une action du propriétaire). Dashboard pour consulter les commandes, les détails et fichiers envoyés, marquer le virement comme vérifié, faire évoluer le statut, ajouter le lien/fichier de livraison, gérer les paramètres de virement. Les clients ne doivent jamais pouvoir accéder aux commandes ou fichiers d'autres clients. Vérifier les permissions côté serveur/base de données, pas seulement masquer les boutons.

TECHNIQUE : utiliser le backend cloud intégré avec base de données, authentification et stockage de fichiers privés ; créer les tables nécessaires avec règles de sécurité/RLS strictes par utilisateur et admin ; ne pas exposer les clés secrètes côté client. Ajouter manifest PWA, icônes/metadata et instructions d'installation sur écran d'accueil. Prévoir états vides, validations, messages d'erreur et interface accessible. Ajouter les pages légales françaises (mentions légales, confidentialité/RGPD, CGV) sous forme de modèles clairement signalés comme À COMPLÉTER/À FAIRE VALIDER, sans inventer SIRET, adresse ou identité juridique. Ne pas prétendre qu'un virement ou une commande est payé sans action admin.

Construis un premier produit fonctionnel et cohérent, avec données réelles persistantes et parcours testable. Priorité à la sécurité des comptes, commandes et fichiers. Si une étape critique (auth, backend, stockage, droits admin, publication) ne peut pas être finalisée automatiquement, indique précisément ce qui reste à configurer et ne simule pas sa réussite.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://faceless-shortform-studio.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/732066b4-f8cb-476b-9d9e-cc140b8af11a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
