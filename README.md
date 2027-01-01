# Glossolalia

Science-backed, ad-free, open-source, human-translated.

**[Play Glossolalia at glossolalia.app](https://glossolalia.app)**

Glossolalia is a language learning game that runs in your browser. Spanish is the first language.
It's still being built, so for now the site asks for a password.

## Before you look through the code

We recommend playing the game first. You're absolutely welcome to look through the code, but you may
risk losing some of the magic of Polyglossia.

## Finding your way around

The whole game is in [`web/`](web/), written in TypeScript and React.

| Folder | What's in it |
| --- | --- |
| [`web/content/`](web/content/) | Words, sentences and the text players see (the biggest spoilers) |
| [`web/engine/`](web/engine/) | The rules of the game |
| [`web/screens/`](web/screens/) | What players see |
| [`web/art/`](web/art/) | Drawings |
| [`web/sound/`](web/sound/) | Sounds |
| [`web/save/`](web/save/) | Saving and loading progress, which stays in the player's browser |
| [`web/tests/`](web/tests/) | Tests |

[`web/README.md`](web/README.md) goes into more detail, spoilers included.

## Running it on your computer

You need [Node](https://nodejs.org) 22.12 or newer.

```sh
git clone https://github.com/BranPap/glossolalia.git
cd glossolalia/web
npm install
npm run dev
```

Then open the address it prints, usually `http://localhost:5173/play/`.

## License

The code is under the [GNU General Public License v3.0](LICENSE). The fonts and emoji pictures have
[their own licenses](web/public/licenses/).
