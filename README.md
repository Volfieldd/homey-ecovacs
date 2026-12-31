# Ecovacs Enhanced 0.2.0

Fork GPL v3 de [Ronny Winkler](https://github.com/RonnyWinkler/homey.ecovacs), base 2fdcc7b, avec la bibliothèque de Sascha et les adaptations de Ronny Winkler. Modifications Volfieldd du 31 décembre 2026. Voir LICENSE.

L’identifiant com.volfieldd.ecovacs permet de conserver l’app d’origine. Le robot reste dépendant du cloud Ecovacs. Installer sur un Homey disposant d’un moteur Node compatible avec la bibliothèque (>=22.15).

## Installation sur Unraid

Dans un clone neuf, exécuter bash install-unraid.sh. Docker utilise le réseau hôte et un conteneur temporaire Node 24 pour la CLI Homey. La variable facultative TARGET_HOMEY permet de sélectionner un Homey par identifiant. Le conteneur est supprimé après installation. Ne pas utiliser l’option clean pour une mise à jour.

Ajouter le DEEBOT avec le pays du compte (fr par défaut). Suivre la vérification Ecovacs si demandée. Par défaut le stockage conserve l’adresse du compte, les métadonnées du robot et la session, sans mot de passe permanent. Utiliser Réparer à expiration ou cocher la conservation du mot de passe pour le renouvellement automatique. Cette option conserve le secret dans le stockage de l’app. Protéger les sauvegardes.

## Vérification

Ouvrir les paramètres de l’app et actualiser le diagnostic après synchronisation. Les classes cuoipb et elrxgb sont identifiées comme T50 Pro Omni. Les capacités sont déclaratives. Vérifier la carte et les pièces avant de choisir une pièce connue dans un Flow manuel. Les actions par pièce vérifient le cache de la carte active et la transmission au pilote. Elles ne prouvent pas le départ physique. Refaire la sélection après remappage. Les commandes brutes sont bloquées. Dans les paramètres, donnez un alias par pièce puis enregistrez par robot. Effacez le champ pour revenir au nom original. Les cartes Clean zone et Clean zones utilisent la carte active. Les alias sont liés aux identifiants locaux de carte et pièce. Vérifiez-les après remappage. Un état de nettoyage reçu sous 8 secondes confirme une activité, sans preuve de la pièce. Aucun nouvel envoi automatique. Les rectangles personnalisés restent à développer.

## Maintenance

npm test exécute les tests hors ligne. La dépendance Ecovacs est fixée par SHA dans les deux manifestes npm. L’archive axios locale est l’adaptateur HTTPS amont et sa somme SHA-512 est contrôlée par npm ci. Les diagnostics sont limités à des champs autorisés, sans capture globale de la console. L’interface de sélection du pays remplace la détection IP.
