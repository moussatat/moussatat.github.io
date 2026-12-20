/* Page "Python avec Alien" : grille 15 × 15, réponse de l'élève et correction pas à pas.
   Les données viennent de alien_macros.py (attribut data-alien). */
(() => {
    const LETTRES = 'ABCDEFGHIJKLMNO', C = 30, CLE = 'alien-reussis';
    const nomCase = (x, y) => Math.max(Math.abs(x), Math.abs(y)) > 7 ? 'hors de la grille' : LETTRES[7 - y] + (x + 8);
    const px = (x) => (x + 7) * C, py = (y) => (7 - y) * C;

    const reussis = () => { try { return JSON.parse(localStorage.getItem(CLE)) || []; } catch (e) { return []; } };
    const noter = (liste) => { try { localStorage.setItem(CLE, JSON.stringify(liste)); } catch (e) { /* tant pis */ } };

    /* ---------- dessin ---------- */
    const ALIEN = (x, y) => `<g class="alien-perso" transform="translate(${px(x) + 15} ${py(y) + 15})">
        <path d="M-5 4h10l1 9h-4l-1-3h-2l-1 3h-4z"/><circle cy="-3" r="9"/>
        <circle class="oeil" cx="-3" cy="-2" r="1.6"/><circle class="oeil" cx="3" cy="-2" r="1.6"/></g>`;

    const FOND = (() => {
        let s = '';
        for (let y = 7; y >= -7; y--) for (let x = -7; x <= 7; x++) {
            const fort = [-7, 0, 7].includes(x) || [-7, 0, 7].includes(y);
            s += `<rect class="${fort ? 'fort' : ''}" data-case="${nomCase(x, y)}" x="${px(x)}" y="${py(y)}" width="${C}" height="${C}"/>`
                + `<text x="${px(x) + 15}" y="${py(y) + 18.5}">${nomCase(x, y)}</text>`;
        }
        return s;
    })();

    /* etapes : liste de [x, y] ; `numeros` affiche le numéro de chaque étape */
    function grille(etapes, { numeros = true, choix = null, etat = '', titre = 'Grille' } = {}) {
        const pts = etapes.map(([x, y]) => `${px(x) + 15},${py(y) + 15}`).join(' ');
        let s = `<svg class="alien-grille" viewBox="-1 -1 452 452" role="img" aria-label="${titre}">${FOND}`;
        const fin = etapes[etapes.length - 1], alien = ALIEN(fin[0], fin[1]);
        if (etapes.length === 1) s += alien;
        if (etapes.length > 1) {
            s += `<polyline class="halo" points="${pts}"/><polyline class="trace" points="${pts}"/>` + alien;
            if (numeros) {
                const visites = new Map();
                etapes.forEach(([x, y], i) => visites.set(`${x},${y}`, [...(visites.get(`${x},${y}`) || []), i + 1]));
                for (const [cle, n] of visites) {
                    const [x, y] = cle.split(',').map(Number), t = n.length > 2 ? `${n[0]}…${n[n.length - 1]}` : n.join('·');
                    const l = Math.max(12, 5.6 * t.length + 5);
                    s += `<g class="etape"><rect x="${px(x) + 29 - l}" y="${py(y) + 18}" width="${l}" height="11" rx="5"/>`
                        + `<text x="${px(x) + 29 - l / 2}" y="${py(y) + 26.5}">${t}</text></g>`;
                }
            }
        }
        if (choix) {
            const x = +choix.slice(1) - 8, y = 7 - LETTRES.indexOf(choix[0]);
            s += `<rect class="choix ${etat}" x="${px(x) + 1.5}" y="${py(y) + 1.5}" width="27" height="27" rx="3"/>`;
        }
        return s + '</svg>';
    }

    /* ---------- un script à lire ---------- */
    function installer(bloc) {
        if (bloc.dataset.pret) return;
        bloc.dataset.pret = 1;
        const { nom, etapes } = JSON.parse(bloc.dataset.alien), jeu = bloc.querySelector('.alien-jeu');
        const lignes = bloc.querySelectorAll('.alien-ligne'), fin = etapes[etapes.length - 1], bonne = nomCase(fin[0], fin[1]);
        jeu.innerHTML = `<div class="zone"></div>
            <form class="alien-barre"><label>Case d'arrivée <input maxlength="3" size="4" placeholder="H8" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
            <button class="md-button md-button--primary">Valider</button><button type="button" class="md-button corr">Correction</button></form>
            <p class="alien-message" role="status">Clique sur la case où l'alien s'arrête.</p>
            <div class="alien-pas" hidden><button type="button" class="md-button" data-pas="-1" aria-label="Étape précédente">◀</button>
            <input type="range" min="1" max="${etapes.length}" aria-label="Étape"><button type="button" class="md-button" data-pas="1" aria-label="Étape suivante">▶</button></div>`;
        const zone = jeu.querySelector('.zone'), champ = jeu.querySelector('form input'), msg = jeu.querySelector('.alien-message');
        const pas = jeu.querySelector('.alien-pas'), curseur = pas.querySelector('input');
        let corrige = false;

        const dessiner = (etat = '') => {
            const c = /^[A-O]([1-9]|1[0-5])$/.test(champ.value) ? champ.value : null;
            zone.innerHTML = grille([[0, 0]], { choix: c, etat, titre: `Grille du script ${nom}` });
        };
        const dire = (texte, etat = '') => { msg.textContent = texte; msg.className = 'alien-message ' + etat; };
        const montrer = (k) => {
            curseur.value = k;
            const [x, y, ligne, variables] = etapes[k - 1];
            zone.innerHTML = grille(etapes.slice(0, k), { titre: `Correction du script ${nom}` });
            lignes.forEach((l, i) => l.classList.toggle('active', i + 1 === ligne));
            dire(k === 1 ? 'Étape 1 : départ en H8.' : `Étape ${k} : ligne ${ligne}, l'alien va en ${nomCase(x, y)}.${variables ? ` (${variables})` : ''}${k === etapes.length ? ` Arrivée en ${bonne}.` : ''}`);
            pas.querySelector('[data-pas="-1"]').disabled = k === 1;
            pas.querySelector('[data-pas="1"]').disabled = k === etapes.length;
        };
        const cacher = () => { corrige = false; pas.hidden = true; lignes.forEach((l) => l.classList.remove('active')); };

        zone.addEventListener('click', (e) => {
            const c = e.target.closest('[data-case]');
            if (!c || corrige) return;
            champ.value = c.dataset.case; dessiner(); dire(`Case choisie : ${champ.value}. Valide ta réponse.`);
        });
        champ.addEventListener('input', () => { champ.value = champ.value.toUpperCase().trim(); cacher(); dessiner(); dire(''); });
        jeu.querySelector('form').addEventListener('submit', (e) => {
            e.preventDefault(); cacher();
            if (!/^[A-O]([1-9]|1[0-5])$/.test(champ.value)) { dessiner(); dire('Choisis une case de la grille, de A1 à O15.', 'faux'); return; }
            const ok = champ.value === bonne;
            dessiner(ok ? 'juste' : 'faux');
            dire(ok ? `Bravo, l'alien s'arrête bien en ${bonne} !` : `Non, l'alien ne s'arrête pas en ${champ.value}. Relis le script ligne par ligne.`, ok ? 'juste' : 'faux');
            if (ok && !reussis().includes(nom)) { noter([...reussis(), nom]); bilans(); }
        });
        jeu.querySelector('.corr').addEventListener('click', () => { corrige = true; pas.hidden = false; montrer(etapes.length); });
        curseur.addEventListener('input', () => montrer(+curseur.value));
        pas.addEventListener('click', (e) => { const d = e.target.dataset.pas; if (d) montrer(Math.min(etapes.length, Math.max(1, +curseur.value + +d))); });
        dessiner();
    }

    /* ---------- progression ---------- */
    function bilans() {
        const ok = reussis();
        document.querySelectorAll('.alien-script').forEach((d) => d.classList.toggle('reussi', ok.includes(JSON.parse(d.dataset.alien).nom)));
        document.querySelectorAll('.alien-bilan').forEach((p) => {
            const a = +p.dataset.debut, b = +p.dataset.fin, dedans = (n) => +n >= a && +n <= b, n = ok.filter(dedans).length;
            p.textContent = `Scripts réussis : ${n} / ${b - a + 1} `;
            if (!n) return;
            const btn = document.createElement('button');
            btn.type = 'button'; btn.textContent = 'Remettre à zéro';
            btn.onclick = () => { noter(reussis().filter((x) => !dedans(x))); bilans(); };
            p.append(btn);
        });
    }

    /* ---------- écriture de scripts : appelé depuis les fichiers ecrire_*.py ---------- */
    const lire = (texte) => texte.split(' ').map((p) => p.split(',').map(Number));
    window.alienMontrer = (nom, texte) => {
        const el = document.getElementById('alien-' + nom), etapes = lire(texte);
        const sortie = etapes.findIndex(([x, y]) => nomCase(x, y).length > 3);
        el.innerHTML = grille(sortie < 0 ? etapes : etapes.slice(0, sortie), { titre: 'Ton parcours' })
            + (sortie < 0 ? '' : `<p class="alien-message faux">L'alien sort de la grille à l'étape ${sortie + 1}.</p>`);
    };
    /* toutes les cases traversées : droite(2) puis droite(3) compte comme droite(5) */
    const traversees = (etapes) => etapes.slice(1).reduce((r, [x, y]) => {
        let [a, b] = r[r.length - 1];
        while (a !== x || b !== y) { a += Math.sign(x - a); b += Math.sign(y - b); r.push([a, b]); }
        return r;
    }, [etapes[0]]);
    window.alienVerifier = (nom, texte, code) => {
        const cible = JSON.parse([...document.querySelectorAll('.alien-cible')].find((c) => JSON.parse(c.dataset.alien).nom === nom).dataset.alien);
        const eleve = traversees(lire(texte)), but = traversees(cible.etapes);
        if (eleve.length === 1) return "L'alien n'a pas bougé.";
        const i = but.findIndex((p, k) => !eleve[k] || p[0] !== eleve[k][0] || p[1] !== eleve[k][1]);
        if (i >= eleve.length) return `Le début est bon, mais l'alien s'arrête trop tôt, en ${nomCase(...eleve[eleve.length - 1])}.`;
        if (i >= 0) return `Le parcours est bon jusqu'en ${nomCase(...but[i - 1])}, puis l'alien part dans la mauvaise direction ou s'arrête au mauvais endroit.`;
        if (eleve.length > but.length) return `L'alien devait s'arrêter en ${nomCase(...but[but.length - 1])}.`;
        if (lire(texte).join(' ') !== cible.etapes.map(([x, y]) => [x, y]).join(' ')) return "Le trajet est bon, mais l'alien doit s'arrêter sur chaque case numérotée, ni plus ni moins.";
        const n = code.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#')).length;
        return n > cible.lignes ? `Le parcours est bon, mais ton script a ${n} lignes : il en faut au plus ${cible.lignes}. Pense à une boucle.` : '';
    };

    function init() {
        document.querySelectorAll('.alien-script').forEach((d) => d.addEventListener('toggle', () => d.open && installer(d)));
        document.querySelectorAll('.alien-cible').forEach((d) => { d.innerHTML = grille(JSON.parse(d.dataset.alien).etapes, { titre: 'Parcours à obtenir' }); });
        document.querySelectorAll('.alien-resultat').forEach((d) => { d.innerHTML = grille([[0, 0]], { titre: 'Ton parcours' }); });
        bilans();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
