// Parcours progressif Fractions & Décimaux fourni par l’utilisatrice.
// Adapté à Boss du CM1 : état, timer, profil et points restent ceux du jeu principal.

        /**
         * CONFIGURATION DES 6 NIVEAUX PROGRESSIFS (NOUVEAU PROGRAMME CYCLE 3 - BO 2025/2026)
         */
        const FRACTION_ADVENTURE_LEVELS = [
            {
                id: 1,
                title: "Niveau 1 : Fractions simples & > 1",
                grade: "CM1 (Périodes 1-2)",
                desc: "Lire, représenter et décomposer une fraction supérieure à 1 en entier + fraction inférieure à 1.",
                color: "sky",
                icon: "🍕"
            },
            {
                id: 2,
                title: "Niveau 2 : Droite graduée & Dixièmes/Centièmes",
                grade: "CM1 (Périodes 3-5)",
                desc: "Placer des fractions sur une droite graduée, relier fractions décimales et écriture à virgule (centièmes).",
                color: "teal",
                icon: "📏"
            },
            {
                id: 3,
                title: "Niveau 3 : Fraction d'une quantité & Calculs",
                grade: "CM2 (Fractions)",
                desc: "Calculer une fraction d'une quantité (ex: 2/3 de 12), additionner/soustraire des fractions et produit entier × fraction.",
                color: "indigo",
                icon: "🧮"
            },
            {
                id: 4,
                title: "Niveau 4 : Décimaux jusqu'aux millièmes",
                grade: "CM2 (Décimaux)",
                desc: "Écrire, décomposer jusqu'aux millièmes, comparer, intercaler et arrondir un nombre décimal à l'entier.",
                color: "purple",
                icon: "🔢"
            },
            {
                id: 5,
                title: "Niveau 5 : Calcul mental & × 10, 100, 1 000",
                grade: "CM2 / Début 6ème",
                desc: "Multiplier ou diviser un décimal par 10, 100 ou 1 000, et calculer mentalement sans retenue.",
                color: "amber",
                icon: "⚡"
            },
            {
                id: 6,
                title: "Niveau 6 : Défi 6ème (Dix-millièmes & × 0,1 / 0,5)",
                grade: "6ème (Fin Cycle 3)",
                desc: "Maîtriser jusqu'aux dix-millièmes, multiplier par 0,1 ou 0,5 et résoudre des égalités complexes.",
                color: "rose",
                icon: "🏆"
            }
        ];

        /**
         * ÉTAT DU JEU
         */
        let fractionAdventureState = {
            score: 0,
            streak: 0,
            unlockedLevel: 1,
            starsPerLevel: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
            currentLevel: 1,
            progressiveMode: false,
            questionIndex: 0, // 0 à 4 (5 questions par palier)
            palierCorrect: 0,
            palierPoints: 0,
            currentQuestion: null,
            answered: false
        };

        const FRACTION_ADVENTURE_QUESTIONS_PER_LEVEL = 5;

        // Helpers HTML pour afficher joliment les fractions
        function fractionAdventureFracHTML(num, den) {
            return `<span class="fraction"><span class="fraction-num">${num}</span><span class="fraction-den">${den}</span></span>`;
        }

        function fractionAdventureRandInt(min, max) {
            return Math.floor(Math.random() * (max - min + 1)) + min;
        }

        function fractionAdventureShuffle(array) {
            const arr = [...array];
            for (let i = arr.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            return arr;
        }

        /**
         * GARANTIT L'UNICITÉ STRICTE DES PROPOSITIONS DE QCM (Correction du bug de doublons)
         * @param {Object} correctOpt - { label: string, key: string }
         * @param {Array} distractorCandidates - Liste d'objets { label: string, key: string }
         * @param {number} count - Nombre total d'options souhaitées (défaut 4)
         */
        function fractionAdventureBuildUniqueOptions(correctOpt, distractorCandidates, count = 4) {
            const usedKeys = new Set([correctOpt.key]);
            const finalOptions = [{ label: correctOpt.label, correct: true }];

            for (const cand of distractorCandidates) {
                if (finalOptions.length >= count) break;
                if (cand && cand.key && !usedKeys.has(cand.key)) {
                    usedKeys.add(cand.key);
                    finalOptions.push({ label: cand.label, correct: false });
                }
            }
            return fractionAdventureShuffle(finalOptions);
        }

        /**
         * GÉNÉRATEUR DE QUESTIONS PAR NIVEAU DE DIFFICULTÉ (ALIGNÉ NOUVEAU PROGRAMME)
         */
        function fractionAdventureGenerateQuestion(levelId) {
            switch (levelId) {
                case 1: return fractionAdventureGenLevel1();
                case 2: return fractionAdventureGenLevel2();
                case 3: return fractionAdventureGenLevel3();
                case 4: return fractionAdventureGenLevel4();
                case 5: return fractionAdventureGenLevel5();
                case 6: return fractionAdventureGenLevel6();
                default: return fractionAdventureGenLevel1();
            }
        }

        // --- NIVEAU 1 (CM1 Périodes 1-2) : Partages simples & Décomposition fraction > 1 ---
        function fractionAdventureGenLevel1() {
            const type = fractionAdventureRandInt(1, 2);
            if (type === 1) {
                const dens = [2, 3, 4, 5, 6, 8];
                const den = dens[fractionAdventureRandInt(0, dens.length - 1)];
                const num = fractionAdventureRandInt(1, den - 1);
                const isCircle = Math.random() > 0.5;
                const visual = isCircle ? fractionAdventureCreatePieSVG(num, den, '#0ea5e9') : fractionAdventureCreateBarSVG(num, den, '#0ea5e9');

                const correct = { label: fractionAdventureFracHTML(num, den), key: `${num}/${den}` };
                const candidates = [
                    { label: fractionAdventureFracHTML(den, num), key: `${den}/${num}` },
                    { label: fractionAdventureFracHTML(num, den - num), key: `${num}/${den - num}` },
                    { label: fractionAdventureFracHTML(den - num, den), key: `${den - num}/${den}` }
                ];
                while (candidates.length < 8) {
                    const rDen = dens[fractionAdventureRandInt(0, dens.length - 1)];
                    const rNum = fractionAdventureRandInt(1, rDen);
                    candidates.push({ label: fractionAdventureFracHTML(rNum, rDen), key: `${rNum}/${rDen}` });
                }

                return {
                    prompt: "Quelle fraction représente la partie coloriée ?",
                    subPrompt: "Compte le nombre total de parts égales dans l'unité pour trouver le dénominateur.",
                    visualHTML: visual,
                    inputType: 'qcm',
                    options: fractionAdventureBuildUniqueOptions(correct, candidates, 4),
                    explanation: `L'unité est partagée en <strong>${den} parts égales</strong> (dénominateur) et <strong>${num} ${num > 1 ? 'parts sont coloriées' : 'part est coloriée'}</strong> (numérateur) : ${fractionAdventureFracHTML(num, den)}.`
                };
            } else {
                // Décomposition d'une fraction > 1 (Dès le CM1 dans le nouveau programme !)
                // Note : On s'assure que rem !== den - rem et whole !== rem pour éviter tout doublon mathématique
                const den = [3, 4, 5][fractionAdventureRandInt(0, 2)];
                const whole = fractionAdventureRandInt(1, 3);
                let rem = fractionAdventureRandInt(1, den - 1);
                while (rem === whole || rem === den - rem) {
                    rem = (rem % (den - 1)) + 1;
                    if (den === 4 && rem === 2) rem = 3; // Évite 2/4 = 4-2/4
                }
                const totalNum = whole * den + rem;

                let barsHTML = `<div class="flex flex-wrap justify-center gap-3">`;
                for (let i = 0; i < whole; i++) {
                    barsHTML += fractionAdventureCreateBarSVG(den, den, '#0d9488', 110);
                }
                barsHTML += fractionAdventureCreateBarSVG(rem, den, '#f59e0b', 110);
                barsHTML += `</div>`;

                const correct = { label: `${whole} + ${fractionAdventureFracHTML(rem, den)}`, key: `${whole}+${rem}/${den}` };
                const candidates = [
                    { label: `${whole + 1} + ${fractionAdventureFracHTML(rem, den)}`, key: `${whole + 1}+${rem}/${den}` },
                    { label: `${rem} + ${fractionAdventureFracHTML(whole, den)}`, key: `${rem}+${whole}/${den}` },
                    { label: `${whole} + ${fractionAdventureFracHTML(den - rem, den)}`, key: `${whole}+${den - rem}/${den}` },
                    { label: `${whole - 1} + ${fractionAdventureFracHTML(rem, den)}`, key: `${whole - 1}+${rem}/${den}` },
                    { label: `${whole} + ${fractionAdventureFracHTML(1, den)}`, key: `${whole}+1/${den}` }
                ];

                return {
                    prompt: `Écris ${fractionAdventureFracHTML(totalNum, den)} comme la somme d'un entier et d'une fraction inférieure à 1 :`,
                    subPrompt: `Une unité entière correspond à ${fractionAdventureFracHTML(den, den)}.`,
                    visualHTML: barsHTML,
                    inputType: 'qcm',
                    options: fractionAdventureBuildUniqueOptions(correct, candidates, 4),
                    explanation: `Dans ${totalNum} parts, il y a <strong>${whole} ${whole > 1 ? 'unités entières' : 'unité entière'}</strong> (${whole * den} parts) et il reste ${fractionAdventureFracHTML(rem, den)}. Donc ${fractionAdventureFracHTML(totalNum, den)} = <strong>${whole} + ${fractionAdventureFracHTML(rem, den)}</strong>.`
                };
            }
        }

        // --- NIVEAU 2 (CM1 Périodes 3-5) : Droite graduée & Dixièmes/Centièmes ---
        function fractionAdventureGenLevel2() {
            const type = fractionAdventureRandInt(1, 2);
            if (type === 1) {
                // Placer une fraction sur une demi-droite graduée (ex: 7/4 comme dans le BO CM1 !)
                const den = [2, 4, 5][fractionAdventureRandInt(0, 2)];
                const maxUnit = 2;
                const targetTick = fractionAdventureRandInt(1, maxUnit * den - 1);

                return {
                    prompt: `Place le curseur sur la fraction ${fractionAdventureFracHTML(targetTick, den)}`,
                    subPrompt: `Repère d'abord en combien d'intervalles égaux est partagée chaque unité entre 0 et 1.`,
                    visualHTML: fractionAdventureCreateNumberLineInteractive(maxUnit, den),
                    inputType: 'slider',
                    maxTicks: maxUnit * den,
                    targetTick: targetTick,
                    den: den,
                    explanation: `Chaque unité est découpée en <strong>${den} graduations</strong>. En partant de 0, il fallait avancer de <strong>${targetTick} graduations</strong> pour placer ${fractionAdventureFracHTML(targetTick, den)}.`
                };
            } else {
                // Passage fraction décimale (centièmes) <-> écriture à virgule (introduit dès la période 2/3 du CM1)
                const sub = fractionAdventureRandInt(1, 2);
                if (sub === 1) {
                    const tens = fractionAdventureRandInt(1, 8);
                    const units = fractionAdventureRandInt(1, 9);
                    const total = tens * 10 + units;
                    const decStr = `0,${tens}${units}`;

                    const correct = { label: decStr, key: decStr };
                    const candidates = [
                        { label: `${tens},${units}`, key: `${tens},${units}` },
                        { label: `0,0${total}`, key: `0,0${total}` },
                        { label: `0,${units}${tens}`, key: `0,${units}${tens}` },
                        { label: `${total},0`, key: `${total},0` }
                    ];

                    return {
                        prompt: `Quelle est l'écriture à virgule de ${fractionAdventureFracHTML(total, 100)} ?`,
                        subPrompt: "Observe le carré unité partagé en 100 centièmes.",
                        visualHTML: fractionAdventureCreateHundredGridSVG(total),
                        inputType: 'qcm',
                        options: fractionAdventureBuildUniqueOptions(correct, candidates, 4),
                        explanation: `${fractionAdventureFracHTML(total, 100)} = ${fractionAdventureFracHTML(tens, 10)} + ${fractionAdventureFracHTML(units, 100)} = <strong>${decStr}</strong> (0 unité, ${tens} dixièmes et ${units} centièmes).`
                    };
                } else {
                    // Piège classique des centièmes < 10 : ex 6/100 = 0,06
                    const c = fractionAdventureRandInt(1, 9);
                    const u = fractionAdventureRandInt(0, 4);
                    const total = u * 100 + c;
                    const decStr = `${u},0${c}`;

                    const correct = { label: decStr, key: decStr };
                    const candidates = [
                        { label: `${u},${c}`, key: `${u},${c}` },
                        { label: `${u},${c}0`, key: `${u},${c}0` },
                        { label: `0,${u}${c}`, key: `0,${u}${c}` },
                        { label: `${u + 1},0${c}`, key: `${u + 1},0${c}` }
                    ];

                    return {
                        prompt: `Écris la fraction décimale ${fractionAdventureFracHTML(total, 100)} sous forme d'un nombre à virgule :`,
                        subPrompt: "Attention : y a-t-il des dixièmes isolés ici ?",
                        visualHTML: `<div class="text-3xl sm:text-4xl font-extrabold text-teal-800 bg-teal-50 px-6 py-4 rounded-2xl border border-teal-200">${fractionAdventureFracHTML(total, 100)} = ?</div>`,
                        inputType: 'qcm',
                        options: fractionAdventureBuildUniqueOptions(correct, candidates, 4),
                        explanation: `${fractionAdventureFracHTML(total, 100)} = ${u} + ${fractionAdventureFracHTML(c, 100)}. Comme il n'y a <strong>0 dixième</strong>, on écrit un zéro après la virgule : <strong>${decStr}</strong>.`
                    };
                }
            }
        }

        // --- NIVEAU 3 (CM2 Fractions) : Fraction d'une quantité, Additions/Soustractions & Produit ---
        function fractionAdventureGenLevel3() {
            const type = fractionAdventureRandInt(1, 3);
            if (type === 1) {
                // Déterminer une fraction d'une quantité (Attendu majeur du nouveau programme CM2 !)
                const scenarios = [
                    { num: 2, den: 3, qty: 12, unit: "€", item: "💶" },
                    { num: 3, den: 4, qty: 20, unit: "billes", item: "🔮" },
                    { num: 2, den: 5, qty: 15, unit: "km", item: "🚴" },
                    { num: 3, den: 5, qty: 25, unit: "gâteaux", item: "🍪" },
                    { num: 3, den: 4, qty: 16, unit: "élèves", item: "🎒" },
                    { num: 2, den: 3, qty: 18, unit: "minutes", item: "⏱️" }
                ];
                const sc = scenarios[fractionAdventureRandInt(0, scenarios.length - 1)];
                const onePart = sc.qty / sc.den;
                const ans = onePart * sc.num;

                const correct = { label: `${ans} ${sc.unit}`, key: `${ans}` };
                // Plusieurs scénarios peuvent donner la même valeur pour un
                // distracteur (par exemple 2/3 de 12 : 1 part = 4 et le
                // complément = 4). On propose donc une réserve de valeurs
                // erronées ; le helper conserve les quatre premières uniques.
                const distractorValues = [
                    onePart,
                    sc.qty - ans,
                    sc.qty + sc.num,
                    sc.num * sc.den,
                    ans + sc.num + 1,
                    Math.max(0, ans - 1),
                    sc.qty - 1
                ];
                const candidates = distractorValues.map((value) => ({
                    label: `${value} ${sc.unit}`,
                    key: `${value}`
                }));

                return {
                    prompt: `Combien font les ${fractionAdventureFracHTML(sc.num, sc.den)} de ${sc.qty} ${sc.unit} ?`,
                    subPrompt: `Étape 1 : partage ${sc.qty} en ${sc.den} parts égales. Étape 2 : prends ${sc.num} parts.`,
                    visualHTML: `<div class="flex flex-col items-center gap-2">
                        <div class="text-3xl">${sc.item} <span class="font-extrabold text-indigo-800">${sc.qty} ${sc.unit}</span></div>
                        ${fractionAdventureCreateBarSVG(sc.num, sc.den, '#4f46e5', 240)}
                    </div>`,
                    inputType: 'qcm',
                    options: fractionAdventureBuildUniqueOptions(correct, candidates, 4),
                    explanation: `Un ${sc.den === 3 ? 'tiers' : (sc.den === 4 ? 'quart' : 'cinquième')} de ${sc.qty} vaut ${sc.qty} ÷ ${sc.den} = <strong>${onePart}</strong>. Donc ${sc.num} parts valent ${sc.num} × ${onePart} = <strong>${ans} ${sc.unit}</strong>.`
                };
            } else if (type === 2) {
                // Additionner ou soustraire des fractions de même dénominateur (Programme CM2)
                const den = [4, 5, 6, 8, 10][fractionAdventureRandInt(0, 4)];
                const isAdd = Math.random() > 0.4;
                let a, b, resNum;
                if (isAdd) {
                    a = fractionAdventureRandInt(1, den - 1);
                    b = fractionAdventureRandInt(1, den);
                    resNum = a + b;
                } else {
                    a = fractionAdventureRandInt(4, den + 3);
                    b = fractionAdventureRandInt(1, a - 1);
                    resNum = a - b;
                }
                const opSign = isAdd ? '+' : '−';
                const wrongDen = isAdd ? den * 2 : den;

                const correct = { label: fractionAdventureFracHTML(resNum, den), key: `${resNum}/${den}` };
                const candidates = [
                    { label: fractionAdventureFracHTML(resNum, den * 2), key: `${resNum}/${den * 2}` },
                    { label: fractionAdventureFracHTML(resNum + 1, den), key: `${resNum + 1}/${den}` },
                    { label: fractionAdventureFracHTML(Math.max(1, resNum - 1), den), key: `${Math.max(1, resNum - 1)}/${den}` },
                    { label: fractionAdventureFracHTML(a + b + 1, den), key: `${a + b + 1}/${den}` }
                ];

                return {
                    prompt: `Calcule : ${fractionAdventureFracHTML(a, den)} ${opSign} ${fractionAdventureFracHTML(b, den)}`,
                    subPrompt: "On additionne ou soustrait les numérateurs, le dénominateur (la taille des parts) ne change pas !",
                    visualHTML: `<div class="text-3xl font-extrabold text-indigo-800 bg-indigo-50 px-6 py-4 rounded-2xl border border-indigo-200">${fractionAdventureFracHTML(a, den)} ${opSign} ${fractionAdventureFracHTML(b, den)} = ?</div>`,
                    inputType: 'qcm',
                    options: fractionAdventureBuildUniqueOptions(correct, candidates, 4),
                    explanation: `${a} parts ${opSign} ${b} parts = <strong>${resNum} parts</strong> de taille ${fractionAdventureFracHTML(1, den)}, soit ${fractionAdventureFracHTML(resNum, den)} (on n'additionne jamais les dénominateurs !).`
                };
            } else {
                // Produit d'un entier par une fraction (Attendu explicite CM2 : ex 3 × 2/5)
                const mult = fractionAdventureRandInt(2, 5);
                const den = [3, 4, 5, 7, 8][fractionAdventureRandInt(0, 4)];
                const num = fractionAdventureRandInt(1, den - 1);
                const resNum = mult * num;

                const correct = { label: fractionAdventureFracHTML(resNum, den), key: `${resNum}/${den}` };
                const candidates = [
                    { label: fractionAdventureFracHTML(resNum, mult * den), key: `${resNum}/${mult * den}` },
                    { label: fractionAdventureFracHTML(mult + num, den), key: `${mult + num}/${den}` },
                    { label: fractionAdventureFracHTML(num, mult * den), key: `${num}/${mult * den}` },
                    { label: fractionAdventureFracHTML(resNum + 1, den), key: `${resNum + 1}/${den}` }
                ];

                return {
                    prompt: `Calcule le produit : <span class="text-indigo-700 font-extrabold text-3xl">${mult}</span> × ${fractionAdventureFracHTML(num, den)}`,
                    subPrompt: `Prendre ${mult} fois ${fractionAdventureFracHTML(num, den)}, c'est additionner ${fractionAdventureFracHTML(num, den)} ${mult} fois.`,
                    visualHTML: `<div class="text-3xl font-extrabold text-indigo-800 bg-indigo-50 px-6 py-4 rounded-2xl border border-indigo-200">${mult} × ${fractionAdventureFracHTML(num, den)} = ?</div>`,
                    inputType: 'qcm',
                    options: fractionAdventureBuildUniqueOptions(correct, candidates, 4),
                    explanation: `${mult} × ${fractionAdventureFracHTML(num, den)} = ${fractionAdventureFracHTML(`${mult} × ${num}`, den)} = <strong>${fractionAdventureFracHTML(resNum, den)}</strong>.`
                };
            }
        }

        // --- NIVEAU 4 (CM2 Décimaux) : Millièmes, Comparaison & Arrondi à l'entier ---
        function fractionAdventureGenLevel4() {
            const type = fractionAdventureRandInt(1, 3);
            if (type === 1) {
                // Passage fraction décimale (millièmes) -> nombre à virgule (saisie clavier)
                const u = fractionAdventureRandInt(0, 5);
                const d = fractionAdventureRandInt(0, 9);
                const c = fractionAdventureRandInt(0, 9);
                const m = fractionAdventureRandInt(1, 9);
                const totalNum = u * 1000 + d * 100 + c * 10 + m;
                const ansFloat = totalNum / 1000;
                const formatted = `${u},${d}${c}${m}`;

                return {
                    prompt: `Écris la fraction ${fractionAdventureFracHTML(totalNum, 1000)} sous forme d'un nombre à virgule :`,
                    subPrompt: "Va jusqu'au rang des millièmes (3 chiffres après la virgule).",
                    visualHTML: fractionAdventureCreatePlaceValueTable(null, null, null, null, true),
                    inputType: 'text',
                    expectedNumber: ansFloat,
                    explanation: `${fractionAdventureFracHTML(totalNum, 1000)} = ${u} + ${fractionAdventureFracHTML(d, 10)} + ${fractionAdventureFracHTML(c, 100)} + ${fractionAdventureFracHTML(m, 1000)} = <strong>${formatted}</strong>.`
                };
            } else if (type === 2) {
                // Arrondir un nombre décimal à l'entier le plus proche (Attendu CM2 !)
                const u = fractionAdventureRandInt(2, 14);
                const d = [1, 2, 3, 7, 8, 9][fractionAdventureRandInt(0, 5)]; // Évite 5 pour qu'il n'y ait aucune ambiguïté
                const c = fractionAdventureRandInt(1, 9);
                const numStr = `${u},${d}${c}`;
                const rounded = d < 5 ? u : u + 1;
                const otherInt = d < 5 ? u + 1 : u;

                const correct = { label: `${rounded}`, key: `${rounded}` };
                const candidates = [
                    { label: `${otherInt}`, key: `${otherInt}` },
                    { label: `${u},${d}`, key: `${u},${d}` },
                    { label: `${u + 2}`, key: `${u + 2}` },
                    { label: `${Math.max(0, u - 1)}`, key: `${Math.max(0, u - 1)}` }
                ];

                return {
                    prompt: `Quel est l'arrondi à l'entier le plus proche de <span class="text-purple-700 font-extrabold text-3xl">${numStr}</span> ?`,
                    subPrompt: `Encadre d'abord ${numStr} entre deux entiers consécutifs (${u} et ${u + 1}), puis regarde le chiffre des dixièmes.`,
                    visualHTML: `<div class="text-3xl sm:text-4xl font-extrabold text-purple-900 bg-purple-50 px-8 py-4 rounded-2xl border border-purple-200">${u} &lt; <span class="text-amber-600">${numStr}</span> &lt; ${u + 1}</div>`,
                    inputType: 'qcm',
                    options: fractionAdventureBuildUniqueOptions(correct, candidates, 4),
                    explanation: `Le chiffre des dixièmes est <strong>${d}</strong> (${d < 5 ? 'inférieur à 5' : 'supérieur à 5'}). ${numStr} est donc plus proche de <strong>${rounded}</strong> que de ${otherInt}.`
                };
            } else {
                // Comparaison piège jusqu'aux millièmes (ex: 4,3 vs 4,295)
                const u = fractionAdventureRandInt(2, 9);
                const d1 = fractionAdventureRandInt(2, 8);
                const d2 = d1 - 1;
                const c2 = fractionAdventureRandInt(4, 9);
                const m2 = fractionAdventureRandInt(1, 9);

                const a = `${u},${d1}`;
                const b = `${u},${d2}${c2}${m2}`;
                const flip = Math.random() > 0.5;
                const left = flip ? b : a;
                const right = flip ? a : b;
                const correctSign = flip ? "<" : ">";

                const options = [
                    { label: `${left}  <  ${right}`, correct: correctSign === "<" },
                    { label: `${left}  >  ${right}`, correct: correctSign === ">" },
                    { label: `${left}  =  ${right}`, correct: false },
                    { label: `${left}  ≠  ${right}`, correct: false }
                ];

                return {
                    prompt: `Compare ces deux nombres décimaux : <span class="text-purple-700 font-extrabold">${left}</span> et <span class="text-purple-700 font-extrabold">${right}</span>`,
                    subPrompt: "Un nombre avec plus de chiffres après la virgule n'est pas forcément plus grand !",
                    visualHTML: `<div class="flex items-center gap-4 text-3xl font-extrabold text-slate-800 bg-purple-50 px-6 py-4 rounded-2xl border border-purple-200">
                        <span>${left}</span>
                        <span class="w-12 h-12 rounded-xl bg-white border-2 border-dashed border-purple-400 flex items-center justify-center text-purple-500">?</span>
                        <span>${right}</span>
                    </div>`,
                    inputType: 'qcm',
                    options: options,
                    explanation: `<strong>${a} = ${a}00</strong> (${d1}00 millièmes) alors que <strong>${b}</strong> a ${d2}${c2}${m2} millièmes. Comme ${d1} dixièmes > ${d2} dixièmes, on a <strong>${left} ${correctSign} ${right}</strong>.`
                };
            }
        }

        // --- NIVEAU 5 (CM2 / Début 6ème) : Multiplier / Diviser par 10, 100, 1000 & Calcul mental ---
        function fractionAdventureGenLevel5() {
            const type = fractionAdventureRandInt(1, 2);
            if (type === 1) {
                // Multiplier ou diviser un nombre décimal par 10, 100 ou 1 000
                const isMult = Math.random() > 0.4;
                const factor = [10, 100, 1000][fractionAdventureRandInt(0, 2)];
                const u = fractionAdventureRandInt(1, 9);
                const d = fractionAdventureRandInt(1, 9);
                const c = fractionAdventureRandInt(1, 9);
                const baseVal = Number(`${u}.${d}${c}`);
                const baseStr = `${u},${d}${c}`;

                let ansVal;
                if (isMult) {
                    ansVal = Math.round(baseVal * factor * 10000) / 10000;
                } else {
                    const bigBase = Number(`${u}${d}.${c}`);
                    ansVal = Math.round((bigBase / factor) * 100000) / 100000;
                    const bigStr = `${u}${d},${c}`;
                    const ansStr = ansVal.toString().replace('.', ',');

                    const correct = { label: ansStr, key: ansStr };
                    const candidates = [
                        { label: (bigBase * factor).toString().replace('.', ','), key: 'w1' },
                        { label: (Math.round((bigBase / (factor === 10 ? 100 : 10)) * 100000) / 100000).toString().replace('.', ','), key: 'w2' },
                        { label: `${u},${d}${c}0`, key: 'w3' },
                        { label: `0,${u}${d}${c}`, key: 'w4' }
                    ];

                    return {
                        prompt: `Calcule mentalement : <span class="text-amber-700 font-extrabold text-3xl">${bigStr} ÷ ${factor}</span>`,
                        subPrompt: `Diviser par ${factor}, c'est rendre le nombre ${factor} fois plus petit (décaler les chiffres vers la droite).`,
                        visualHTML: `<div class="text-3xl sm:text-4xl font-extrabold text-amber-900 bg-amber-50 px-6 py-4 rounded-2xl border border-amber-200">${bigStr} ÷ ${factor} = ?</div>`,
                        inputType: 'qcm',
                        options: fractionAdventureBuildUniqueOptions(correct, candidates, 4),
                        explanation: `En divisant <strong>${bigStr}</strong> par ${factor}, chaque chiffre prend une valeur ${factor} fois plus petite : on obtient <strong>${ansStr}</strong>.`
                    };
                }

                const ansStr = ansVal.toString().replace('.', ',');
                const correct = { label: ansStr, key: ansStr };
                const candidates = [
                    { label: `${u},${d}${c}0`, key: `${u},${d}${c}0` },
                    { label: (Math.round(baseVal * (factor === 10 ? 100 : 10) * 1000) / 1000).toString().replace('.', ','), key: 'w2' },
                    { label: (Math.round(baseVal * (factor === 1000 ? 100 : 1000) * 1000) / 1000).toString().replace('.', ','), key: 'w3' },
                    { label: `0,${u}${d}${c}`, key: 'w4' }
                ];

                return {
                    prompt: `Calcule mentalement : <span class="text-amber-700 font-extrabold text-3xl">${baseStr} × ${factor}</span>`,
                    subPrompt: `Attention au piège : on n'ajoute pas simplement un zéro à la fin d'un nombre à virgule !`,
                    visualHTML: `<div class="text-3xl sm:text-4xl font-extrabold text-amber-900 bg-amber-50 px-6 py-4 rounded-2xl border border-amber-200">${baseStr} × ${factor} = ?</div>`,
                    inputType: 'qcm',
                    options: fractionAdventureBuildUniqueOptions(correct, candidates, 4),
                    explanation: `Multiplier par ${factor} décale chaque chiffre de ${factor === 10 ? '1 rang' : (factor === 100 ? '2 rangs' : '3 rangs')} vers la gauche dans le tableau de numération : <strong>${ansStr}</strong>.`
                };
            } else {
                // Addition / Soustraction mentale d'un nombre entier de dixièmes ou centièmes sans retenue (Attendu explicite BO !)
                const u = fractionAdventureRandInt(2, 8);
                const d = fractionAdventureRandInt(1, 5);
                const c = fractionAdventureRandInt(2, 7);
                const addD = fractionAdventureRandInt(1, 9 - d);
                const numStr = `${u},${d}${c}`;
                const addStr = `0,${addD}`;
                const ansStr = `${u},${d + addD}${c}`;

                const correct = { label: ansStr, key: ansStr };
                const candidates = [
                    { label: `${u},${d}${c + addD}`, key: `${u},${d}${c + addD}` },
                    { label: `${u + addD},${d}${c}`, key: `${u + addD},${d}${c}` },
                    { label: `${u},${d + addD}`, key: `${u},${d + addD}` },
                    { label: `${u},${d}${addD}${c}`, key: `${u},${d}${addD}${c}` }
                ];

                return {
                    prompt: `Calcule mentalement : <span class="text-emerald-700 font-extrabold text-3xl">${numStr} + ${addStr}</span>`,
                    subPrompt: "Ajoute les dixièmes avec les dixièmes !",
                    visualHTML: `<div class="text-3xl sm:text-4xl font-extrabold text-emerald-900 bg-emerald-50 px-6 py-4 rounded-2xl border border-emerald-200">${numStr} + ${addStr} = ?</div>`,
                    inputType: 'qcm',
                    options: fractionAdventureBuildUniqueOptions(correct, candidates, 4),
                    explanation: `Dans <strong>${numStr}</strong>, il y a ${d} dixièmes. On ajoute ${addD} dixièmes (0,${addD}), ce qui donne ${d + addD} dixièmes : <strong>${ansStr}</strong>.`
                };
            }
        }

        // --- NIVEAU 6 (6ème Fin Cycle 3) : Dix-millièmes & Multiplier par 0,1 ou 0,5 ---
        function fractionAdventureGenLevel6() {
            const type = fractionAdventureRandInt(1, 2);
            if (type === 1) {
                // Multiplier par 0,1 ou 0,5 (Attendu spécifique de 6ème dans les nouveaux repères !)
                const isPointOne = Math.random() > 0.5;
                if (isPointOne) {
                    const u = fractionAdventureRandInt(1, 9);
                    const d = fractionAdventureRandInt(2, 9);
                    const baseStr = `${u}${d}`;
                    const ansStr = `${u},${d}`;

                    const correct = { label: ansStr, key: ansStr };
                    const candidates = [
                        { label: `${u}${d}0`, key: `${u}${d}0` },
                        { label: `0,${u}${d}`, key: `0,${u}${d}` },
                        { label: `${u}${d},1`, key: `${u}${d},1` },
                        { label: `${u + 1},${d}`, key: `${u + 1},${d}` }
                    ];

                    return {
                        prompt: `Calcule mentalement : <span class="text-rose-700 font-extrabold text-3xl">${baseStr} × 0,1</span>`,
                        subPrompt: "Rappel 6ème : 0,1 = 1/10. Multiplier par 0,1 revient à diviser par 10 !",
                        visualHTML: `<div class="text-3xl sm:text-4xl font-extrabold text-rose-900 bg-rose-50 px-6 py-4 rounded-2xl border border-rose-200">${baseStr} × 0,1 = ?</div>`,
                        inputType: 'qcm',
                        options: fractionAdventureBuildUniqueOptions(correct, candidates, 4),
                        explanation: `Multiplier par 0,1 (un dixième), c'est prendre le dixième du nombre (diviser par 10) : ${baseStr} ÷ 10 = <strong>${ansStr}</strong>.`
                    };
                } else {
                    const evenInt = fractionAdventureRandInt(6, 24) * 2;
                    const ans = evenInt / 2;

                    const correct = { label: `${ans}`, key: `${ans}` };
                    const candidates = [
                        { label: `${evenInt * 2}`, key: `${evenInt * 2}` },
                        { label: `${evenInt / 10}`, key: `${evenInt / 10}` },
                        { label: `${ans + 5}`, key: `${ans + 5}` },
                        { label: `${evenInt},5`, key: `${evenInt},5` }
                    ];

                    return {
                        prompt: `Calcule mentalement : <span class="text-rose-700 font-extrabold text-3xl">${evenInt} × 0,5</span>`,
                        subPrompt: "Rappel 6ème : 0,5 = 1/2. Multiplier par 0,5 revient à prendre la moitié !",
                        visualHTML: `<div class="text-3xl sm:text-4xl font-extrabold text-rose-900 bg-rose-50 px-6 py-4 rounded-2xl border border-rose-200">${evenInt} × 0,5 = ?</div>`,
                        inputType: 'qcm',
                        options: fractionAdventureBuildUniqueOptions(correct, candidates, 4),
                        explanation: `Comme <strong>0,5 = ${fractionAdventureFracHTML(1, 2)}</strong>, multiplier ${evenInt} par 0,5 revient à calculer la moitié de ${evenInt}, soit <strong>${ans}</strong>.`
                    };
                }
            } else {
                // Dix-millièmes (Introduit en période 2 de 6ème dans le nouveau programme)
                const u = fractionAdventureRandInt(0, 3);
                const d = fractionAdventureRandInt(0, 9);
                const c = fractionAdventureRandInt(0, 9);
                const m = fractionAdventureRandInt(0, 9);
                const dm = fractionAdventureRandInt(1, 9);
                const numStr = `${u},${d}${c}${m}${dm}`;

                const correct = { label: "Chiffre des dix-millièmes", key: "dm" };
                const candidates = [
                    { label: "Chiffre des millièmes", key: "m" },
                    { label: "Chiffre des centièmes", key: "c" },
                    { label: "Chiffre des dizaines de mille", key: "dzm" }
                ];

                return {
                    prompt: `Dans le nombre <span class="text-rose-700 font-extrabold text-3xl">${numStr}</span>, quel est le rang du chiffre <span class="underline decoration-4 decoration-amber-400">${dm}</span> ?`,
                    subPrompt: "Observe les 4 rangs après la virgule (programme de 6ème).",
                    visualHTML: `<div class="text-4xl sm:text-5xl font-extrabold tracking-wider bg-rose-50 text-rose-950 px-8 py-5 rounded-2xl border-2 border-rose-200">${u},${d}${c}${m}<span class="text-amber-600 underline">${dm}</span></div>`,
                    inputType: 'qcm',
                    options: fractionAdventureBuildUniqueOptions(correct, candidates, 4),
                    explanation: `Après la virgule, on trouve dans l'ordre : les dixièmes (${d}), les centièmes (${c}), les millièmes (${m}), puis au 4ᵉ rang les <strong>dix-millièmes</strong> (${dm}).`
                };
            }
        }

        /**
         * GÉNÉRATEURS DE SUPPORTS VISUELS SVG
         */
        function fractionAdventureCreatePieSVG(num, den, color) {
            const size = 140;
            const cx = size / 2;
            const cy = size / 2;
            const r = 60;
            let paths = '';

            for (let i = 0; i < den; i++) {
                const startAngle = (i * 2 * Math.PI) / den - Math.PI / 2;
                const endAngle = ((i + 1) * 2 * Math.PI) / den - Math.PI / 2;
                const x1 = cx + r * Math.cos(startAngle);
                const y1 = cy + r * Math.sin(startAngle);
                const x2 = cx + r * Math.cos(endAngle);
                const y2 = cy + r * Math.sin(endAngle);
                const largeArc = (endAngle - startAngle) > Math.PI ? 1 : 0;
                const fill = i < num ? color : '#ffffff';

                paths += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z" fill="${fill}" stroke="#334155" stroke-width="2.5"/>`;
            }
            return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" class="drop-shadow-sm">${paths}</svg>`;
        }

        function fractionAdventureCreateBarSVG(num, den, color, width = 260) {
            const height = 46;
            const partW = width / den;
            let rects = '';
            for (let i = 0; i < den; i++) {
                const fill = i < num ? color : '#ffffff';
                rects += `<rect x="${i * partW}" y="2" width="${partW}" height="${height - 4}" fill="${fill}" stroke="#334155" stroke-width="2"/>`;
            }
            return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" class="max-w-full rounded">${rects}</svg>`;
        }

        function fractionAdventureCreateHundredGridSVG(shadedCount) {
            const size = 160;
            const cell = size / 10;
            let cells = '';
            // Remplissage par colonnes pour bien visualiser les dixièmes !
            let count = 0;
            for (let col = 0; col < 10; col++) {
                for (let row = 0; row < 10; row++) {
                    const fill = count < shadedCount ? '#6366f1' : '#ffffff';
                    cells += `<rect x="${col * cell}" y="${row * cell}" width="${cell}" height="${cell}" fill="${fill}" stroke="#94a3b8" stroke-width="1"/>`;
                    count++;
                }
            }
            // Bordure extérieure épaisse
            cells += `<rect x="0" y="0" width="${size}" height="${size}" fill="none" stroke="#1e293b" stroke-width="3"/>`;
            return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" class="drop-shadow-sm">${cells}</svg>`;
        }

        function fractionAdventureCreateNumberLineInteractive(maxUnit, den) {
            const totalTicks = maxUnit * den;
            let ticksHTML = '';
            for (let i = 0; i <= totalTicks; i++) {
                const pct = (i / totalTicks) * 100;
                const isWhole = i % den === 0;
                ticksHTML += `
                    <div style="left: ${pct}%" class="absolute -translate-x-1/2 flex flex-col items-center">
                        <div class="${isWhole ? 'h-7 w-1 bg-slate-800' : 'h-4 w-0.5 bg-slate-500'}"></div>
                        ${isWhole ? `<span class="font-extrabold text-base text-slate-800 mt-1">${i / den}</span>` : ''}
                    </div>
                `;
            }

            return `
                <div class="w-full max-w-lg px-4 py-6">
                    <div class="relative h-12 flex items-center">
                        <!-- Ligne horizontale -->
                        <div class="w-full h-1 bg-slate-800 rounded"></div>
                        <!-- Graduations -->
                        <div class="absolute inset-x-0 top-3">
                            ${ticksHTML}
                        </div>
                        <!-- Curseur Range -->
                        <input type="range" id="lineSlider" min="0" max="${totalTicks}" value="0" step="1"
                               oninput="fractionAdventureUpdateSliderLabel(this.value, ${den})"
                               class="number-line-slider absolute inset-x-0 z-10 top-3">
                    </div>
                    <div class="mt-6 text-center">
                        <span class="inline-block px-4 py-1.5 rounded-xl bg-amber-100 text-amber-900 font-bold text-sm">
                            Position du curseur : <span id="sliderPosText" class="text-base font-extrabold">0</span> graduation(s)
                        </span>
                    </div>
                </div>
            `;
        }

        function fractionAdventureUpdateSliderLabel(val, den) {
            const el = document.getElementById('sliderPosText');
            if (el) el.textContent = `${val}`;
        }

        function fractionAdventureCreatePlaceValueTable(u, d, c, m, empty = false) {
            return `
                <div class="overflow-x-auto">
                    <table class="border-collapse text-center text-xs sm:text-base shadow-sm rounded-xl overflow-hidden">
                        <thead>
                            <tr>
                                <th class="bg-sky-600 text-white px-3 sm:px-4 py-2 border border-sky-700">Partie entière<br><span class="text-xs font-normal">Unités</span></th>
                                <th class="bg-amber-500 text-white px-2 py-2 border border-amber-600 text-xl">,</th>
                                <th class="bg-indigo-600 text-white px-3 sm:px-4 py-2 border border-indigo-700">Dixièmes<br><span class="text-xs font-normal">1/10</span></th>
                                <th class="bg-pink-600 text-white px-3 sm:px-4 py-2 border border-pink-700">Centièmes<br><span class="text-xs font-normal">1/100</span></th>
                                <th class="bg-teal-600 text-white px-3 sm:px-4 py-2 border border-teal-700">Millièmes<br><span class="text-xs font-normal">1/1000</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr class="bg-white font-extrabold text-lg sm:text-xl text-slate-700">
                                <td class="py-3 border border-slate-200">${empty ? '?' : u}</td>
                                <td class="py-3 border border-slate-200 text-amber-600">,</td>
                                <td class="py-3 border border-slate-200 text-indigo-600">${empty ? '?' : d}</td>
                                <td class="py-3 border border-slate-200 text-pink-600">${empty ? '?' : c}</td>
                                <td class="py-3 border border-slate-200 text-teal-600">${empty ? '?' : m}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            `;
        }

        /**
         * NAVIGATION & GESTION DE L'INTERFACE
         */
        function fractionAdventureRenderMenu() {
            const grid = document.getElementById('levelsGrid');
            grid.innerHTML = FRACTION_ADVENTURE_LEVELS.map(lvl => {
                const stars = fractionAdventureState.starsPerLevel[lvl.id] || 0;
                const isRecommended = lvl.id === fractionAdventureState.unlockedLevel;

                return `
                    <div onclick="fractionAdventureStartLevel(${lvl.id}, false)"
                         class="cursor-pointer group relative rounded-2xl p-4 border-2 transition-all duration-200 hover:-translate-y-1 hover:shadow-md
                         ${isRecommended ? 'border-indigo-400 bg-indigo-50/50' : 'border-slate-200 bg-white hover:border-sky-300'}">

                        ${isRecommended ? `<span class="absolute -top-3 right-3 px-2.5 py-0.5 bg-indigo-600 text-white text-[11px] font-bold rounded-full shadow">Conseillé</span>` : ''}

                        <div class="flex items-center justify-between mb-2">
                            <span class="text-3xl">${lvl.icon}</span>
                            <span class="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">${lvl.grade}</span>
                        </div>

                        <h3 class="font-bold text-slate-800 group-hover:text-indigo-700 transition mb-1">${lvl.title}</h3>
                        <p class="text-xs text-slate-500 leading-relaxed mb-3">${lvl.desc}</p>

                        <div class="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-bold">
                            <span class="text-amber-500">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>
                            <span class="text-indigo-600 group-hover:translate-x-1 transition-transform">Jouer →</span>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function fractionAdventureShowMenu() {
            if (typeof setGameActive === 'function') setGameActive(null);
            document.getElementById('menuScreen').classList.remove('hidden');
            document.getElementById('gameScreen').classList.add('hidden');
            document.getElementById('summaryScreen').classList.add('hidden');
            fractionAdventureRenderMenu();
        }

        function fractionAdventureStartProgressiveMode() {
            fractionAdventureStartLevel(1, true);
        }

        function fractionAdventureStartLevel(levelId, progressive = false) {
            if (typeof setGameActive === 'function') setGameActive('fractions');
            fractionAdventureState.currentLevel = levelId;
            fractionAdventureState.progressiveMode = progressive;
            fractionAdventureState.questionIndex = 0;
            fractionAdventureState.palierCorrect = 0;
            fractionAdventureState.palierPoints = 0;

            document.getElementById('menuScreen').classList.add('hidden');
            document.getElementById('summaryScreen').classList.add('hidden');
            document.getElementById('gameScreen').classList.remove('hidden');

            const lvlObj = FRACTION_ADVENTURE_LEVELS.find(l => l.id === levelId);
            document.getElementById('levelBadge').textContent = lvlObj.title;

            const modeBadge = document.getElementById('modeBadge');
            if (progressive) {
                modeBadge.classList.remove('hidden');
            } else {
                modeBadge.classList.add('hidden');
            }

            fractionAdventureLoadQuestion();
        }

        function fractionAdventureRenderStepDots() {
            const container = document.getElementById('stepDots');
            let html = '';
            for (let i = 0; i < FRACTION_ADVENTURE_QUESTIONS_PER_LEVEL; i++) {
                let bg = 'bg-slate-200';
                if (i < fractionAdventureState.questionIndex) bg = 'bg-emerald-500';
                else if (i === fractionAdventureState.questionIndex) bg = 'bg-indigo-600 scale-125';
                html += `<span class="w-3 h-3 rounded-full transition-all ${bg}"></span>`;
            }
            container.innerHTML = html;
        }

        function fractionAdventureLoadQuestion() {
            fractionAdventureState.answered = false;
            fractionAdventureRenderStepDots();

            const q = fractionAdventureGenerateQuestion(fractionAdventureState.currentLevel);
            fractionAdventureState.currentQuestion = q;

            document.getElementById('questionPrompt').innerHTML = q.prompt;
            document.getElementById('questionSubPrompt').innerHTML = q.subPrompt || '';
            document.getElementById('visualContainer').innerHTML = q.visualHTML;

            const feedbackBox = document.getElementById('feedbackBox');
            feedbackBox.classList.add('hidden');

            const answerContainer = document.getElementById('answerContainer');

            if (q.inputType === 'qcm') {
                const cols = q.options.length === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2';
                answerContainer.innerHTML = `
                    <div class="grid ${cols} gap-3 sm:gap-4 max-w-2xl mx-auto">
                        ${q.options.map((opt, idx) => `
                            <button onclick="fractionAdventureHandleQCMAnswer(${idx}, this)"
                                    class="btn-game option-btn py-4 px-4 rounded-2xl bg-white hover:bg-sky-50 border-2 border-slate-200 hover:border-sky-400 font-bold text-xl text-slate-800 flex items-center justify-center min-h-[72px]">
                                ${opt.label}
                            </button>
                        `).join('')}
                    </div>
                `;
            } else if (q.inputType === 'text') {
                answerContainer.innerHTML = `
                    <form onsubmit="fractionAdventureHandleTextAnswer(event)" class="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
                        <input type="text" id="decimalInput" autocomplete="off" inputmode="decimal" placeholder="Ex: 2,45"
                               class="w-full sm:w-48 text-center text-2xl font-extrabold py-3 px-4 rounded-2xl border-2 border-indigo-300 focus:border-indigo-600 focus:outline-none bg-indigo-50/30">
                        <button type="submit" id="submitTextBtn" class="btn-game w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-display font-bold text-lg">
                            Valider ✓
                        </button>
                    </form>
                `;
                setTimeout(() => document.getElementById('decimalInput')?.focus(), 100);
            } else if (q.inputType === 'slider') {
                answerContainer.innerHTML = `
                    <div class="text-center">
                        <button id="submitSliderBtn" onclick="fractionAdventureHandleSliderAnswer()" class="btn-game px-8 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-display font-bold text-lg">
                            Valider cette position ✓
                        </button>
                    </div>
                `;
            }
        }

        /**
         * VALIDATION DES RÉPONSES
         */
        function fractionAdventureHandleQCMAnswer(index, btnElement) {
            if (fractionAdventureState.answered) return;
            fractionAdventureState.answered = true;

            const q = fractionAdventureState.currentQuestion;
            const chosen = q.options[index];
            const buttons = document.querySelectorAll('.option-btn');

            buttons.forEach((btn, i) => {
                btn.disabled = true;
                if (q.options[i].correct) {
                    btn.classList.remove('bg-white', 'border-slate-200');
                    btn.classList.add('bg-emerald-100', 'border-emerald-500', 'text-emerald-900');
                }
            });

            if (!chosen.correct) {
                btnElement.classList.remove('bg-white', 'border-slate-200');
                btnElement.classList.add('bg-rose-100', 'border-rose-500', 'text-rose-900', 'animate-shake');
            }

            fractionAdventureFinalizeAnswer(chosen.correct);
        }

        function fractionAdventureHandleTextAnswer(e) {
            e.preventDefault();
            if (fractionAdventureState.answered) return;

            const inputEl = document.getElementById('decimalInput');
            const raw = inputEl.value.trim().replace(',', '.').replace(/\s+/g, '');
            if (!raw || isNaN(parseFloat(raw))) {
                inputEl.classList.add('animate-shake', 'border-rose-500');
                setTimeout(() => inputEl.classList.remove('animate-shake'), 400);
                return;
            }

            fractionAdventureState.answered = true;
            inputEl.disabled = true;
            document.getElementById('submitTextBtn').disabled = true;

            const userVal = parseFloat(raw);
            const isCorrect = Math.abs(userVal - fractionAdventureState.currentQuestion.expectedNumber) < 0.0001;

            if (isCorrect) {
                inputEl.classList.add('bg-emerald-100', 'border-emerald-500', 'text-emerald-900');
            } else {
                inputEl.classList.add('bg-rose-100', 'border-rose-500', 'text-rose-900', 'animate-shake');
            }

            fractionAdventureFinalizeAnswer(isCorrect);
        }

        function fractionAdventureHandleSliderAnswer() {
            if (fractionAdventureState.answered) return;
            fractionAdventureState.answered = true;

            const slider = document.getElementById('lineSlider');
            const submitBtn = document.getElementById('submitSliderBtn');
            slider.disabled = true;
            submitBtn.disabled = true;

            const userTick = parseInt(slider.value, 10);
            const target = fractionAdventureState.currentQuestion.targetTick;
            const isCorrect = userTick === target;

            fractionAdventureFinalizeAnswer(isCorrect);
        }

        function fractionAdventureFinalizeAnswer(isCorrect) {
            const feedbackBox = document.getElementById('feedbackBox');
            const titleEl = document.getElementById('feedbackTitle');
            const expEl = document.getElementById('feedbackExplanation');

            feedbackBox.classList.remove('hidden', 'bg-emerald-50', 'border-emerald-300', 'text-emerald-900', 'bg-rose-50', 'border-rose-300', 'text-rose-900');

            if (isCorrect) {
                fractionAdventurePlayTone('success');
                fractionAdventureState.streak++;
                const bonus = Math.min(fractionAdventureState.streak * 5, 25);
                const pts = 20 + bonus;
                fractionAdventureState.score += pts;
                fractionAdventureState.palierCorrect++;
                // Relie chaque bonne réponse au profil global de Boss du CM1.
                const profile = getProfile();
                profile.fractionStats.correct++;
                profile.fractionStats.series++;
                profile.fractionStats.bestSeries = Math.max(profile.fractionStats.bestSeries || 0, profile.fractionStats.series);
                profile.points += pts;
                dailyRecord('fractions', pts);
                saveData();
                fractionAdventureState.palierPoints += pts;

                feedbackBox.classList.add('bg-emerald-50', 'border-emerald-300', 'text-emerald-900');
                titleEl.innerHTML = `🎉 Bravo ! (+${pts} pts)`;
            } else {
                fractionAdventurePlayTone('error');
                fractionAdventureState.streak = 0;
                const profile = getProfile();
                profile.fractionStats.wrong++;
                profile.fractionStats.series = 0;
                saveData();

                feedbackBox.classList.add('bg-rose-50', 'border-rose-300', 'text-rose-900');
                titleEl.innerHTML = `💡 Pas tout à fait... Regarde l'explication :`;
            }

            expEl.innerHTML = fractionAdventureState.currentQuestion.explanation;
            fractionAdventureUpdateHeaderStats();
        }

        function fractionAdventureUpdateHeaderStats() {
            document.getElementById('scoreDisplay').textContent = fractionAdventureState.score;
            document.getElementById('streakDisplay').textContent = fractionAdventureState.streak;
            if (typeof updateHeader === 'function') updateHeader();
        }

        function fractionAdventureNextQuestion() {
            fractionAdventureState.questionIndex++;
            if (fractionAdventureState.questionIndex < FRACTION_ADVENTURE_QUESTIONS_PER_LEVEL) {
                fractionAdventureLoadQuestion();
            } else {
                fractionAdventureShowLevelSummary();
            }
        }

        /**
         * ÉCRAN DE FIN DE PALIER & PROGRESSION
         */
        function fractionAdventureShowLevelSummary() {
            fractionAdventurePlayTone('levelup');
            document.getElementById('gameScreen').classList.add('hidden');
            document.getElementById('summaryScreen').classList.remove('hidden');

            const correct = fractionAdventureState.palierCorrect;
            let stars = 0;
            if (correct === 5) stars = 3;
            else if (correct >= 4) stars = 2;
            else if (correct >= 3) stars = 1;

            // Sauvegarde du meilleur score d'étoiles
            if (stars > (fractionAdventureState.starsPerLevel[fractionAdventureState.currentLevel] || 0)) {
                fractionAdventureState.starsPerLevel[fractionAdventureState.currentLevel] = stars;
            }

            // Débloquer le niveau suivant si au moins 3/5
            const passed = correct >= 3;
            if (passed && fractionAdventureState.currentLevel === fractionAdventureState.unlockedLevel && fractionAdventureState.unlockedLevel < FRACTION_ADVENTURE_LEVELS.length) {
                fractionAdventureState.unlockedLevel++;
            }

            document.getElementById('summaryEmoji').textContent = stars === 3 ? '🏆' : (passed ? '🌟' : '💪');
            document.getElementById('summaryTitle').textContent = stars === 3 ? 'Parfait ! Maîtrise totale !' : (passed ? 'Palier Validé !' : 'Continue de t\'entraîner !');
            document.getElementById('summaryText').textContent = passed
                ? `Tu as obtenu ${stars} étoile(s) sur ce niveau. Tu es prêt pour la suite !`
                : `Il faut au moins 3 bonnes réponses sur 5 pour valider le palier. Essaie encore !`;

            document.getElementById('summaryCorrect').textContent = `${correct} / ${FRACTION_ADVENTURE_QUESTIONS_PER_LEVEL}`;
            document.getElementById('summaryPoints').textContent = `+${fractionAdventureState.palierPoints}`;

            const btnNext = document.getElementById('btnNextLevel');
            if (passed && fractionAdventureState.currentLevel < FRACTION_ADVENTURE_LEVELS.length) {
                btnNext.classList.remove('hidden');
            } else {
                btnNext.classList.add('hidden');
            }
        }

        function fractionAdventureContinueNextLevel() {
            if (fractionAdventureState.currentLevel < FRACTION_ADVENTURE_LEVELS.length) {
                fractionAdventureStartLevel(fractionAdventureState.currentLevel + 1, fractionAdventureState.progressiveMode);
            } else {
                fractionAdventureShowMenu();
            }
        }

        function fractionAdventureRestartCurrentLevel() {
            fractionAdventureStartLevel(fractionAdventureState.currentLevel, fractionAdventureState.progressiveMode);
        }

        /**
         * MODALE AIDE-MÉMOIRE
         */
        function fractionAdventureOpenMemoModal() {
            document.getElementById('memoModal').classList.remove('hidden');
        }
        function fractionAdventureCloseMemoModal() {
            document.getElementById('memoModal').classList.add('hidden');
        }

        /**
         * SYNTHÉTISEUR AUDIO LÉGER (Web Audio API)
         */
        let fractionAdventureSoundEnabled = true;
        function fractionAdventureToggleSound() {
            fractionAdventureSoundEnabled = !fractionAdventureSoundEnabled;
            const btn = document.getElementById('soundToggle');
            if (btn) btn.textContent = fractionAdventureSoundEnabled ? '🔊' : '🔇';
        }

        function fractionAdventurePlayTone(type) {
            if (!fractionAdventureSoundEnabled) return;
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                const ctx = new AudioCtx();
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);

                if (type === 'success') {
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
                    osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
                    gain.gain.setValueAtTime(0.15, ctx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
                    osc.start();
                    osc.stop(ctx.currentTime + 0.25);
                } else if (type === 'error') {
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(220, ctx.currentTime);
                    osc.frequency.setValueAtTime(180, ctx.currentTime + 0.15);
                    gain.gain.setValueAtTime(0.12, ctx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
                    osc.start();
                    osc.stop(ctx.currentTime + 0.3);
                } else if (type === 'levelup') {
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
                    osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
                    osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2);
                    gain.gain.setValueAtTime(0.15, ctx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
                    osc.start();
                    osc.stop(ctx.currentTime + 0.4);
                }
            } catch (e) {}
        }

        // Initialisation au chargement
        let fractionAdventureInitialized = false;
        function fractionAdventureInit() {
            if (fractionAdventureInitialized) return;
            fractionAdventureInitialized = true;
            fractionAdventureRenderMenu();
        }
