# Stick Figure Duel

A two-player fighting game for one keyboard, written in plain JavaScript on an HTML canvas. No dependencies and no build step. The fighters are still simple blocks, so art contributions are welcome.

![Two fighters and a bullet in flight](docs/screenshot.png)

## Play

Open `index.html` in a web browser. The controls panel appears when the game loads; select Close to dismiss it.

| | Player 1 | Player 2 |
|---|---|---|
| Move | W A S D | Arrow keys |
| Sword | F | K |
| Gun | G | L |

`R` reloads. Each player has 100 health and 6 bullets. A bullet does 10 damage and a sword hit does 20. The first to win 2 rounds wins the match. Click the game area to play again.

## Help wanted

- Smooth movement when both players hold keys at once
- Separate reload keys (`R` currently reloads both players)
- Draw real stick figures and add sound

See [CONTRIBUTING.md](CONTRIBUTING.md). Released under the [MIT License](LICENSE).
