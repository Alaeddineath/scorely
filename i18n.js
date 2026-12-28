/* Scorely translations: English, French and Arabic. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ScorelyI18n = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LANGS = {
    en: { name: 'English', dir: 'ltr', locale: 'en-GB' },
    fr: { name: 'Français', dir: 'ltr', locale: 'fr-FR' },
    ar: { name: 'العربية', dir: 'rtl', locale: 'ar-DZ' }
  };

  var STRINGS = {
    en: {
      pageTitle: 'Scorely: keep score at the table', tagline: 'Keep score at the table',
      skipLink: 'Skip to content', sections: 'Sections', language: 'Language', toggleTheme: 'Switch light or dark', settings: 'Settings',
      close: 'Close', cancel: 'Cancel', undo: 'Undo', undone: 'Undone', save: 'Save', saved: 'Saved', saveFailed: 'Could not save on this device',
      edit: 'Edit', add: 'Add', back: 'Back', optional: 'optional',
      tabGames: 'Games', tabStats: 'Stats', tabTools: 'Table tools', newGame: 'New game',

      welcomeTitle: 'Keep score, not paper',
      welcomeHint: 'Dominoes after dinner, belote with the cousins, mini golf on holiday: Scorely adds up every round, says who deals next and calls the winner.',
      pitch1: 'Running totals, who deals next and what each player still needs',
      pitch2: 'Ready rules for dominoes, belote, tarneeb, chkobba, rummy, hearts, mini golf and quiz night, or your own',
      pitch3: 'Teams, knock-outs, head starts and fixed round totals',
      pitch4: 'Rematches, a score sheet, a chart and who wins most at your table',
      startFirst: 'Start a game', trySample: 'Try with examples', sampleLoaded: 'Examples added',
      privacyNote: 'Everything stays on this device. No account, no tracking.',

      homeTitle: 'Your games', gamesN: { one: '1 game', other: '{n} games' }, playersN: { one: '1 player', other: '{n} players' },
      playingNow: 'Playing now', nothingPlaying: 'No game in progress. Start one when you sit down to play.', finishedGames: 'Finished',
      kindFilter: 'Game', allKinds: 'All games', showAllN: { one: 'Show 1 game', other: 'Show all {n} games' },
      andMore: { one: '+1 more', other: '+{n} more' }, wonBy: 'Won by {name}', finished: 'Finished',
      todayAt: 'Today {time}', yesterdayAt: 'Yesterday {time}',

      preset_dominoes: 'Dominoes (101)', preset_dominoes151: 'Dominoes (151)', preset_belote: 'Belote', preset_tarneeb: 'Tarneeb',
      preset_chkobba: 'Chkobba', preset_rummy: 'Rummy', preset_hearts: 'Hearts', preset_minigolf: 'Mini golf', preset_quiz: 'Quiz night', preset_custom: 'Any other game',
      rule_targetHigh: 'First to {n}', rule_targetLow: 'Stops at {n}, fewest points wins', rule_elim: 'Out at {n}, last one in wins',
      rule_roundsHigh: { one: 'Most points after 1 round', other: 'Most points after {n} rounds' },
      rule_roundsLow: { one: 'Fewest points after 1 round', other: 'Fewest points after {n} rounds' },
      rule_freeHigh: 'Free play, most points wins', rule_freeLow: 'Free play, fewest points wins',
      mode_high: 'Most points', mode_low: 'Fewest points',
      ends_target: 'Someone reaches a score', ends_rounds: 'After a set number of rounds', ends_elimination: 'Knock-out: over the limit is out', ends_free: 'When we say so',
      entry_each: 'Type every score', entry_winner: 'Pick who won the round',

      newHint: 'Pick the game, add who is playing in seat order, and start.',
      stepGame: 'Game', stepPlayers: 'Players', stepRules: 'Rules', stepStart: 'Start',
      addPlayer: 'Add a player', addPlayerPh: 'Type a name and press Enter', tapToAdd: 'Tap to add:',
      seatHint: 'In seat order: the deal goes round in this order.', noPlayersYet: 'No players yet.',
      moveUp: 'Move {name} up', moveDown: 'Move {name} down', removeFromGame: 'Take {name} out of this game',
      playTeams: 'Play in teams', teamCount: 'Teams', team: 'Team', teamN: 'Team {n}', teamNameN: 'Name of team {n}', shuffleTeams: 'Shuffle teams', teamsShuffled: 'Teams shuffled',
      whoWins: 'Who wins', endsWhen: 'The game ends', playTo: 'Play to', stopAt: 'Stop when someone reaches', outAt: 'Out at',
      howManyRounds: 'Rounds', scoring: 'Scoring', roundTotal: 'Points in every round', roundTotalHint: 'With two teams, typing one score fills in the other.',
      countOthers: 'The winner scores what the others still hold (dominoes)',
      headStarts: 'Head starts', headStartsHint: 'Give a younger or newer player some points before the first round.',
      firstDealer: 'Deals first', pickRandom: 'Pick at random', gameTitle: 'Name (optional)', startGame: 'Start the game',
      err_needPlayers: 'Add at least one player.', err_tooMany: 'That is too many players for one game.', err_needTwo: 'A knock-out game needs at least two players.',
      err_needName: 'Every player and team needs a name.', err_sameName: 'Two players or teams have the same name.', err_emptyTeam: 'One of the teams has no players.',
      err_badStart: 'A head start is not a number.', err_twice: 'Someone is in the game twice.', err_badTarget: 'The score to reach must be a number above 0.',
      err_badRounds: 'The number of rounds must be a whole number from 1 to 200.', err_badRoundTotal: 'The points in every round must be a number above 0.',
      err_needAtLeast: { one: 'This game needs at least 1 player or team.', other: 'This game needs at least {n} players or teams.' },
      err_pickWinner: 'Pick who won the round.', err_badScore: 'One of the scores is not a number.', err_emptyRound: 'Type at least one score.',
      dealsFirst: '{name} deals first.',

      backToGames: 'All games', gameGone: 'This game is no longer here.',
      roundN: 'Round {n}', roundsN: { one: '1 round', other: '{n} rounds' },
      bigView: 'Big numbers for the table', shareScores: 'Share the scores', moreActions: 'More',
      dealsNow: '{name} deals', roundsToGo: { one: '1 round to go', other: '{n} rounds to go' },
      paceLeft: { one: 'About 1 more round at this pace', other: 'About {n} more rounds at this pace' }, screenOn: 'Screen stays on',
      tieAtTop: 'Tied at the top ({names}): play one more round.',
      rankN: 'Place {n}', needsN: 'Needs {n}', roomN: '{n} before the limit', reached: 'Reached', behindN: '{n} behind', outAfter: 'Out after round {n}',
      movedUp: 'Moved up', movedDown: 'Moved down',
      whoWonRound: 'Who won this round?', othersHold: 'What does each of the others still hold?', scoresThisRound: '{name} scores {n} this round',
      pointsFor: 'Points for {name}', typeEachInstead: 'Type each score instead', pickWinnerInstead: 'Pick the winner instead',
      flipSign: 'Make the score for {name} negative or positive', roundTotalOn: 'Each round shares {n} points: type one team and the other fills in.',
      roundNote: 'Note for this round', roundNotePh: 'Note (optional)', saveRound: 'Save round', roundSaved: 'Round {n} saved',
      winsTitle: '{name} wins!', sharedWin: 'Shared win: {names}', noWinner: 'Game over', cameBack: 'came back from {n} behind', keepPlaying: 'Keep playing',
      rematch: 'Rematch', rematchStarted: 'Rematch started.', newWithChanges: 'New game, same players',
      scoreSheet: 'Score sheet', headStartShort: 'Start', total: 'Total', dealtBy: 'Dealt by {name}', editRoundN: 'Edit round {n}',
      chartTitle: 'How the totals moved', targetLine: 'Target {n}',
      deleteRound: 'Delete round', roundChanged: 'Round {n} changed', roundDeleted: 'Round {n} deleted',
      finishNow: 'Finish the game now', renameGame: 'Rename', deleteGame: 'Delete game', deleteGameQ: 'Delete “{name}”?',
      deleteGameHint: 'Its rounds go too. You can undo right after.', gameDeleted: 'Game deleted', gameFinished: 'Game finished', gameReopened: 'Game open again',
      outShort: 'out', copied: 'Copied', copyFailed: 'Could not copy',
      minutesN: { one: '1 minute', other: '{n} minutes' }, hoursN: { one: '1 hour', other: '{n} hours' }, hoursMinutes: '{h} h {m} min',

      statsTitle: 'Stats', statsHint: 'Who wins most at your table, from finished games.', statsEmpty: 'Finish a game and the stats show up here.',
      managePlayers: 'Players', tileGames: 'games finished', tileRounds: 'rounds played', tilePlayers: 'players',
      leaderboard: 'Leaderboard', player: 'Player', colPlayed: 'Played', colWins: 'Wins', colRate: 'Win rate', colStreak: 'Streak', colBest: 'Best streak', percent: '{n}%',
      records: 'Records', recBestRound: 'Best round', recBestRoundText: '{name} scored {n}', recComeback: 'Biggest comeback', recComebackText: '{name} came back from {n} behind',
      recClosest: 'Closest finish', recClosestText: 'Won by {n}', recLongest: 'Longest game',
      headToHead: 'Head to head', versus: 'vs', neverFaced: 'These two have not played against each other yet.',
      facedN: { one: '1 game against each other', other: '{n} games against each other' }, drawsN: { one: '1 shared', other: '{n} shared' },
      mostPlayed: 'Most played',
      colorOf: 'Colour for {name}', nameOf: 'Name of {name}', inGamesN: { one: 'in 1 game', other: 'in {n} games' }, removePlayer: 'Remove {name}',
      playersHint: 'Renaming someone changes their name in past games too. Players who have played cannot be removed.', playerRemoved: '{name} removed',

      toolsTitle: 'Table tools', toolsHint: 'Dice, who starts, a turn timer and a coin, for any game.',
      diceTitle: 'Dice', diceCount: 'How many dice', diceReady: 'Ready when you are', diceTotal: 'Total {n}', roll: 'Roll', earlier: 'Earlier:',
      whoStarts: 'Who starts?', pickSomeone: 'Pick someone', startsTitle: '{name} starts',
      turnTimer: 'Turn timer', turnLength: 'Time per turn', secondsShort: '{n} s', start: 'Start', pause: 'Pause', resume: 'Resume', again: 'Again', reset: 'Reset', timeUp: 'Time is up',
      coinTitle: 'Coin', flipCoin: 'Flip', coinHeads: 'Heads', coinTails: 'Tails',

      theme: 'Theme', theme_system: 'Same as device', theme_light: 'Light', theme_dark: 'Dark',
      keepAwake: 'Keep the screen on during a game', keepAwakeHint: 'Where your browser allows it.', sounds: 'Sounds',
      yourData: 'Your data', backup: 'Save a backup', restore: 'Restore a backup', exportCsv: 'Scores as CSV', eraseAll: 'Erase everything',
      eraseQ: 'Erase every game and player?', eraseHint: 'This clears Scorely on this device. You can undo right after, but save a backup first if you may want it later.', erased: 'Everything erased',
      restored: { one: 'Backup restored: 1 game', other: 'Backup restored: {n} games' }, restoreBad: 'That file is not a Scorely backup.',
      shortcuts: 'Keyboard', shortcutsList: 'N new game · G games · S stats · T table tools · R roll the dice · Z undo · Esc close',
      csvDate: 'date', csvGame: 'game', csvKind: 'kind', csvRound: 'round', csvSide: 'player or team', csvPoints: 'points', csvTotal: 'total', csvWon: 'won'
    },

    fr: {
      pageTitle: 'Scorely : les scores à table', tagline: 'Les scores à table',
      skipLink: 'Aller au contenu', sections: 'Sections', language: 'Langue', toggleTheme: 'Passer en clair ou en sombre', settings: 'Réglages',
      close: 'Fermer', cancel: 'Annuler', undo: 'Annuler', undone: 'Annulé', save: 'Enregistrer', saved: 'Enregistré', saveFailed: 'Impossible d’enregistrer sur cet appareil',
      edit: 'Modifier', add: 'Ajouter', back: 'Retour', optional: 'facultatif',
      tabGames: 'Parties', tabStats: 'Stats', tabTools: 'Outils de table', newGame: 'Nouvelle partie',

      welcomeTitle: 'Comptez les points, pas le papier',
      welcomeHint: 'Dominos après le dîner, belote entre cousins, minigolf en vacances : Scorely additionne chaque manche, dit qui distribue et annonce le gagnant.',
      pitch1: 'Totaux en direct, qui distribue ensuite et ce qu’il manque à chacun',
      pitch2: 'Règles prêtes pour les dominos, la belote, le tarnib, la chkobba, le rami, la dame de pique, le minigolf et les soirées quiz, ou les vôtres',
      pitch3: 'Équipes, éliminations, points d’avance et total fixe par manche',
      pitch4: 'Revanches, feuille de score, graphique et qui gagne le plus à votre table',
      startFirst: 'Lancer une partie', trySample: 'Essayer avec des exemples', sampleLoaded: 'Exemples ajoutés',
      privacyNote: 'Tout reste sur cet appareil. Pas de compte, pas de suivi.',

      homeTitle: 'Vos parties', gamesN: { one: '{n} partie', other: '{n} parties' }, playersN: { one: '{n} joueur', other: '{n} joueurs' },
      playingNow: 'En cours', nothingPlaying: 'Aucune partie en cours. Lancez-en une quand vous passez à table.', finishedGames: 'Terminées',
      kindFilter: 'Jeu', allKinds: 'Tous les jeux', showAllN: { one: 'Afficher {n} partie', other: 'Afficher les {n} parties' },
      andMore: { one: '+{n} autre', other: '+{n} autres' }, wonBy: 'Gagnée par {name}', finished: 'Terminée',
      todayAt: 'Aujourd’hui {time}', yesterdayAt: 'Hier {time}',

      preset_dominoes: 'Dominos (101)', preset_dominoes151: 'Dominos (151)', preset_belote: 'Belote', preset_tarneeb: 'Tarnib',
      preset_chkobba: 'Chkobba', preset_rummy: 'Rami', preset_hearts: 'Dame de pique', preset_minigolf: 'Minigolf', preset_quiz: 'Soirée quiz', preset_custom: 'Autre jeu',
      rule_targetHigh: 'Le premier à {n}', rule_targetLow: 'Fin à {n}, le moins de points gagne', rule_elim: 'Éliminé à {n}, le dernier en jeu gagne',
      rule_roundsHigh: { one: 'Le plus de points après {n} manche', other: 'Le plus de points après {n} manches' },
      rule_roundsLow: { one: 'Le moins de points après {n} manche', other: 'Le moins de points après {n} manches' },
      rule_freeHigh: 'Partie libre, le plus de points gagne', rule_freeLow: 'Partie libre, le moins de points gagne',
      mode_high: 'Le plus de points', mode_low: 'Le moins de points',
      ends_target: 'Quand quelqu’un atteint un score', ends_rounds: 'Après un nombre de manches', ends_elimination: 'Élimination : au-delà de la limite, on sort', ends_free: 'Quand on le décide',
      entry_each: 'Saisir chaque score', entry_winner: 'Choisir le gagnant de la manche',

      newHint: 'Choisissez le jeu, ajoutez les joueurs dans l’ordre des places, et c’est parti.',
      stepGame: 'Jeu', stepPlayers: 'Joueurs', stepRules: 'Règles', stepStart: 'Départ',
      addPlayer: 'Ajouter un joueur', addPlayerPh: 'Tapez un nom puis Entrée', tapToAdd: 'Touchez pour ajouter :',
      seatHint: 'Dans l’ordre des places : la donne tourne dans cet ordre.', noPlayersYet: 'Pas encore de joueurs.',
      moveUp: 'Monter {name}', moveDown: 'Descendre {name}', removeFromGame: 'Retirer {name} de cette partie',
      playTeams: 'Jouer en équipes', teamCount: 'Équipes', team: 'Équipe', teamN: 'Équipe {n}', teamNameN: 'Nom de l’équipe {n}', shuffleTeams: 'Mélanger les équipes', teamsShuffled: 'Équipes mélangées',
      whoWins: 'Qui gagne', endsWhen: 'La partie se termine', playTo: 'Jouer jusqu’à', stopAt: 'Arrêter quand quelqu’un atteint', outAt: 'Éliminé à',
      howManyRounds: 'Manches', scoring: 'Saisie des points', roundTotal: 'Points par manche', roundTotalHint: 'À deux équipes, saisir un score remplit l’autre.',
      countOthers: 'Le gagnant marque ce que les autres ont encore en main (dominos)',
      headStarts: 'Points d’avance', headStartsHint: 'Donnez quelques points à un joueur plus jeune ou débutant avant la première manche.',
      firstDealer: 'Premier à distribuer', pickRandom: 'Au hasard', gameTitle: 'Nom (facultatif)', startGame: 'Commencer la partie',
      err_needPlayers: 'Ajoutez au moins un joueur.', err_tooMany: 'C’est trop de joueurs pour une partie.', err_needTwo: 'Une partie à élimination demande au moins deux joueurs.',
      err_needName: 'Chaque joueur et chaque équipe doit avoir un nom.', err_sameName: 'Deux joueurs ou équipes ont le même nom.', err_emptyTeam: 'Une des équipes n’a aucun joueur.',
      err_badStart: 'Un des points d’avance n’est pas un nombre.', err_twice: 'Quelqu’un est deux fois dans la partie.', err_badTarget: 'Le score à atteindre doit être un nombre supérieur à 0.',
      err_badRounds: 'Le nombre de manches doit être un entier de 1 à 200.', err_badRoundTotal: 'Les points par manche doivent être un nombre supérieur à 0.',
      err_needAtLeast: { one: 'Ce jeu demande au moins {n} joueur ou équipe.', other: 'Ce jeu demande au moins {n} joueurs ou équipes.' },
      err_pickWinner: 'Choisissez le gagnant de la manche.', err_badScore: 'Un des scores n’est pas un nombre.', err_emptyRound: 'Saisissez au moins un score.',
      dealsFirst: '{name} distribue en premier.',

      backToGames: 'Toutes les parties', gameGone: 'Cette partie n’existe plus.',
      roundN: 'Manche {n}', roundsN: { one: '{n} manche', other: '{n} manches' },
      bigView: 'Grands chiffres pour la table', shareScores: 'Partager les scores', moreActions: 'Plus',
      dealsNow: '{name} distribue', roundsToGo: { one: 'Encore {n} manche', other: 'Encore {n} manches' },
      paceLeft: { one: 'Environ {n} manche de plus à ce rythme', other: 'Environ {n} manches de plus à ce rythme' }, screenOn: 'L’écran reste allumé',
      tieAtTop: 'Égalité en tête ({names}) : jouez une manche de plus.',
      rankN: '{n}e place', needsN: 'Il manque {n}', roomN: '{n} avant la limite', reached: 'Atteint', behindN: '{n} de retard', outAfter: 'Éliminé après la manche {n}',
      movedUp: 'Remonte', movedDown: 'Recule',
      whoWonRound: 'Qui a gagné cette manche ?', othersHold: 'Combien chacun des autres a-t-il encore en main ?', scoresThisRound: '{name} marque {n} sur cette manche',
      pointsFor: 'Points pour {name}', typeEachInstead: 'Saisir chaque score', pickWinnerInstead: 'Choisir le gagnant',
      flipSign: 'Passer le score de {name} en négatif ou positif', roundTotalOn: 'Chaque manche partage {n} points : saisissez une équipe, l’autre se remplit.',
      roundNote: 'Note pour cette manche', roundNotePh: 'Note (facultatif)', saveRound: 'Enregistrer la manche', roundSaved: 'Manche {n} enregistrée',
      winsTitle: '{name} gagne !', sharedWin: 'Victoire partagée : {names}', noWinner: 'Partie terminée', cameBack: 'remontée de {n} points', keepPlaying: 'Continuer',
      rematch: 'Revanche', rematchStarted: 'Revanche lancée.', newWithChanges: 'Nouvelle partie, mêmes joueurs',
      scoreSheet: 'Feuille de score', headStartShort: 'Départ', total: 'Total', dealtBy: 'Donne de {name}', editRoundN: 'Modifier la manche {n}',
      chartTitle: 'L’évolution des totaux', targetLine: 'Objectif {n}',
      deleteRound: 'Supprimer la manche', roundChanged: 'Manche {n} modifiée', roundDeleted: 'Manche {n} supprimée',
      finishNow: 'Terminer la partie maintenant', renameGame: 'Renommer', deleteGame: 'Supprimer la partie', deleteGameQ: 'Supprimer « {name} » ?',
      deleteGameHint: 'Ses manches partent aussi. Vous pourrez annuler juste après.', gameDeleted: 'Partie supprimée', gameFinished: 'Partie terminée', gameReopened: 'Partie rouverte',
      outShort: 'éliminé', copied: 'Copié', copyFailed: 'Impossible de copier',
      minutesN: { one: '{n} minute', other: '{n} minutes' }, hoursN: { one: '{n} heure', other: '{n} heures' }, hoursMinutes: '{h} h {m} min',

      statsTitle: 'Stats', statsHint: 'Qui gagne le plus à votre table, d’après les parties terminées.', statsEmpty: 'Terminez une partie et les stats s’affichent ici.',
      managePlayers: 'Joueurs', tileGames: 'parties terminées', tileRounds: 'manches jouées', tilePlayers: 'joueurs',
      leaderboard: 'Classement', player: 'Joueur', colPlayed: 'Jouées', colWins: 'Victoires', colRate: 'Taux', colStreak: 'Série', colBest: 'Meilleure série', percent: '{n} %',
      records: 'Records', recBestRound: 'Meilleure manche', recBestRoundText: '{name} a marqué {n}', recComeback: 'Plus belle remontée', recComebackText: '{name} est revenu de {n} points',
      recClosest: 'Fin la plus serrée', recClosestText: 'Gagnée de {n}', recLongest: 'Partie la plus longue',
      headToHead: 'Face à face', versus: 'contre', neverFaced: 'Ces deux-là n’ont pas encore joué l’un contre l’autre.',
      facedN: { one: '{n} partie l’un contre l’autre', other: '{n} parties l’un contre l’autre' }, drawsN: { one: '{n} partagée', other: '{n} partagées' },
      mostPlayed: 'Les plus jouées',
      colorOf: 'Couleur de {name}', nameOf: 'Nom de {name}', inGamesN: { one: 'dans {n} partie', other: 'dans {n} parties' }, removePlayer: 'Retirer {name}',
      playersHint: 'Renommer quelqu’un change aussi son nom dans les parties passées. Un joueur qui a déjà joué ne peut pas être retiré.', playerRemoved: '{name} retiré',

      toolsTitle: 'Outils de table', toolsHint: 'Dés, qui commence, minuteur de tour et pièce, pour n’importe quel jeu.',
      diceTitle: 'Dés', diceCount: 'Nombre de dés', diceReady: 'Prêt quand vous l’êtes', diceTotal: 'Total {n}', roll: 'Lancer', earlier: 'Avant :',
      whoStarts: 'Qui commence ?', pickSomeone: 'Tirer au sort', startsTitle: '{name} commence',
      turnTimer: 'Minuteur de tour', turnLength: 'Temps par tour', secondsShort: '{n} s', start: 'Démarrer', pause: 'Pause', resume: 'Reprendre', again: 'Encore', reset: 'Remettre à zéro', timeUp: 'Temps écoulé',
      coinTitle: 'Pile ou face', flipCoin: 'Lancer', coinHeads: 'Face', coinTails: 'Pile',

      theme: 'Thème', theme_system: 'Comme l’appareil', theme_light: 'Clair', theme_dark: 'Sombre',
      keepAwake: 'Garder l’écran allumé pendant une partie', keepAwakeHint: 'Si votre navigateur le permet.', sounds: 'Sons',
      yourData: 'Vos données', backup: 'Enregistrer une sauvegarde', restore: 'Restaurer une sauvegarde', exportCsv: 'Scores en CSV', eraseAll: 'Tout effacer',
      eraseQ: 'Effacer toutes les parties et tous les joueurs ?', eraseHint: 'Scorely est vidé sur cet appareil. Vous pourrez annuler juste après, mais faites une sauvegarde si vous risquez d’en avoir besoin.', erased: 'Tout est effacé',
      restored: { one: 'Sauvegarde restaurée : {n} partie', other: 'Sauvegarde restaurée : {n} parties' }, restoreBad: 'Ce fichier n’est pas une sauvegarde Scorely.',
      shortcuts: 'Clavier', shortcutsList: 'N nouvelle partie · G parties · S stats · T outils · R lancer les dés · Z annuler · Échap fermer',
      csvDate: 'date', csvGame: 'partie', csvKind: 'jeu', csvRound: 'manche', csvSide: 'joueur ou équipe', csvPoints: 'points', csvTotal: 'total', csvWon: 'gagné'
    },

    ar: {
      pageTitle: 'Scorely: حساب النقاط على الطاولة', tagline: 'حساب النقاط على الطاولة',
      skipLink: 'انتقل إلى المحتوى', sections: 'الأقسام', language: 'اللغة', toggleTheme: 'الوضع الفاتح أو الداكن', settings: 'الإعدادات',
      close: 'إغلاق', cancel: 'إلغاء', undo: 'تراجع', undone: 'تم التراجع', save: 'حفظ', saved: 'تم الحفظ', saveFailed: 'تعذّر الحفظ على هذا الجهاز',
      edit: 'تعديل', add: 'إضافة', back: 'رجوع', optional: 'اختياري',
      tabGames: 'الأدوار', tabStats: 'الإحصاءات', tabTools: 'أدوات الطاولة', newGame: 'لعبة جديدة',

      welcomeTitle: 'احسب النقاط بلا ورق',
      welcomeHint: 'دومينو بعد العشاء، بيلوت مع أبناء العم، غولف مصغّر في العطلة: يجمع Scorely كل جولة، ويقول من يوزّع، ويعلن الفائز.',
      pitch1: 'المجموع مباشرة، ومن يوزّع بعد ذلك، وما ينقص كل لاعب',
      pitch2: 'قواعد جاهزة للدومينو والبيلوت والطرنيب والشكبّة والرامي وهارتس والغولف المصغّر وسهرات الأسئلة، أو قواعدك',
      pitch3: 'فرق، وإقصاء، ونقاط تقدّم، ومجموع ثابت لكل جولة',
      pitch4: 'ثأر، وورقة نقاط، ورسم بياني، ومن يفوز أكثر على طاولتك',
      startFirst: 'ابدأ لعبة', trySample: 'جرّب بأمثلة', sampleLoaded: 'أُضيفت الأمثلة',
      privacyNote: 'كل شيء يبقى على هذا الجهاز. بلا حساب ولا تتبّع.',

      homeTitle: 'ألعابك',
      gamesN: { zero: 'لا ألعاب', one: 'لعبة واحدة', two: 'لعبتان', few: '{n} ألعاب', many: '{n} لعبة', other: '{n} لعبة' },
      playersN: { zero: 'لا لاعبين', one: 'لاعب واحد', two: 'لاعبان', few: '{n} لاعبين', many: '{n} لاعبًا', other: '{n} لاعب' },
      playingNow: 'جارية الآن', nothingPlaying: 'لا توجد لعبة جارية. ابدأ واحدة حين تجلسون للعب.', finishedGames: 'منتهية',
      kindFilter: 'اللعبة', allKinds: 'كل الألعاب',
      showAllN: { zero: 'عرض {n} لعبة', one: 'عرض لعبة واحدة', two: 'عرض اللعبتين', few: 'عرض الألعاب الـ{n}', many: 'عرض الـ{n} لعبة', other: 'عرض الـ{n} لعبة' },
      andMore: { zero: '+{n}', one: '+واحد آخر', two: '+اثنان آخران', few: '+{n} آخرين', many: '+{n} آخرين', other: '+{n} آخرين' },
      wonBy: 'فاز بها {name}', finished: 'انتهت',
      todayAt: 'اليوم {time}', yesterdayAt: 'أمس {time}',

      preset_dominoes: 'دومينو (101)', preset_dominoes151: 'دومينو (151)', preset_belote: 'بيلوت', preset_tarneeb: 'طرنيب',
      preset_chkobba: 'شكبّة', preset_rummy: 'رامي', preset_hearts: 'هارتس', preset_minigolf: 'غولف مصغّر', preset_quiz: 'سهرة أسئلة', preset_custom: 'لعبة أخرى',
      rule_targetHigh: 'أوّل من يبلغ {n}', rule_targetLow: 'تنتهي عند {n}، والأقل نقاطًا يفوز', rule_elim: 'الخروج عند {n}، وآخر من يبقى يفوز',
      rule_roundsHigh: { zero: 'الأكثر نقاطًا بعد {n} جولة', one: 'الأكثر نقاطًا بعد جولة واحدة', two: 'الأكثر نقاطًا بعد جولتين', few: 'الأكثر نقاطًا بعد {n} جولات', many: 'الأكثر نقاطًا بعد {n} جولة', other: 'الأكثر نقاطًا بعد {n} جولة' },
      rule_roundsLow: { zero: 'الأقل نقاطًا بعد {n} جولة', one: 'الأقل نقاطًا بعد جولة واحدة', two: 'الأقل نقاطًا بعد جولتين', few: 'الأقل نقاطًا بعد {n} جولات', many: 'الأقل نقاطًا بعد {n} جولة', other: 'الأقل نقاطًا بعد {n} جولة' },
      rule_freeHigh: 'لعب حر، والأكثر نقاطًا يفوز', rule_freeLow: 'لعب حر، والأقل نقاطًا يفوز',
      mode_high: 'الأكثر نقاطًا', mode_low: 'الأقل نقاطًا',
      ends_target: 'حين يبلغ أحدهم نتيجة', ends_rounds: 'بعد عدد محدّد من الجولات', ends_elimination: 'إقصاء: من يتجاوز الحدّ يخرج', ends_free: 'حين نقرّر',
      entry_each: 'كتابة كل نتيجة', entry_winner: 'اختيار الفائز بالجولة',

      newHint: 'اختر اللعبة، وأضف اللاعبين بترتيب جلوسهم، وابدأ.',
      stepGame: 'اللعبة', stepPlayers: 'اللاعبون', stepRules: 'القواعد', stepStart: 'البداية',
      addPlayer: 'أضف لاعبًا', addPlayerPh: 'اكتب اسمًا ثم اضغط Enter', tapToAdd: 'المس للإضافة:',
      seatHint: 'بترتيب الجلوس: التوزيع يدور بهذا الترتيب.', noPlayersYet: 'لا لاعبين بعد.',
      moveUp: 'قدّم {name}', moveDown: 'أخّر {name}', removeFromGame: 'أخرج {name} من هذه اللعبة',
      playTeams: 'اللعب في فرق', teamCount: 'الفرق', team: 'الفريق', teamN: 'الفريق {n}', teamNameN: 'اسم الفريق {n}', shuffleTeams: 'خلط الفرق', teamsShuffled: 'خُلطت الفرق',
      whoWins: 'من يفوز', endsWhen: 'تنتهي اللعبة', playTo: 'اللعب حتى', stopAt: 'التوقّف حين يبلغ أحدهم', outAt: 'الخروج عند',
      howManyRounds: 'الجولات', scoring: 'تسجيل النقاط', roundTotal: 'نقاط كل جولة', roundTotalHint: 'مع فريقين، كتابة نتيجة واحد تملأ نتيجة الآخر.',
      countOthers: 'الفائز يأخذ ما بقي في أيدي الآخرين (دومينو)',
      headStarts: 'نقاط تقدّم', headStartsHint: 'امنح لاعبًا أصغر أو مبتدئًا بعض النقاط قبل الجولة الأولى.',
      firstDealer: 'أوّل من يوزّع', pickRandom: 'عشوائيًا', gameTitle: 'الاسم (اختياري)', startGame: 'ابدأ اللعبة',
      err_needPlayers: 'أضف لاعبًا واحدًا على الأقل.', err_tooMany: 'هذا عدد كبير من اللاعبين للعبة واحدة.', err_needTwo: 'لعبة الإقصاء تحتاج لاعبَين على الأقل.',
      err_needName: 'كل لاعب وكل فريق يحتاج اسمًا.', err_sameName: 'لاعبان أو فريقان لهما الاسم نفسه.', err_emptyTeam: 'أحد الفرق بلا لاعبين.',
      err_badStart: 'إحدى نقاط التقدّم ليست رقمًا.', err_twice: 'أحدهم موجود مرتين في اللعبة.', err_badTarget: 'النتيجة المطلوبة يجب أن تكون رقمًا أكبر من 0.',
      err_badRounds: 'عدد الجولات يجب أن يكون عددًا صحيحًا من 1 إلى 200.', err_badRoundTotal: 'نقاط كل جولة يجب أن تكون رقمًا أكبر من 0.',
      err_needAtLeast: { zero: 'هذه اللعبة تحتاج {n} لاعب أو فريق على الأقل.', one: 'هذه اللعبة تحتاج لاعبًا أو فريقًا واحدًا على الأقل.', two: 'هذه اللعبة تحتاج لاعبَين أو فريقَين على الأقل.', few: 'هذه اللعبة تحتاج {n} لاعبين أو فرق على الأقل.', many: 'هذه اللعبة تحتاج {n} لاعبًا أو فريقًا على الأقل.', other: 'هذه اللعبة تحتاج {n} لاعب أو فريق على الأقل.' },
      err_pickWinner: 'اختر الفائز بالجولة.', err_badScore: 'إحدى النتائج ليست رقمًا.', err_emptyRound: 'اكتب نتيجة واحدة على الأقل.',
      dealsFirst: '{name} يوزّع أولًا.',

      backToGames: 'كل الألعاب', gameGone: 'هذه اللعبة لم تعد موجودة.',
      roundN: 'الجولة {n}',
      roundsN: { zero: '{n} جولة', one: 'جولة واحدة', two: 'جولتان', few: '{n} جولات', many: '{n} جولة', other: '{n} جولة' },
      bigView: 'أرقام كبيرة للطاولة', shareScores: 'مشاركة النتائج', moreActions: 'المزيد',
      dealsNow: '{name} يوزّع',
      roundsToGo: { zero: 'لا جولات متبقية', one: 'بقيت جولة واحدة', two: 'بقيت جولتان', few: 'بقيت {n} جولات', many: 'بقيت {n} جولة', other: 'بقيت {n} جولة' },
      paceLeft: { zero: 'بهذا النسق، {n} جولة تقريبًا', one: 'بهذا النسق، جولة واحدة تقريبًا', two: 'بهذا النسق، جولتان تقريبًا', few: 'بهذا النسق، {n} جولات تقريبًا', many: 'بهذا النسق، {n} جولة تقريبًا', other: 'بهذا النسق، {n} جولة تقريبًا' },
      screenOn: 'الشاشة تبقى مضاءة',
      tieAtTop: 'تعادل في الصدارة ({names}): العبوا جولة أخرى.',
      rankN: 'المركز {n}', needsN: 'ينقصه {n}', roomN: '{n} قبل الحدّ', reached: 'بلغ الهدف', behindN: 'متأخر بـ{n}', outAfter: 'خرج بعد الجولة {n}',
      movedUp: 'تقدّم', movedDown: 'تراجع',
      whoWonRound: 'من فاز بهذه الجولة؟', othersHold: 'كم بقي في يد كل واحد من الآخرين؟', scoresThisRound: '{name} يسجّل {n} في هذه الجولة',
      pointsFor: 'نقاط {name}', typeEachInstead: 'كتابة كل نتيجة بدلًا من ذلك', pickWinnerInstead: 'اختيار الفائز بدلًا من ذلك',
      flipSign: 'اجعل نتيجة {name} سالبة أو موجبة', roundTotalOn: 'كل جولة تتقاسم {n} نقطة: اكتب نتيجة فريق ويمتلئ الآخر.',
      roundNote: 'ملاحظة لهذه الجولة', roundNotePh: 'ملاحظة (اختياري)', saveRound: 'حفظ الجولة', roundSaved: 'حُفظت الجولة {n}',
      winsTitle: '{name} يفوز!', sharedWin: 'فوز مشترك: {names}', noWinner: 'انتهت اللعبة', cameBack: 'عاد من تأخّر بـ{n}', keepPlaying: 'مواصلة اللعب',
      rematch: 'ثأر', rematchStarted: 'بدأ الثأر.', newWithChanges: 'لعبة جديدة باللاعبين أنفسهم',
      scoreSheet: 'ورقة النقاط', headStartShort: 'البداية', total: 'المجموع', dealtBy: 'وزّع {name}', editRoundN: 'تعديل الجولة {n}',
      chartTitle: 'كيف تغيّر المجموع', targetLine: 'الهدف {n}',
      deleteRound: 'حذف الجولة', roundChanged: 'عُدّلت الجولة {n}', roundDeleted: 'حُذفت الجولة {n}',
      finishNow: 'إنهاء اللعبة الآن', renameGame: 'إعادة التسمية', deleteGame: 'حذف اللعبة', deleteGameQ: 'حذف «{name}»؟',
      deleteGameHint: 'تُحذف جولاتها أيضًا. يمكنك التراجع مباشرة بعد ذلك.', gameDeleted: 'حُذفت اللعبة', gameFinished: 'انتهت اللعبة', gameReopened: 'فُتحت اللعبة من جديد',
      outShort: 'خرج', copied: 'نُسخ', copyFailed: 'تعذّر النسخ',
      minutesN: { zero: '{n} دقيقة', one: 'دقيقة واحدة', two: 'دقيقتان', few: '{n} دقائق', many: '{n} دقيقة', other: '{n} دقيقة' },
      hoursN: { zero: '{n} ساعة', one: 'ساعة واحدة', two: 'ساعتان', few: '{n} ساعات', many: '{n} ساعة', other: '{n} ساعة' },
      hoursMinutes: '{h} س {m} د',

      statsTitle: 'الإحصاءات', statsHint: 'من يفوز أكثر على طاولتك، من الألعاب المنتهية.', statsEmpty: 'أنهِ لعبة وستظهر الإحصاءات هنا.',
      managePlayers: 'اللاعبون', tileGames: 'ألعاب منتهية', tileRounds: 'جولات لُعبت', tilePlayers: 'لاعبون',
      leaderboard: 'الترتيب', player: 'اللاعب', colPlayed: 'لعب', colWins: 'فوز', colRate: 'نسبة الفوز', colStreak: 'السلسلة', colBest: 'أفضل سلسلة', percent: '{n}٪',
      records: 'الأرقام القياسية', recBestRound: 'أفضل جولة', recBestRoundText: '{name} سجّل {n}', recComeback: 'أكبر عودة', recComebackText: '{name} عاد من تأخّر بـ{n}',
      recClosest: 'أقرب نهاية', recClosestText: 'فوز بفارق {n}', recLongest: 'أطول لعبة',
      headToHead: 'وجهًا لوجه', versus: 'ضد', neverFaced: 'لم يلعب هذان ضد بعضهما بعد.',
      facedN: { zero: '{n} لعبة ضد بعضهما', one: 'لعبة واحدة ضد بعضهما', two: 'لعبتان ضد بعضهما', few: '{n} ألعاب ضد بعضهما', many: '{n} لعبة ضد بعضهما', other: '{n} لعبة ضد بعضهما' },
      drawsN: { zero: '{n} مشتركة', one: 'واحدة مشتركة', two: 'اثنتان مشتركتان', few: '{n} مشتركة', many: '{n} مشتركة', other: '{n} مشتركة' },
      mostPlayed: 'الأكثر لعبًا',
      colorOf: 'لون {name}', nameOf: 'اسم {name}',
      inGamesN: { zero: 'في {n} لعبة', one: 'في لعبة واحدة', two: 'في لعبتين', few: 'في {n} ألعاب', many: 'في {n} لعبة', other: 'في {n} لعبة' },
      removePlayer: 'إزالة {name}',
      playersHint: 'تغيير اسم لاعب يغيّره في الألعاب السابقة أيضًا. لا يمكن إزالة لاعب سبق له اللعب.', playerRemoved: 'أُزيل {name}',

      toolsTitle: 'أدوات الطاولة', toolsHint: 'نرد، ومن يبدأ، ومؤقّت الدور، وقطعة نقود، لأي لعبة.',
      diceTitle: 'النرد', diceCount: 'عدد أحجار النرد', diceReady: 'جاهز متى شئت', diceTotal: 'المجموع {n}', roll: 'ارمِ', earlier: 'قبل ذلك:',
      whoStarts: 'من يبدأ؟', pickSomeone: 'اختر أحدًا', startsTitle: '{name} يبدأ',
      turnTimer: 'مؤقّت الدور', turnLength: 'وقت كل دور', secondsShort: '{n} ث', start: 'ابدأ', pause: 'إيقاف مؤقت', resume: 'استئناف', again: 'مرة أخرى', reset: 'إعادة', timeUp: 'انتهى الوقت',
      coinTitle: 'قطعة نقود', flipCoin: 'اقلب', coinHeads: 'وجه', coinTails: 'ظهر',

      theme: 'المظهر', theme_system: 'مثل الجهاز', theme_light: 'فاتح', theme_dark: 'داكن',
      keepAwake: 'إبقاء الشاشة مضاءة أثناء اللعب', keepAwakeHint: 'إن سمح المتصفح بذلك.', sounds: 'الأصوات',
      yourData: 'بياناتك', backup: 'حفظ نسخة احتياطية', restore: 'استعادة نسخة احتياطية', exportCsv: 'النتائج بصيغة CSV', eraseAll: 'مسح كل شيء',
      eraseQ: 'مسح كل الألعاب وكل اللاعبين؟', eraseHint: 'سيُفرَّغ Scorely على هذا الجهاز. يمكنك التراجع مباشرة بعد ذلك، لكن احفظ نسخة احتياطية إن كنت قد تحتاجها.', erased: 'مُسح كل شيء',
      restored: { zero: 'استُعيدت النسخة: {n} لعبة', one: 'استُعيدت النسخة: لعبة واحدة', two: 'استُعيدت النسخة: لعبتان', few: 'استُعيدت النسخة: {n} ألعاب', many: 'استُعيدت النسخة: {n} لعبة', other: 'استُعيدت النسخة: {n} لعبة' },
      restoreBad: 'هذا الملف ليس نسخة احتياطية من Scorely.',
      shortcuts: 'لوحة المفاتيح', shortcutsList: 'N لعبة جديدة · G الألعاب · S الإحصاءات · T الأدوات · R رمي النرد · Z تراجع · Esc إغلاق',
      csvDate: 'التاريخ', csvGame: 'اللعبة', csvKind: 'النوع', csvRound: 'الجولة', csvSide: 'اللاعب أو الفريق', csvPoints: 'النقاط', csvTotal: 'المجموع', csvWon: 'فاز'
    }
  };

  // Names used by "Try with examples", so the examples read naturally in each language.
  var SAMPLE = {
    en: { players: ['Sam', 'Nora', 'Adam', 'Lea', 'Yanis'], team1: 'Us', team2: 'Them', tonight: 'Friday night' },
    fr: { players: ['Karim', 'Inès', 'Lucas', 'Sarah', 'Mehdi'], team1: 'Nous', team2: 'Eux', tonight: 'Vendredi soir' },
    ar: { players: ['أمين', 'ليلى', 'ياسين', 'سارة', 'مهدي'], team1: 'نحن', team2: 'هم', tonight: 'سهرة الجمعة' }
  };

  var rules = {};
  function pluralForm(lang, n) {
    var loc = (LANGS[lang] || LANGS.en).locale;
    if (!rules[loc]) {
      try { rules[loc] = new Intl.PluralRules(loc); } catch (e) { rules[loc] = { select: function (x) { return x === 1 ? 'one' : 'other'; } }; }
    }
    return rules[loc].select(n);
  }

  function t(lang, key, vars) {
    var table = STRINGS[lang] || STRINGS.en;
    var v = key in table ? table[key] : STRINGS.en[key];
    if (v === undefined) return key;
    if (typeof v === 'object') {
      var n = vars && typeof vars.n === 'number' ? vars.n : 0;
      v = v[pluralForm(lang in STRINGS ? lang : 'en', n)] || v.other;
    }
    if (vars) v = v.replace(/\{(\w+)\}/g, function (m, k) { return k in vars ? vars[k] : m; });
    return v;
  }

  function detect(list) {
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i] || '').slice(0, 2).toLowerCase();
      if (LANGS[code]) return code;
    }
    return 'en';
  }

  function sample(lang) { var s = SAMPLE[lang] || SAMPLE.en; return { players: s.players.slice(), team1: s.team1, team2: s.team2, tonight: s.tonight }; }

  return { LANGS: LANGS, STRINGS: STRINGS, t: t, detect: detect, sample: sample };
});
