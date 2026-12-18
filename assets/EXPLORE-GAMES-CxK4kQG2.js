const e=`# Explore Games selection

Explore Games features titles with observed player demand and independently released 2D originals with identifiable source. Browse by multiple genres per game. The 40 Portable Puzzles editions are archived from Explore. Their catalog IDs still resolve for prior Studio projects.

## Where we looked

| Source | What it tells us |
| --- | --- |
| [Poki Popular Games](https://poki.com/en/popular) and [Moto X3M](https://poki.com/en/g/moto-x3m) | Moto X3M appears among Poki's most popular bike games with more than four million upvotes. Penalty Shooters 2 is listed on the Popular Games page. Level Devil, Drive Mad and Stickman Hook are candidates for publisher distribution arrangements. |
| [CrazyGames 2D](https://www.crazygames.com/t/2d) | Recommends Moto X3M for 2D action and highlights bubble shooters and merge games. Its current list also includes hidden-object games and Spider Solitaire. |
| [LittleJS Arcade](https://github.com/KilledByAPixel/LittleJSArcade) | Author-published HTML5 games. Explore links to each credited edition and Studio requests its pinned source files. |
| [Hong Kong App Store free games](https://apps.apple.com/hk/iphone/charts/6014?chart=top-free) and [US 2025 year-end chart](https://apps.apple.com/us/iphone/room/6756363149) | Demand for merge, sorting, runner, rhythm and board games. The year-end list provides a stable reference alongside live charts. |
| [Google Play Games](https://play.google.com/store/games) and [Cut the Rope](https://play.google.com/store/apps/details?id=com.zeptolab.ctr.ads) | The original Android release records 100M+ installs. Geometry Dash Lite, Magic Tiles 3 and Merge Dragons! show demand for timing, rhythm and merge play. Only the install count for Cut the Rope is attributed to a specific title in our catalog. |
| [TapTap casual downloads](https://www.taptap.cn/top/download/casual?os=pc) and [active play](https://www.taptap.cn/top/played) | Offers examples of current demand for dress-up, management, rhythm and 2D action. The charts include Phigros and apparel or cooking games. Those signals informed genre coverage. |
| [Famobi published games](https://games.famobi.com/best-games) and [Moto X3M embed instructions](https://games.famobi.com/moto-x3m?technology=web) | Distributor game pages provide play URLs expressly for use on other websites and individual cover art. Published browser editions include Moto X3M, Cut the Rope and Penalty Shooters 2. Famobi's Best Games section is a distributor selection. |
| [itch.io](https://itch.io/games/platform-web), [js13kGames](https://js13kgames.com/games) and publishers' browser arcades | Playable releases, individual ratings or competition results when published, and links back to source. |

## How to read an entry

- **Interest.** Each record carries a source URL and a scope. Single-title ratings, competition placements and repository stars describe different kinds of attention. Collection downloads describe the anthology. A reference to a popular mechanic describes demand for that style of play. Only a published player or download figure is presented as such.
- **Categories.** Browse games by their source genre and related categories, including action, platform and running, sports, racing, card and board, puzzle, survival and simulation. Inclusion and ordering are independent of conversion effort and spatial mechanics.
- **Cover art.** Publisher-hosted additions show individual title artwork. LittleJS cards use the publisher’s per-game icons from its catalog. Existing source covers use bundled WebP or a game-specific online image. [LittleJS game metadata](https://github.com/KilledByAPixel/LittleJSArcade/blob/main/games.js) · [js13kGames archive](https://archive.js13kgames.com/)
- **Playable edition and source.** Play here opens the game inside Cubiverse. The ABA Games launchers use the bundled game and engine files, with optional sound and effects loaded separately. Passerby's Pac-Man has a credited source project and links to its original hosted player. Use in Studio attaches the selected game's source files before conversion. The 27 remaining player-only editions have no conversion button.
- **Commercial games.** Poki's site terms restrict redistribution of the materials Poki serves. Titles such as Subway Surfers, Temple Run 2, Level Devil and Retro Bowl need a distribution arrangement for Cubiverse or an independently licensed original web edition. [Poki website rules](https://poki.com/en/privacy/our-website-rules)

## Bundled Studio editions

The 15 Cubiverse Originals share one arcade page. Each Studio package contains the shared player, one game's JavaScript and a source notice. The importer checks the page digest before selecting the pinned line ranges. Each itch.io alternative retains its external player. Button Is Pet Cat and Town TD include their Godot settings and scripts. Unleashed includes only the Lua section of its PICO-8 cartridge and its license. [Town TD's author](https://micheekosga.itch.io/town-td) records the code license on itch.io.

To regenerate these 18 packages, place the three Git repositories in a directory under their original names (\`GMTK2020\`, \`Pico8-Unleashed\`, \`Town-TD\`). The commits in \`src/studio/itch-editions.js\` must be present. Run \`node scripts/sync-catalog-sources.mjs --studio-editions --itch-repos <directory>\` from the Cubiverse root, then \`npm run build\` and \`node scripts/check-catalog-sources.mjs --curated --allow-on-demand --check-dist\`.

## Publisher reference audit, 2026-12-09

The earlier requested list recorded 26 publisher pages. The Level Devil prompt audit showed that its conversion received a one-sentence rule summary, an empty entry and license, and an instruction to design a distinct game. Explore and the Studio picker now list games with original source records. Old publisher-only briefs stop before a new conversion request reaches the model. The [catalog CSV](../public/explore-games.csv) lists the active games and their source records.

| Release | Source and alternative edition findings |
| --- | --- |
| Temple Run, Stickman Hook | The specified releases are credited to Imangi Studios and Madbox. GitHub and fan sites include similarly named projects. The copies reviewed did not establish a developer release and a redistribution grant for the exact edition. [Temple Run](https://poki.com/zh/g/temple-run) · [Madbox](https://madbox.io/story/) |
| Master Chess, Ping Pong | Both developers offer commercial HTML5 licensing. [Code This Lab](https://codecanyon.net/item/master-chess-html5-board-game/19750123) · [MarketJS](https://www.marketjs.com/item/ping-pong/) |
| Maze: Path of Light, Level Devil | Infinity Games publishes a desktop edition. Unept identifies the original Level Devil prototype and links to its current releases. Neither finding supplied a JavaScript project for this catalog. [Infinity Games on Steam](https://store.steampowered.com/app/3795750/Maze_Path_of_Light/) · [Unept on itch.io](https://unept.itch.io/) |
| Longcat, Monster Match, Stacktris | Fancade credits the three games to Martin Magni. Its web documentation covers sharing published games via links. It does not provide JavaScript source for these editions. [Fancade Web](https://www.fancade.com/wiki/Fancade_Web) · [Longcat](https://www.fancade.com/wiki/Longcat) · [Monster Match](https://www.fancade.com/wiki/Monster_Match) · [Stacktris](https://www.fancade.com/wiki/Stacktris) |
| World's Hardest Game | The original archived release is a Flash game by Snubby Land. The submitted Poki link is the web play entry. [Flashpoint edition history](https://flashpointarchive.org/datahub/Game_indexes/The_World%27s_Hardest_Game) |
| Blocky Blast Puzzle, Sandtris | Poki identifies Blocky Blast Puzzle as a site exclusive. Sandtris remains linked to the A-Team release from the submitted list. [Blocky Blast Puzzle](https://poki.com/en/g/blocky-blast-puzzle) · [Sandtris](https://poki.com/zh/g/sandtris) |
| Arrow Slide Puzzle | Other browser portals show the same title and gameplay. There was no verified embed for the specified CrazyGames release or a redistributable JavaScript project. [CrazyGames](https://www.crazygames.com/game/arrow-slide-puzzle) · [Addicting Games](https://www.addictinggames.com/puzzle/arrow-slide-puzzle) · [Y8](https://www.y8.com/games/arrow_slide_puzzle) |
| Onet Master, Grid Brawl, Free The Key, Panda: Bubble Shooter, Oozy's Lab, Grapple Grip, Laser Maze - Puzzle, Tic Tac Toe Ultimate, Neon Challenge Legends, Basketball Line, Mosaic Puzzle Art, Chromagic, Cube Tower | Searches by the exact game title, credited studio and browser edition did not verify a redistributable original project or a publisher-provided embed for these titles. |

## Approved open-source projects

The \`Approved open source\` filter lists the 15 accepted projects under their own titles. Existing catalog editions of ONOFF, Pong and Tower Building keep their original source records. The other 12 show their upstream source and installation status until their browser package and asset licenses can be checked. Pending projects have no player or conversion entry. The approval list and project-specific packaging blockers are in [approved-open-source-games.js](../src/studio/approved-open-source-games.js).
`;export{e as default};
