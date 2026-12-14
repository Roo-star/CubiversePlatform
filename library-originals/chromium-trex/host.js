// The browser normally injects these localized messages into its offline page.
const dinoStrings = {
  dinoGameA11yAriaLabel:'Dino Game', dinoGameA11yDescription:'Jump over obstacles.',
  dinoGameA11yGameOver:'Game over. Score: $1.', dinoGameA11yHighScore:'High score: $1.',
  dinoGameA11yJump:'Jump', dinoGameA11yStartGame:'Game started.', dinoGameA11ySpeedToggle:'Start slower'
};
const loadTimeData = {valueExists:key=>Object.hasOwn(dinoStrings,key),getString:key=>dinoStrings[key],getValue:key=>dinoStrings[key]};
