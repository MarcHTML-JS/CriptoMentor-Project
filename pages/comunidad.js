(function () {
    'use strict';

    const STORAGE_POSTS = 'cm-community-posts';
    const STORAGE_REPLIES = 'cm-community-replies';
    const STORAGE_VOTES = 'cm-community-votes';
    const STORAGE_FOLLOWING = 'cm-community-following';
    const STORAGE_SAVED = 'cm-community-saved';

    const MIN = 60 * 1000;
    const HOUR = 3600 * 1000;
    const MONTHS_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

    const CATEGORIES = {
        mercado: 'Mercado diario',
        tecnico: 'Análisis técnico',
        estrategias: 'Estrategias',
        soporte: 'Soporte'
    };

    const ASSETS = {
        BTCUSD: { price: 48746.5, dec: 1, tf: '4H', name: 'Bitcoin' },
        ETHUSD: { price: 3142.8, dec: 2, tf: '4H', name: 'Ethereum' },
        SOLUSD: { price: 142.65, dec: 2, tf: '1H', name: 'Solana' },
        XAUUSD: { price: 2918.4, dec: 2, tf: '4H', name: 'Oro' },
        SPX500: { price: 6878.3, dec: 2, tf: '1D', name: 'S&P 500' },
        EURUSD: { price: 1.0842, dec: 4, tf: '1H', name: 'Euro / Dólar' }
    };

    const MARKET_META = {
        SPX500: { short: 'S&P', color: '#c4162e', label: 'Índice S&P 500' },
        BTCUSD: { short: 'BTC', color: '#f7931a', label: 'Bitcoin' },
        ETHUSD: { short: 'ETH', color: '#627eea', label: 'Ethereum' },
        SOLUSD: { short: 'SOL', color: '#9945ff', label: 'Solana' },
        XAUUSD: { short: 'XAU', color: '#b8860b', label: 'Oro spot' },
        EURUSD: { short: 'FX', color: '#0057b7', label: 'Euro / Dólar' }
    };

    const DEFAULT_ASSET_BY_CAT = {
        mercado: 'BTCUSD',
        tecnico: 'ETHUSD',
        estrategias: 'SPX500',
        soporte: 'EURUSD'
    };

    const DEFAULT_AVATAR = 'avatars/ape-cool.svg';
    const now = Date.now();

    const SEED_TOPICS = [
        {
            id: 'seed-1',
            cat: 'mercado',
            asset: 'SPX500',
            tf: '1D',
            chartTheme: 'dark',
            drawing: 'levels',
            title: 'Bolsas tranquilas, bonos bajo tensión. ¿Engaño?',
            body: 'Análisis del mercado | cierre de diciembre: bolsas tranquilas, bonos bajo tensión. ¿Una calma engañosa? Continúo en modo vacaciones, aprovechando estos días para revisar mi cartera de inversión, estudiar métricas y trabajar en la mejora de mi sistema de trading.\n\nLos mercados afrontan las últimas sesiones del año con aparente tranquilidad y un volumen de negociación cerca de un 21 % inferior a la media de las últimas 20 sesiones. Sin embargo, bajo esa calma encontramos señales que merecen especial atención.\n\n- Renta fija: la rentabilidad del bono estadounidense a 10 años se mantiene elevada, mientras que la del bono a 30 años sigue presionando al alza. Una financiación más cara podría pesar sobre las valoraciones bursátiles.\n- Inteligencia artificial: algunos proveedores están moderando sus compras de servidores y revisando sus planes de inversión. ¿Primeras señales de desaceleración tras meses de fuerte expansión?\n- Bitcoin y crédito privado: mientras los ETF de Bitcoin registran entradas de capital, persisten tensiones de liquidez puntuales en determinados fondos de crédito privado.\n- Amplitud del mercado: en las últimas sesiones hubo más acciones bajando que subiendo en la Bolsa de Nueva York, lo que refleja cierta debilidad interna detrás del índice.\n- Estacionalidad: enero presenta antecedentes históricamente favorables en los años preelectorales estadounidenses, aunque las estadísticas pasadas no garantizan resultados futuros.\n\nNiveles técnicos del S&P 500:\n\n- Resistencia: zona de los máximos recientes, entre la banda superior marcada en el gráfico y los picos previos.\n- Soportes: media móvil de 20 sesiones y banda inferior marcada en azul, primera zona de defensa compradora.\n- Mínimo previo relevante: último mínimo local que invalidaría la estructura alcista de corto plazo.\n\nLa tranquilidad del mercado no debe confundirse con la ausencia de riesgo. Será interesante observar cómo responde la renta variable cuando regresen los operadores y se normalice la liquidez en enero. ¿Ustedes ya ajustaron posiciones de cara al cambio de año?',
            author: 'JEdu1982',
            avatar: 'avatars/wolf-rogue.svg',
            createdAt: now - 27 * HOUR,
            votes: 109,
            replies: [
                { author: 'Sofía G.', avatar: 'avatars/cat-king.svg', text: 'Comparto lo del volumen. En los cierres de año muchas subas son solo recomposición de cartera, cuidado con confundirlas con demanda real.', createdAt: now - 22 * HOUR },
                { author: 'Martín P.', avatar: 'avatars/bull-boss.svg', text: 'Buen detalle el de los bonos. Si los rendimientos vuelven a subir con fuerza en enero, ese puede ser el catalizador que rompa la calma.', createdAt: now - 18 * HOUR }
            ]
        },
        {
            id: 'seed-2',
            cat: 'tecnico',
            asset: 'BTCUSD',
            tf: '4H',
            chartTheme: 'light',
            drawing: 'long',
            title: 'Análisis del gráfico de Bitcoin: estructura alcista mientras respete el soporte',
            body: 'Este es el gráfico de Bitcoin en temporalidad de 4 horas. El precio sigue construyendo mínimos crecientes por encima de la media móvil de 20 períodos, pero está entrando en una zona de congestión donde conviene no perseguir velas extendidas.\n\nMarqué en el gráfico las dos zonas de referencia: la caja superior (Top) como primer objetivo de toma parcial y la zona inferior (Bottom) como región de defensa de la estructura. Mi plan es esperar retrocesos hacia la zona media de valoración o una ruptura con volumen del último máximo.\n\nInvalidación de la idea: cierre de vela de 4H por debajo de Bottom con volumen vendedor creciente. Mientras eso no ocurra, la lectura principal sigue siendo alcista.',
            author: '8TG_X',
            avatar: 'avatars/ape-cool.svg',
            createdAt: now - 31 * HOUR,
            updatedAt: now - 26 * HOUR,
            votes: 47,
            replies: [
                { author: 'Valeria S.', avatar: 'avatars/fox-neon.svg', text: 'Muy clara la marca de Top y Bottom. Yo también prefiero entrar en retroceso, el ratio riesgo/beneficio mejora bastante.', createdAt: now - 20 * HOUR },
                { author: 'Pablo E.', avatar: 'avatars/ape-astronaut.svg', text: 'Gracias por poner la invalidación de forma explícita. Debería ser obligatorio en todos los análisis.', createdAt: now - 12 * HOUR },
                { author: 'Tomás I.', avatar: 'avatars/alien-chill.svg', text: 'En 1H se ve un pequeño doble suelo apoyándose en la media. Si lo respeta hoy, el objetivo superior queda cerca.', createdAt: now - 4 * HOUR }
            ]
        },
        {
            id: 'seed-3',
            cat: 'mercado',
            asset: 'XAUUSD',
            tf: '4H',
            chartTheme: 'light',
            drawing: 'trend',
            title: 'El oro corrige con moderación: zonas de demanda y línea de tendencia en juego',
            body: 'Las últimas jornadas de negociación continúan siendo complicadas para los metales: el dólar firme y el ajuste de posiciones de fin de año pesan sobre el oro, que retrocede desde los máximos de diciembre.\n\nAun así, la línea de tendencia ascendente que une los últimos mínimos sigue intacta en 4 horas. La zona entre la media móvil y esa directriz es la primera región donde observaría si aparece compra institucional.\n\nNo es momento de anticiparse con tamaño grande: prefiero ver un rechazo claro en esa directriz antes de pensar en continuidad alcista hacia máximos del mes.',
            author: 'MercadosSur',
            avatar: 'avatars/bull-boss.svg',
            createdAt: now - 17 * HOUR,
            votes: 22,
            replies: [
                { author: 'Carla D.', avatar: 'avatars/frog-hipster.svg', text: 'Coincido, el dólar está mandando esta semana. Buena paciencia para esperar el rechazo en la directriz.', createdAt: now - 9 * HOUR },
                { author: 'Lucía M.', avatar: 'avatars/panda-beats.svg', text: '¿Mirás también la correlación con plata? Veo que se mueven muy parejo en este tramo.', createdAt: now - 6 * HOUR }
            ]
        },
        {
            id: 'seed-4',
            cat: 'tecnico',
            asset: 'ETHUSD',
            tf: '4H',
            chartTheme: 'dark',
            drawing: 'trend',
            title: 'Ethereum respeta el canal ascendente en 4H: qué necesito ver para seguir sumando',
            body: 'ETH sigue respetando una directriz alcista limpia en temporalidad de 4 horas, con retrocesos que encuentran compradores cerca de la media de 20 períodos y volumen comprador en las velas de impulso.\n\nLo que más me gusta de esta estructura es que los retrocesos son poco profundos comparados con las subas previas. Es un síntoma de que la oferta no logra empujar el precio con facilidad.\n\nPara seguir sumando espero un cierre por encima del último máximo local y un retesteo exitoso de esa zona como soporte. Si pierde la directriz inferior, cancelo el escenario y espero nuevos niveles.',
            author: 'NorteCharts',
            avatar: 'avatars/fox-neon.svg',
            createdAt: now - 5 * HOUR,
            votes: 64,
            replies: [
                { author: 'Andrés V.', avatar: 'avatars/alien-chill.svg', text: 'Estoy mirando el mismo canal. Sumo que ETH/BTC dejó de hacer mínimos nuevos, lo cual acompaña.', createdAt: now - 3 * HOUR }
            ]
        },
        {
            id: 'seed-5',
            cat: 'estrategias',
            asset: 'SOLUSD',
            tf: '1H',
            chartTheme: 'light',
            drawing: 'long',
            title: 'Solana en compresión de volatilidad: cómo preparo la ruptura en 1 hora',
            body: 'SOL está comprimiendo la volatilidad dentro de un triángulo simétrico en 1 hora. Las velas se vuelven cada vez más pequeñas y el volumen baja de forma sostenida: suele preceder a un movimiento expansivo.\n\nEn lugar de adivinar la dirección, marqué dos escenarios. Si rompe la parte superior del rango con volumen superior a 1,5 veces el promedio de 20 velas, buscaré entrada en el retesteo hacia Top. Si pierde la base inferior, esperaré la zona de Bottom antes de evaluar cualquier rebote.\n\nLa clave en estos setups no es entrar primero, sino que el stop quede del lado correcto de la estructura.',
            author: 'DeltaQuant',
            avatar: 'avatars/wolf-rogue.svg',
            createdAt: now - 8 * HOUR,
            votes: 53,
            replies: [
                { author: 'Federico N.', avatar: 'avatars/robot-friend.svg', text: 'El punto del volumen de 1,5x es clave. Sin ese filtro terminé operando muchos triángulos falsos.', createdAt: now - 5 * HOUR },
                { author: 'Micaela T.', avatar: 'avatars/panda-beats.svg', text: 'Muy sano operar los dos escenarios sin casarse con una dirección. Se nota cuando un análisis es plan y no deseo.', createdAt: now - 2 * HOUR }
            ]
        },
        {
            id: 'seed-6',
            cat: 'tecnico',
            asset: 'BTCUSD',
            tf: '1H',
            chartTheme: 'light',
            drawing: 'levels',
            title: 'Cómo distinguir una ruptura válida de una falsa en temporalidad de una hora',
            body: 'Vengo registrando en mi bitácora las rupturas de soporte y resistencia en 1H y encontré tres filtros que redujeron muchísimo mis entradas apresuradas.\n\n1. Esperar el cierre de la vela fuera del nivel, no solo la mecha que lo perfora.\n2. Comparar el volumen de la vela de ruptura contra el promedio de las últimas 20 velas.\n3. Observar el retesteo: si el nivel recuperado actúa como soporte, la estructura gana validez real.\n\nEn el gráfico dejé marcadas las bandas de soporte y resistencia más relevantes de la semana. Perderse las primeras tres velas de una ruptura sale muchas veces más barato que terminar atrapado en una falsa. ¿Usan algún filtro extra, como ATR?',
            author: 'Valeria S.',
            avatar: 'avatars/fox-neon.svg',
            createdAt: now - 11 * HOUR,
            votes: 88,
            replies: [
                { author: 'Federico N.', avatar: 'avatars/robot-friend.svg', text: 'Agregaría revisar si el nivel coincide con máximos o mínimos de sesiones previas, suelen concentrar más liquidez.', createdAt: now - 9 * HOUR },
                { author: 'Carla D.', avatar: 'avatars/frog-hipster.svg', text: 'El punto 3 me cambió la operativa. Perder la primera vela de ruptura sale muchas veces más barato que entrar en una falsa.', createdAt: now - 7 * HOUR },
                { author: 'Diego R.', avatar: 'avatars/wolf-rogue.svg', text: 'Súper útil lo de las bandas de sesión. Lo estoy aplicando en cuenta demo hace dos semanas con buenos resultados de disciplina.', createdAt: now - 3 * HOUR }
            ]
        },
        {
            id: 'seed-7',
            cat: 'estrategias',
            asset: 'EURUSD',
            tf: '1H',
            chartTheme: 'dark',
            drawing: 'short',
            title: 'Regla de riesgo por operación: cómo calculo el tamaño de posición sin improvisar',
            body: 'Estoy ajustando mi plan en cuenta demo y quería unificar el cálculo de posición. Actualmente arriesgo un porcentaje fijo del capital por operación (entre 0,5% y 1%) y defino el stop según la estructura técnica, nunca según un monto arbitrario.\n\nLa fórmula que uso es simple: tamaño = riesgo en dólares dividido por la distancia al stop por unidad. Si el stop técnico queda más lejos, la posición es más chica y el riesgo monetario se mantiene constante.\n\nEn el ejemplo del gráfico, la entrada queda arriba de la estructura bajista y el stop justo detrás del último máximo relevante. Recién con ese stop definido decido cuántas unidades comprar o vender. ¿Qué relación riesgo/beneficio mínima exigen ustedes antes de tomar una operación?',
            author: 'Hernán L.',
            avatar: 'avatars/bull-boss.svg',
            createdAt: now - 14 * HOUR,
            votes: 112,
            replies: [
                { author: 'Micaela T.', avatar: 'avatars/panda-beats.svg', text: 'Yo no bajo de 1,5 a 1 como mínimo, y en promedio busco 2 a 1. Con esa proporción podés acertar menos de la mitad y aun así sostener expectativa positiva.', createdAt: now - 12 * HOUR },
                { author: 'Pablo E.', avatar: 'avatars/ape-astronaut.svg', text: 'Muy útil el detalle de definir primero el stop técnico y después la cantidad. Al revés siempre termina mal ajustado.', createdAt: now - 10 * HOUR },
                { author: 'Camila F.', avatar: 'avatars/frog-hipster.svg', text: 'Guardado para mi checklist previo a operar. Me faltaba justo la parte de recalcular unidades cuando cambia la volatilidad.', createdAt: now - 6 * HOUR }
            ]
        },
        {
            id: 'seed-8',
            cat: 'mercado',
            asset: 'EURUSD',
            tf: '1D',
            chartTheme: 'light',
            drawing: 'short',
            title: 'EURUSD bajo presión diaria: qué niveles invalidan el escenario bajista',
            body: 'El euro sigue cotizando por debajo de la media móvil de corto plazo en el gráfico diario, con rebotes débiles que no logran superar las resistencias anteriores.\n\nMientras el precio se mantenga por debajo de la banda superior marcada en azul, mi sesgo estructural es bajista y busco que el próximo rebote termine formando un máximo decreciente.\n\nPara quienes operan en temporalidades cortas, tener presente la dirección del diario evita pelear contra el flujo principal. El escenario bajista pierde validez con un cierre diario sólido por encima de la zona marcada.',
            author: 'LitoralFX',
            avatar: 'avatars/alien-chill.svg',
            createdAt: now - 32 * HOUR,
            votes: 29,
            replies: [
                { author: 'Hernán L.', avatar: 'avatars/bull-boss.svg', text: 'Buena lectura del contexto diario. Muchos pierden plata en 5 minutos por no mirar de dónde viene el precio.', createdAt: now - 19 * HOUR }
            ]
        },
        {
            id: 'seed-9',
            cat: 'soporte',
            asset: 'SPX500',
            tf: '1H',
            chartTheme: 'dark',
            drawing: 'levels',
            title: 'Cuenta de práctica y Multiplataforma: cómo usar la demo para probar estrategias',
            body: 'Para quienes están empezando, dejamos una guía rápida para practicar lectura de velas y gestión de riesgo sin arriesgar capital real.\n\n1. Usá la cuenta de demostración para probar el cálculo de posición con riesgo fijo antes de operar importes grandes.\n2. En la sección Multiplataforma podés cambiar temporalidades y observar la estructura de velas para practicar lectura de tendencia y soportes.\n3. La terminal completa de Operar te permite abrir, modificar y cerrar posiciones simuladas con órdenes de stop y objetivo.\n\nSi el saldo de práctica llega a cero, podés restablecerlo desde el menú de cuenta en cualquier momento. Cualquier duda sobre la plataforma, escribila en esta sala y te ayudamos.',
            author: 'Equipo CriptoMentor',
            avatar: 'avatars/robot-friend.svg',
            createdAt: now - 45 * HOUR,
            votes: 19,
            replies: [
                { author: 'Laura Q.', avatar: 'avatars/frog-hipster.svg', text: 'Perfecto, me queda claro para qué sirve cada sección. Lo pruebo hoy en Operar con órdenes de stop.', createdAt: now - 20 * HOUR }
            ]
        }
    ];

    /* ===== Utilidades ===== */
    function readJSON(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return fallback;
            const parsed = JSON.parse(raw);
            return parsed == null ? fallback : parsed;
        } catch (e) {
            return fallback;
        }
    }

    function writeJSON(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage no disponible */ }
    }

    function escapeHTML(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function normalizeText(value) {
        return String(value || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }

    function hashString(str) {
        let h = 2166136261 >>> 0;
        const s = String(str || '');
        for (let i = 0; i < s.length; i++) {
            h ^= s.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return h >>> 0;
    }

    function mulberry32(a) {
        let t = a >>> 0;
        return function () {
            t += 0x6D2B79F5;
            let r = Math.imul(t ^ (t >>> 15), 1 | t);
            r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
            return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
        };
    }

    function dateShort(ts) {
        const d = new Date(ts);
        if (Number.isNaN(d.getTime())) return '';
        const mon = MONTHS_ES[d.getMonth()];
        return mon.charAt(0).toUpperCase() + mon.slice(1) + ' ' + d.getDate();
    }

    function shortTimeAgo(ts) {
        const diff = Math.max(0, Date.now() - (Number(ts) || Date.now()));
        const mins = Math.floor(diff / MIN);
        if (mins < 1) return 'recién';
        if (mins < 60) return 'hace ' + mins + ' min';
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return 'hace ' + hrs + (hrs === 1 ? ' hora' : ' horas');
        const days = Math.floor(hrs / 24);
        if (days < 7) return 'hace ' + days + (days === 1 ? ' día' : ' días');
        return dateShort(ts);
    }

    function feedDateLabel(t) {
        if (t.updatedAt) {
            const label = shortTimeAgo(t.updatedAt);
            return 'Actualizado ' + (label === 'recién' ? 'recién' : label);
        }
        return shortTimeAgo(t.createdAt);
    }

    function dayKey(ts) {
        const d = new Date(ts);
        return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
    }

    function relativeDayLabel(ts) {
        const time = Number(ts) || Date.now();
        const nowMs = Date.now();
        const diff = Math.max(0, nowMs - time);
        const mins = Math.floor(diff / MIN);
        if (mins < 1) return 'recién';
        if (mins < 60) return 'hace ' + mins + ' min';
        const hrs = Math.floor(mins / 60);
        if (dayKey(time) !== dayKey(nowMs)) {
            const days = Math.max(1, Math.floor(hrs / 24));
            if (days === 1) return 'ayer';
            if (days < 7) return 'hace ' + days + ' días';
            return dateShort(time);
        }
        if (hrs < 1) return 'hace menos de 1 hora';
        return 'hace ' + hrs + (hrs === 1 ? ' hora' : ' horas');
    }

    function inlineBodyText(text) {
        const idx = text.indexOf(':');
        if (idx > 0 && idx <= 48) {
            const head = text.slice(0, idx).trim();
            if (head && head.split(' ').length <= 6) {
                return '<strong>' + escapeHTML(text.slice(0, idx)) + ':</strong>' + escapeHTML(text.slice(idx + 1));
            }
        }
        return escapeHTML(text);
    }

    function formatBodyHTML(body) {
        const normalized = String(body || '').replace(/\r\n?/g, '\n').trim();
        if (!normalized) return '';
        const blocks = normalized.split(/\n{2,}/);
        let leadUsed = false;
        const html = [];

        blocks.forEach((block) => {
            const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
            if (!lines.length) return;
            const isBullets = lines.every((l) => /^[-*\u2022]\s+/.test(l));
            const isOrdered = lines.every((l) => /^\d+[.)]\s+/.test(l));

            if (isBullets) {
                html.push('<ul class="body-list">' + lines.map((l) => (
                    '<li>' + inlineBodyText(l.replace(/^[-*\u2022]\s+/, '')) + '</li>'
                )).join('') + '</ul>');
            } else if (isOrdered) {
                html.push('<ol class="body-list body-ordered">' + lines.map((l) => (
                    '<li>' + inlineBodyText(l.replace(/^\d+[.)]\s+/, '')) + '</li>'
                )).join('') + '</ol>');
            } else {
                const text = lines.join(' ');
                if (!leadUsed) {
                    leadUsed = true;
                    const hookMatch = text.match(/^(.{20,}?[?!])(?:\s+|$)([\s\S]*)$/) || text.match(/^(.{20,}?\.)(?:\s+|$)([\s\S]*)$/);
                    if (hookMatch) {
                        html.push('<p class="body-lead">' + inlineBodyText(hookMatch[1]) + '</p>');
                        const rest = hookMatch[2].trim();
                        if (rest) html.push('<p>' + inlineBodyText(rest) + '</p>');
                        return;
                    }
                    html.push('<p class="body-lead">' + inlineBodyText(text) + '</p>');
                } else {
                    html.push('<p>' + inlineBodyText(text) + '</p>');
                }
            }
        });
        return html.join('');
    }

    function padCount(n) {
        const num = Math.max(0, Number(n) || 0);
        return num < 10 ? '0' + num : String(num);
    }

    function fmtPrice(value, dec) {
        try {
            return Number(value).toLocaleString('es-AR', {
                minimumFractionDigits: dec,
                maximumFractionDigits: dec
            });
        } catch (e) {
            return Number(value).toFixed(dec);
        }
    }

    function getCurrentAuthor() {
        const fallback = { name: 'usuario_google', avatar: DEFAULT_AVATAR };
        if (typeof window.getCMProfile === 'function') {
            const p = window.getCMProfile();
            let avatar = DEFAULT_AVATAR;
            if (Array.isArray(window.CM_AVATARS)) {
                const found = window.CM_AVATARS.find((a) => a.id === p.avatar);
                if (found) avatar = found.file;
            }
            return { name: p.username || fallback.name, avatar: avatar };
        }
        return fallback;
    }

    /* ===== Iconos SVG (sin emojis) ===== */
    const COMMENT_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><line x1="8" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="13" y2="14"/></svg>';
    const LIKE_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg>';
    const CLOSE_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
    const COMMENT_SMALL_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 15a3 3 0 0 1-3 3H9l-4 3v-3.5A3.5 3.5 0 0 1 3 14V7a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3z"/><path d="M7 8.5h10M7 11.5h6"/></svg>';
    const BOOKMARK_ICON = '<svg width="16" height="16" viewBox="4 2 16 20" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.2L5 21V4.5a1 1 0 0 1 1-1z"/></svg>';
    const THREAD_CLOSE_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="3" x2="21" y2="21"/><line x1="21" y1="3" x2="3" y2="21"/></svg>';
    const BOOST_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>';
    const SHARE_ICON = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
    const MORE_ICON = '<svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><circle cx="4" cy="10" r="2.3"/><circle cx="10" cy="10" r="2.3"/><circle cx="16" cy="10" r="2.3"/></svg>';
    const GET_CHART_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/></svg>';

    /* ===== Motor de gráficos financieros en canvas (16:9) ===== */
    const marketCache = new Map();

    function resolveAssetKey(topic) {
        if (topic && topic.asset && ASSETS[topic.asset]) return topic.asset;
        const byCat = DEFAULT_ASSET_BY_CAT[topic && topic.cat];
        return byCat && ASSETS[byCat] ? byCat : 'BTCUSD';
    }

    function normalizeTopicDefaults(raw) {
        const t = Object.assign({}, raw);
        t.id = String(t.id || '');
        t.cat = CATEGORIES[t.cat] ? t.cat : 'mercado';
        t.asset = resolveAssetKey(t);
        t.tf = t.tf || ASSETS[t.asset].tf;
        if (!t.chartTheme) t.chartTheme = (hashString(t.id) % 3 === 0) ? 'dark' : 'light';
        if (!t.drawing) {
            const modes = ['long', 'trend', 'levels', 'short'];
            t.drawing = modes[hashString(t.id + ':draw') % modes.length];
        }
        if (!t.avatar) t.avatar = DEFAULT_AVATAR;
        return t;
    }

    function buildMarketData(seedKey, targetPrice) {
        if (marketCache.has(seedKey)) return marketCache.get(seedKey);
        const rand = mulberry32(hashString(seedKey));
        const n = 72;
        const candles = [];
        let p = 100;
        const driftMode = rand();
        const baseVol = 0.0095;

        for (let i = 0; i < n; i++) {
            const prog = i / n;
            let drift = (driftMode - 0.42) * 0.005;
            if (prog > 0.55) drift += (rand() - 0.46) * 0.004;
            const shock = (rand() - 0.5) * 2 * baseVol;
            const open = p + (rand() - 0.5) * baseVol * 30;
            const close = Math.max(5, open * (1 + drift + shock));
            const wickUp = Math.abs(close - open) * (0.25 + rand() * 0.75) + close * baseVol * rand() * 0.65;
            const wickDown = Math.abs(close - open) * (0.25 + rand() * 0.75) + close * baseVol * rand() * 0.65;
            const high = Math.max(open, close) + wickUp;
            const low = Math.max(1, Math.min(open, close) - wickDown);
            const vol = (0.45 + rand() * 0.85 + Math.abs(close - open) / (close * baseVol) * 0.55);
            candles.push({ o: open, h: high, l: low, c: close, v: vol });
            p = close;
        }

        const scale = targetPrice / candles[n - 1].c;
        candles.forEach((k) => { k.o *= scale; k.h *= scale; k.l *= scale; k.c *= scale; });

        const sma = candles.map((_, i) => {
            if (i < 19) return null;
            let sum = 0;
            for (let j = i - 19; j <= i; j++) sum += candles[j].c;
            return sum / 20;
        });

        const maxVol = candles.reduce((m, k) => Math.max(m, k.v), 1);
        const data = { candles, sma, maxVol };
        marketCache.set(seedKey, data);
        return data;
    }

    function roundedRect(ctx, x, y, w, h, r) {
        const rr = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + rr, y);
        ctx.arcTo(x + w, y, x + w, y + h, rr);
        ctx.arcTo(x + w, y + h, x, y + h, rr);
        ctx.arcTo(x, y + h, x, y, rr);
        ctx.arcTo(x, y, x + w, y, rr);
        ctx.closePath();
    }

    function drawChart(canvas, topic, opts) {
        if (!canvas || !canvas.isConnected) return;
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const isDetail = !!(opts && opts.detail);
        const W = rect.width;
        const H = rect.height;
        const ratio = Math.max(2, Math.min(window.devicePixelRatio || 1, 3));
        const pxW = Math.round(W * ratio);
        const pxH = Math.round(H * ratio);
        if (canvas.width !== pxW || canvas.height !== pxH) {
            canvas.width = pxW;
            canvas.height = pxH;
        }

        const ctx = canvas.getContext('2d');
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

        const assetKey = resolveAssetKey(topic);
        const meta = ASSETS[assetKey];
        const isDark = isDetail || topic.chartTheme === 'dark';
        const pal = isDetail ? {
            bg: '#0f0f0f',
            grid: 'rgba(160, 170, 190, 0.085)',
            axis: '#2a2e39',
            text: '#9598a1',
            strong: '#d1d4dc',
            up: '#089981',
            down: '#f23645',
            volUp: 'rgba(8, 153, 129, 0.36)',
            volDown: 'rgba(242, 54, 69, 0.36)',
            ma: '#f0b90b',
            blue: '#2962ff',
            blueFill: 'rgba(41, 98, 255, 0.15)'
        } : (isDark ? {
            bg: '#131722',
            grid: 'rgba(160, 170, 190, 0.08)',
            axis: '#2a2e39',
            text: '#9598a1',
            strong: '#d1d4dc',
            up: '#089981',
            down: '#f23645',
            volUp: 'rgba(8, 153, 129, 0.36)',
            volDown: 'rgba(242, 54, 69, 0.36)',
            ma: '#f0b90b',
            blue: '#2962ff',
            blueFill: 'rgba(41, 98, 255, 0.15)'
        } : {
            bg: '#ffffff',
            grid: '#f0f3fa',
            axis: '#e0e3eb',
            text: '#787b86',
            strong: '#131722',
            up: '#089981',
            down: '#f23645',
            volUp: 'rgba(8, 153, 129, 0.25)',
            volDown: 'rgba(242, 54, 69, 0.25)',
            ma: '#f59331',
            blue: '#2962ff',
            blueFill: 'rgba(41, 98, 255, 0.12)'
        });

        ctx.fillStyle = pal.bg;
        ctx.fillRect(0, 0, W, H);

        const padL = isDetail ? Math.max(14, Math.round(W * 0.012)) : 10;
        const padR = isDetail ? Math.max(80, Math.min(110, Math.round(W * 0.06))) : Math.max(54, Math.round(W * 0.105));
        const padT = isDetail ? 48 : 32;
        const padB = isDetail ? Math.max(28, Math.round(H * 0.065)) : Math.max(20, Math.round(H * 0.078));
        const plotW = W - padL - padR;
        const plotH = H - padT - padB;
        const volH = plotH * 0.19;
        const priceBot = H - padB - volH - 6;
        const priceTop = padT;

        const data = buildMarketData('cm-chart:' + topic.id + ':' + assetKey + ':' + topic.drawing, meta.price);
        const candles = data.candles;
        const n = candles.length;

        let minP = Infinity;
        let maxP = -Infinity;
        candles.forEach((k) => {
            if (k.l < minP) minP = k.l;
            if (k.h > maxP) maxP = k.h;
        });
        const rawSpan = Math.max(maxP - minP, meta.price * 0.01);
        minP -= rawSpan * 0.1;
        maxP += rawSpan * 0.1;
        const yOf = (p) => priceBot - ((p - minP) / (maxP - minP)) * (priceBot - priceTop);

        const smallFont = isDetail ? Math.max(11, Math.min(15, Math.round(W * 0.0085))) : Math.max(9, Math.min(11, W * 0.02));
        const fontStack = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

        if (isDetail) {
            ctx.save();
            ctx.font = '800 ' + Math.round(plotH * 0.17) + 'px ' + fontStack;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(assetKey, padL + plotW * 0.5, priceTop + plotH * 0.45);
            ctx.restore();
        }

        // Grilla horizontal y eje de precios (formato es-AR: 48.746,5)
        ctx.font = smallFont + 'px ' + fontStack;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 5; i++) {
            const val = minP + ((maxP - minP) * i) / 5;
            const y = Math.round(yOf(val)) + 0.5;
            ctx.strokeStyle = pal.grid;
            ctx.beginPath();
            ctx.moveTo(padL, y);
            ctx.lineTo(W - padR, y);
            ctx.stroke();
            ctx.fillStyle = pal.text;
            ctx.fillText(fmtPrice(val, meta.dec), W - padR + 6, y);
        }

        // Grilla vertical y marcas de tiempo
        const timeLabels = topic.tf === '1D'
            ? ['Oct', 'Nov', 'Dic', 'Ene']
            : (String(topic.tf).indexOf('m') !== -1 ? ['10:00', '11:00', '12:00', '13:00'] : ['Lun', 'Mar', 'Mié', 'Jue']);
        ctx.textAlign = 'center';
        for (let i = 0; i < timeLabels.length; i++) {
            const x = padL + (plotW * (i + 0.5)) / timeLabels.length;
            const gx = Math.round(x) + 0.5;
            ctx.strokeStyle = pal.grid;
            ctx.beginPath();
            ctx.moveTo(gx, priceTop);
            ctx.lineTo(gx, H - padB);
            ctx.stroke();
            ctx.fillStyle = pal.text;
            ctx.fillText(timeLabels[i], x, H - padB / 2 - 1);
        }

        // Límites del eje
        ctx.strokeStyle = pal.axis;
        ctx.beginPath();
        ctx.moveTo(W - padR + 0.5, priceTop - 8);
        ctx.lineTo(W - padR + 0.5, H - padB);
        ctx.moveTo(padL, H - padB + 0.5);
        ctx.lineTo(W - padR, H - padB + 0.5);
        ctx.stroke();

        // Volumen
        const slot = plotW / n;
        const bodyW = Math.max(1.5, slot * 0.62);
        const volBase = H - padB - 1;
        candles.forEach((k, i) => {
            const cx = padL + slot * (i + 0.5);
            const up = k.c >= k.o;
            ctx.fillStyle = up ? pal.volUp : pal.volDown;
            const vh = (k.v / data.maxVol) * volH;
            ctx.fillRect(cx - bodyW / 2, volBase - vh, bodyW, vh);
        });

        // Velas japonesas
        candles.forEach((k, i) => {
            const cx = padL + slot * (i + 0.5);
            const up = k.c >= k.o;
            ctx.strokeStyle = up ? pal.up : pal.down;
            ctx.fillStyle = up ? pal.up : pal.down;
            ctx.lineWidth = Math.max(1, bodyW * 0.16);
            ctx.beginPath();
            ctx.moveTo(cx, yOf(k.h));
            ctx.lineTo(cx, yOf(k.l));
            ctx.stroke();
            const yO = yOf(k.o);
            const yC = yOf(k.c);
            const top = Math.min(yO, yC);
            const hgt = Math.max(1.4, Math.abs(yC - yO));
            ctx.fillRect(cx - bodyW / 2, top, bodyW, hgt);
        });

        // Media móvil simple (20)
        ctx.strokeStyle = pal.ma;
        ctx.lineWidth = Math.max(1.3, W * 0.003);
        ctx.lineJoin = 'round';
        ctx.beginPath();
        let started = false;
        data.sma.forEach((val, i) => {
            if (val == null) return;
            const cx = padL + slot * (i + 0.5);
            const cy = yOf(val);
            if (!started) { ctx.moveTo(cx, cy); started = true; }
            else ctx.lineTo(cx, cy);
        });
        ctx.stroke();

        // Dibujos técnicos (posiciones, tendencias, niveles)
        drawTechnicalOverlay(ctx, topic.drawing, {
            padL, plotW, priceTop, priceBot, yOf, slot, candles, minP, maxP, pal, smallFont, fontStack, meta
        });

        // Precio actual: línea punteada + etiqueta en eje derecho
        const last = candles[n - 1];
        const lastUp = last.c >= last.o;
        const lastColor = lastUp ? pal.up : pal.down;
        const lastY = Math.max(priceTop + 9, Math.min(priceBot - 9, yOf(last.c)));
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = lastColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padL, Math.round(lastY) + 0.5);
        ctx.lineTo(W - padR, Math.round(lastY) + 0.5);
        ctx.stroke();
        ctx.restore();

        const pillW = padR - 2;
        const pillH = Math.max(16, Math.min(20, H * 0.06));
        roundedRect(ctx, W - padR + 1, lastY - pillH / 2, pillW, pillH, 3);
        ctx.fillStyle = lastColor;
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 ' + Math.max(9, smallFont - 0.5) + 'px ' + fontStack;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(fmtPrice(last.c, meta.dec), W - padR + 1 + pillW / 2, lastY + 0.5);

        // Leyenda superior tipo TradingView
        const legendY = isDetail ? 24 : 17;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.font = '600 ' + (isDetail ? smallFont + 1 : Math.max(10, smallFont + 0.5)) + 'px ' + fontStack;
        const symText = assetKey + ' · ' + (topic.tf || meta.tf) + (isDetail ? ' · CriptoMentor' : '');
        ctx.fillStyle = pal.strong;
        ctx.fillText(symText, padL + 2, legendY);
        const symW = ctx.measureText(symText).width;

        const first = candles[0].o;
        const changePct = ((last.c - first) / first) * 100;
        const changeAbs = last.c - first;
        const sign = changePct >= 0 ? '+' : '';
        const chgText = sign + fmtPrice(changePct, 2) + '%  (' + sign + fmtPrice(changeAbs, meta.dec) + ')';
        ctx.font = '600 ' + (isDetail ? smallFont : Math.max(9, smallFont - 0.5)) + 'px ' + fontStack;
        ctx.fillStyle = changePct >= 0 ? pal.up : pal.down;
        if (symW + padL + 24 < W - padR - (isDetail ? 220 : 120)) {
            ctx.fillText(chgText, padL + symW + 12, legendY);
        }
    }

    function drawTechnicalOverlay(ctx, mode, env) {
        const { padL, plotW, priceTop, priceBot, yOf, slot, candles, minP, maxP, pal, smallFont, fontStack, meta } = env;
        const span = maxP - minP;
        ctx.save();

        const drawZone = (pA, pB, x0f, x1f, label) => {
            const yA = yOf(Math.max(pA, pB));
            const yB = yOf(Math.min(pA, pB));
            const x0 = padL + plotW * x0f;
            const x1 = padL + plotW * x1f;
            const h = Math.max(6, yB - yA);
            ctx.fillStyle = pal.blueFill;
            ctx.fillRect(x0, yA, x1 - x0, h);
            ctx.strokeStyle = pal.blue;
            ctx.lineWidth = 1;
            ctx.strokeRect(x0, yA, x1 - x0, h);
            if (label) {
                ctx.font = '600 ' + Math.max(9, smallFont) + 'px ' + fontStack;
                ctx.fillStyle = pal.blue;
                ctx.textAlign = 'left';
                ctx.textBaseline = 'bottom';
                ctx.fillText(label, x0 + 3, Math.max(priceTop + 10, yA - 3));
            }
        };

        if (mode === 'long' || mode === 'short') {
            // Herramienta de posición: cajas Top y Bottom con niveles proyectados
            const entryIdx = Math.floor(candles.length * 0.46);
            const entry = candles[entryIdx].c;
            const topP = mode === 'long' ? entry + span * 0.24 : entry + span * 0.12;
            const botP = mode === 'long' ? entry - span * 0.12 : entry - span * 0.24;
            drawZone(topP + span * 0.05, topP - span * 0.03, 0.42, 0.93, 'Top');
            drawZone(botP + span * 0.03, botP - span * 0.05, 0.30, 0.93, 'Bottom');

            // Línea de entrada punteada
            ctx.save();
            ctx.setLineDash([4, 3]);
            ctx.strokeStyle = pal.blue;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            const yE = yOf(entry);
            ctx.moveTo(padL + plotW * 0.38, yE);
            ctx.lineTo(padL + plotW * 0.96, yE);
            ctx.stroke();
            ctx.restore();

            // Etiquetas de nivel junto a la caja (estilo 48.746,5)
            ctx.font = '600 ' + Math.max(9, smallFont - 0.5) + 'px ' + fontStack;
            ctx.fillStyle = pal.blue;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(fmtPrice(entry, meta.dec), padL + plotW * 0.47, yE - 10);

            // Flecha direccional del impulso esperado
            const ax0 = padL + plotW * 0.44;
            const ay0 = mode === 'long' ? yOf(botP + span * 0.02) : yOf(topP - span * 0.02);
            const ax1 = padL + plotW * 0.78;
            const ay1 = mode === 'long' ? yOf(topP - span * 0.01) : yOf(botP + span * 0.01);
            ctx.strokeStyle = pal.blue;
            ctx.fillStyle = pal.blue;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(ax0, ay0);
            ctx.lineTo(ax1, ay1);
            ctx.stroke();
            const ang = Math.atan2(ay1 - ay0, ax1 - ax0);
            ctx.beginPath();
            ctx.moveTo(ax1, ay1);
            ctx.lineTo(ax1 - 10 * Math.cos(ang - 0.42), ay1 - 10 * Math.sin(ang - 0.42));
            ctx.lineTo(ax1 - 10 * Math.cos(ang + 0.42), ay1 - 10 * Math.sin(ang + 0.42));
            ctx.closePath();
            ctx.fill();
        } else if (mode === 'trend') {
            // Línea de tendencia diagonal sobre mínimos (o máximos) + canal proyectado
            const findExtreme = (start, end, isMin) => {
                let best = start;
                for (let i = start + 1; i <= end; i++) {
                    if (isMin ? candles[i].l < candles[best].l : candles[i].h > candles[best].h) best = i;
                }
                return best;
            };
            const isBull = candles[candles.length - 1].c >= candles[0].o;
            const a = findExtreme(2, 18, isBull);
            const b = findExtreme(24, 44, isBull);
            const valA = isBull ? candles[a].l : candles[a].h;
            const valB = isBull ? candles[b].l : candles[b].h;
            const xA = padL + slot * (a + 0.5);
            const xB = padL + slot * (b + 0.5);
            const yA = yOf(valA);
            const yB = yOf(valB);
            const slope = (yB - yA) / (xB - xA);
            const xEnd = padL + plotW * 0.98;
            const yEnd = Math.max(priceTop + 8, Math.min(priceBot - 8, yB + slope * (xEnd - xB)));

            ctx.strokeStyle = pal.blue;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(xA, yA);
            ctx.lineTo(xEnd, yEnd);
            ctx.stroke();

            // Canal paralelo superior (proyección)
            const chOffset = Math.min(priceBot - priceTop, Math.abs(priceBot - priceTop) * 0.32);
            const dir = isBull ? -1 : 1;
            ctx.save();
            ctx.setLineDash([5, 4]);
            ctx.lineWidth = 1.4;
            ctx.strokeStyle = pal.blue;
            ctx.beginPath();
            ctx.moveTo(xB, yB + dir * chOffset);
            ctx.lineTo(xEnd, Math.max(priceTop + 8, Math.min(priceBot - 8, yEnd + dir * chOffset)));
            ctx.stroke();
            ctx.restore();
        } else {
            // Niveles horizontales de soporte y resistencia con bandas
            const resP = maxP - span * 0.12;
            const supP = minP + span * 0.13;
            drawZone(resP + span * 0.025, resP - span * 0.025, 0.08, 0.97, '');
            drawZone(supP + span * 0.025, supP - span * 0.025, 0.08, 0.97, '');

            ctx.font = '600 ' + Math.max(9, smallFont - 0.5) + 'px ' + fontStack;
            ctx.fillStyle = pal.blue;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'bottom';
            ctx.fillText('Resistencia', padL + plotW * 0.1, yOf(resP + span * 0.025) - 3);
            ctx.textBaseline = 'top';
            ctx.fillText('Soporte', padL + plotW * 0.1, yOf(supP - span * 0.025) + 4);
        }

        ctx.restore();
    }

    /* ===== Lógica del feed y diálogos ===== */
    function initCommunity() {
        const listEl = document.getElementById('topicList');
        const emptyEl = document.getElementById('emptyTopics');
        const countEl = document.getElementById('feedCount');
        const searchEl = document.getElementById('topicSearch');
        const sortEl = document.getElementById('topicSort');
        const tabs = Array.from(document.querySelectorAll('.filter-tab[data-cat]'));
        const resetBtn = document.getElementById('resetFiltersBtn');
        const openComposerBtn = document.getElementById('openComposerBtn');

        const postDialog = document.getElementById('postDialog');
        const postForm = document.getElementById('postForm');
        const titleEl = document.getElementById('postTitle');
        const catEl = document.getElementById('postCategory');
        const assetEl = document.getElementById('postAsset');
        const bodyEl = document.getElementById('postBody');
        const feedbackEl = document.getElementById('postFeedback');

        const threadDialog = document.getElementById('threadDialog');
        const threadContent = document.getElementById('threadDialogContent');

        if (!listEl) return;

        let userPosts = readJSON(STORAGE_POSTS, []);
        if (!Array.isArray(userPosts)) userPosts = [];
        const extraReplies = readJSON(STORAGE_REPLIES, {}) || {};
        const votedArr = readJSON(STORAGE_VOTES, []);
        const votedIds = new Set(Array.isArray(votedArr) ? votedArr.map(String) : []);
        const followedArr = readJSON(STORAGE_FOLLOWING, []);
        const followedAuthors = new Set(Array.isArray(followedArr) ? followedArr.map(String) : []);
        const savedArr = readJSON(STORAGE_SAVED, []);
        const savedIds = new Set(Array.isArray(savedArr) ? savedArr.map(String) : []);
        let threadNoticeTimer = null;

        let currentCat = 'all';
        let searchQuery = '';
        let sortBy = 'recent';
        let activeThreadId = null;
        let flashId = null;
        let flashTimer = null;
        const topicMap = new Map();

        function saveReplies() { writeJSON(STORAGE_REPLIES, extraReplies); }
        function savePosts() { writeJSON(STORAGE_POSTS, userPosts); }
        function saveVotes() { writeJSON(STORAGE_VOTES, Array.from(votedIds)); }
        function saveFollowing() { writeJSON(STORAGE_FOLLOWING, Array.from(followedAuthors)); }
        function saveSaved() { writeJSON(STORAGE_SAVED, Array.from(savedIds)); }

        function allTopics() {
            const merged = [];
            const mapReplies = (t) => {
                const extra = Array.isArray(extraReplies[t.id]) ? extraReplies[t.id] : [];
                const base = Array.isArray(t.replies) ? t.replies : [];
                return base.concat(extra);
            };

            userPosts.forEach((p) => {
                const t = normalizeTopicDefaults(Object.assign({}, p, { own: true, replies: mapReplies(p) }));
                t.effectiveVotes = (Number(p.votes) || 0) + (votedIds.has(t.id) ? 1 : 0);
                merged.push(t);
            });
            SEED_TOPICS.forEach((s) => {
                const t = normalizeTopicDefaults(Object.assign({}, s, { own: false, replies: mapReplies(s) }));
                t.effectiveVotes = (Number(s.votes) || 0) + (votedIds.has(t.id) ? 1 : 0);
                merged.push(t);
            });

            topicMap.clear();
            merged.forEach((t) => topicMap.set(t.id, t));
            return merged;
        }

        function visibleTopics() {
            const q = normalizeText(searchQuery.trim());
            const items = allTopics().filter((t) => {
                if (currentCat !== 'all' && t.cat !== currentCat) return false;
                if (!q) return true;
                const assetName = ASSETS[t.asset] ? ASSETS[t.asset].name : '';
                const haystack = normalizeText(t.title + ' ' + t.body + ' ' + t.author + ' ' + t.asset + ' ' + assetName + ' ' + (t.tf || '') + ' ' + (CATEGORIES[t.cat] || ''));
                return haystack.indexOf(q) !== -1;
            });

            items.sort((a, b) => {
                if (sortBy === 'votes') {
                    if (b.effectiveVotes !== a.effectiveVotes) return b.effectiveVotes - a.effectiveVotes;
                    return (b.createdAt || 0) - (a.createdAt || 0);
                }
                if (sortBy === 'replies') {
                    if (b.replies.length !== a.replies.length) return b.replies.length - a.replies.length;
                    return (b.createdAt || 0) - (a.createdAt || 0);
                }
                const ta = b.updatedAt || b.createdAt || 0;
                const tb = a.updatedAt || a.createdAt || 0;
                return ta - tb;
            });
            return items;
        }

        function cardHTML(t) {
            const voted = votedIds.has(t.id);
            const idAttr = escapeHTML(t.id);
            const titleEsc = escapeHTML(t.title);
            const authorEsc = escapeHTML(t.author || 'Anónimo');
            const bodyEsc = escapeHTML(String(t.body || '').replace(/\s+/g, ' ').trim());
            const replyCount = t.replies.length;
            const classes = 'idea-card' + (flashId && flashId === t.id ? ' is-flash' : '');

            return (
                '<article class="' + classes + '" data-id="' + idAttr + '">' +
                    '<button type="button" class="idea-media" data-open-thread="' + idAttr + '" aria-label="Ver análisis: ' + titleEsc + '">' +
                        '<canvas data-chart-for="' + idAttr + '" role="img" aria-label="Gráfico de ' + escapeHTML(t.asset) + ' en ' + escapeHTML(t.tf) + '"></canvas>' +
                    '</button>' +
                    '<h3 class="idea-title">' +
                        '<button type="button" class="idea-title-btn" data-open-thread="' + idAttr + '">' + titleEsc + '</button>' +
                    '</h3>' +
                    '<p class="idea-excerpt">' + bodyEsc + '</p>' +
                    '<div class="idea-footer">' +
                        '<div class="idea-byline">' +
                            '<span class="idea-author">por ' + authorEsc + '</span>' +
                            '<span class="idea-date">' + escapeHTML(feedDateLabel(t)) + '</span>' +
                        '</div>' +
                        '<div class="idea-stats">' +
                            '<button type="button" class="stat-btn stat-comments" data-open-thread="' + idAttr + '" aria-label="Ver comentarios (' + replyCount + ')" title="Comentarios">' +
                                COMMENT_ICON + '<span>' + padCount(replyCount) + '</span>' +
                            '</button>' +
                            '<button type="button" class="stat-btn stat-vote' + (voted ? ' voted' : '') + '" data-vote-id="' + idAttr + '" aria-pressed="' + (voted ? 'true' : 'false') + '" aria-label="Votar como útil" title="Me gusta">' +
                                LIKE_ICON + '<span class="vote-count">' + padCount(t.effectiveVotes) + '</span>' +
                            '</button>' +
                        '</div>' +
                    '</div>' +
                '</article>'
            );
        }

        function paintFeedCanvases() {
            if (!listEl) return;
            listEl.querySelectorAll('canvas[data-chart-for]').forEach((canvas) => {
                const id = canvas.getAttribute('data-chart-for');
                const t = topicMap.get(id);
                if (t) drawChart(canvas, t);
            });
        }

        function paintThreadCanvas() {
            if (!threadDialog || !threadDialog.open || !activeThreadId) return;
            const t = topicMap.get(activeThreadId);
            const canvas = threadContent ? threadContent.querySelector('canvas[data-thread-chart]') : null;
            if (t && canvas) drawChart(canvas, Object.assign({}, t, { chartTheme: 'dark' }), { detail: true });
        }

        function renderTopics() {
            const items = visibleTopics();
            const total = allTopics().length;
            listEl.innerHTML = items.map(cardHTML).join('');
            if (emptyEl) emptyEl.hidden = items.length > 0;

            if (countEl) {
                if (items.length === total) {
                    countEl.textContent = total + (total === 1 ? ' idea publicada' : ' ideas publicadas');
                } else {
                    countEl.textContent = items.length + ' de ' + total + (total === 1 ? ' idea' : ' ideas');
                }
            }
            paintFeedCanvases();
        }

        function setCategory(cat) {
            currentCat = cat || 'all';
            tabs.forEach((tab) => {
                const active = (tab.dataset.cat || 'all') === currentCat;
                tab.classList.toggle('active', active);
                tab.setAttribute('aria-pressed', active ? 'true' : 'false');
            });
            renderTopics();
        }

        function resetFilters() {
            searchQuery = '';
            if (searchEl) searchEl.value = '';
            sortBy = 'recent';
            if (sortEl) sortEl.value = 'recent';
            setCategory('all');
        }

        function updateVoteUI(id) {
            const t = topicMap.get(id);
            if (!t) return;
            const voted = votedIds.has(id);
            document.querySelectorAll('[data-vote-id]').forEach((btn) => {
                if (btn.getAttribute('data-vote-id') !== id) return;
                btn.classList.toggle('voted', voted);
                btn.setAttribute('aria-pressed', voted ? 'true' : 'false');
                const span = btn.querySelector('.vote-count');
                if (span) span.textContent = btn.classList.contains('btn-thread-boost') ? String(t.effectiveVotes) : padCount(t.effectiveVotes);
            });
        }

        function toggleVote(id) {
            const t = topicMap.get(id);
            if (!t) return;
            if (votedIds.has(id)) votedIds.delete(id);
            else votedIds.add(id);
            t.effectiveVotes = (Number(t.votes) || 0) + (votedIds.has(id) ? 1 : 0);
            saveVotes();
            updateVoteUI(id);
            if (sortBy === 'votes') renderTopics();
        }

        function threadTagsHTML(t) {
            const catTag = {
                mercado: 'Análisis fundamental',
                tecnico: 'Análisis técnico',
                estrategias: 'Estrategia',
                soporte: 'Educación'
            }[t.cat] || 'Mercado';
            const tags = [
                { label: catTag, cat: t.cat },
                { label: t.asset, tag: t.asset },
                { label: t.tf || ASSETS[t.asset].tf, tag: t.tf || ASSETS[t.asset].tf }
            ];
            return tags.map((tg) => {
                if (tg.cat) {
                    return '<button type="button" class="thread-tag" data-goto-cat="' + escapeHTML(tg.cat) + '" title="Ver publicaciones de la sala">' + escapeHTML(tg.label) + '</button>';
                }
                return '<button type="button" class="thread-tag" data-goto-tag="' + escapeHTML(tg.tag) + '" title="Buscar ' + escapeHTML(tg.label) + ' en la comunidad">' + escapeHTML(tg.label) + '</button>';
            }).join('');
        }

        function relatedTopicsHTML(t) {
            const pool = allTopics().filter((x) => x.id !== t.id);
            const sameCat = pool.filter((x) => x.cat === t.cat);
            const others = pool.filter((x) => x.cat !== t.cat);
            const picks = sameCat.concat(others).slice(0, 3);
            if (!picks.length) return '';
            return (
                '<div class="thread-related">' +
                    '<h4>Más ideas para leer</h4>' +
                    '<div class="thread-related-list">' +
                        picks.map((r) => (
                            '<button type="button" class="thread-related-item" data-open-thread="' + escapeHTML(r.id) + '">' +
                                '<span class="thread-related-title">' + escapeHTML(r.title) + '</span>' +
                                '<span class="thread-related-meta">por ' + escapeHTML(r.author || 'Anónimo') + ' · ' + escapeHTML(relativeDayLabel(r.createdAt)) + '</span>' +
                            '</button>'
                        )).join('') +
                    '</div>' +
                '</div>'
            );
        }

        function threadHTML(t) {
            const voted = votedIds.has(t.id);
            const idAttr = escapeHTML(t.id);
            const catLabel = CATEGORIES[t.cat] || CATEGORIES.mercado;
            const authorName = t.author || 'Anónimo';
            const following = followedAuthors.has(authorName);
            const market = MARKET_META[t.asset] || MARKET_META.BTCUSD;
            const replyCount = t.replies.length;
            let repliesHTML;

            if (!replyCount) {
                repliesHTML = '<p class="reply-empty">Todavía no hay comentarios en esta publicación. Sé la primera persona en aportar una lectura con argumentos.</p>';
            } else {
                repliesHTML = '<div class="reply-list">' + t.replies.map((r) => (
                    '<div class="reply-item">' +
                        '<span class="reply-avatar"><img src="' + escapeHTML(r.avatar || DEFAULT_AVATAR) + '" alt="" loading="lazy"></span>' +
                        '<div class="reply-content">' +
                            '<div class="reply-head">' +
                                '<strong>' + escapeHTML(r.author || 'Anónimo') + '</strong>' +
                                '<span class="reply-time">' + escapeHTML(relativeDayLabel(r.createdAt)) + '</span>' +
                            '</div>' +
                            '<p class="reply-text">' + escapeHTML(r.text || '') + '</p>' +
                        '</div>' +
                    '</div>'
                )).join('') + '</div>';
            }

            const baseSaves = (hashString(t.id + '-saves') % 5) + 1;
            const savedCount = baseSaves + (savedIds.has(t.id) ? 1 : 0);

            return (
                '<div class="thread-sheet">' +
                    '<button type="button" class="thread-close-btn" data-close-dialog="threadDialog" aria-label="Cerrar hilo" title="Cerrar">' + THREAD_CLOSE_ICON + '</button>' +
                    '<div class="thread-top">' +
                        '<div class="thread-meta-bar">' +
                            '<div class="thread-head-meta">' +
                                '<span class="thread-asset-badge" style="background-color:' + market.color + '" aria-hidden="true">' + escapeHTML(market.short) + '</span>' +
                                '<span class="thread-market-name">' + escapeHTML(market.label) + '</span>' +
                                '<span class="thread-time-ago">' + escapeHTML(relativeDayLabel(t.updatedAt || t.createdAt)) + '</span>' +
                            '</div>' +
                        '</div>' +
                        '<h2 class="thread-title" id="threadDialogTitle">' + escapeHTML(t.title) + '</h2>' +
                        '<div class="thread-chart-wrap">' +
                            '<canvas data-thread-chart="' + idAttr + '" role="img" aria-label="Gráfico de ' + escapeHTML(t.asset) + '"></canvas>' +
                        '</div>' +
                    '</div>' +

                    '<div class="thread-narrow">' +
                        '<div class="thread-actions">' +
                            '<div class="thread-actions-main">' +
                                '<div class="thread-actions-left">' +
                                    '<button type="button" class="thread-pill-btn" data-scroll-comments="1" title="Ir a los comentarios" aria-label="Ir a los comentarios (' + replyCount + ')">' +
                                        COMMENT_SMALL_ICON + '<span>' + replyCount + '</span>' +
                                    '</button>' +
                                    '<button type="button" class="btn-get-chart" data-download-chart="1" title="Descargar el gráfico en PNG">' + GET_CHART_ICON + '<span class="get-chart-label">Conseguir este gráfico</span></button>' +
                                    '<button type="button" class="btn-thread-save' + (savedIds.has(t.id) ? ' saved' : '') + '" data-save-id="' + idAttr + '" aria-pressed="' + (savedIds.has(t.id) ? 'true' : 'false') + '" title="Guardar en favoritos" aria-label="Guardar en favoritos">' +
                                        BOOKMARK_ICON + '<span class="save-count">' + savedCount + '</span>' +
                                    '</button>' +
                                    '<div class="thread-more-wrap">' +
                                        '<button type="button" class="thread-icon-btn" data-toggle-more="1" aria-expanded="false" aria-label="Más opciones" title="Más opciones">' + MORE_ICON + '</button>' +
                                        '<div class="thread-more-menu" hidden>' +
                                            '<button type="button" data-share-thread="1">Copiar enlace</button>' +
                                            '<button type="button" data-download-chart="1">Descargar gráfico PNG</button>' +
                                            '<button type="button" data-goto-cat="' + escapeHTML(t.cat) + '">Ir a ' + escapeHTML(catLabel) + '</button>' +
                                        '</div>' +
                                    '</div>' +
                                '</div>' +
                                '<button type="button" class="btn-thread-boost' + (voted ? ' voted' : '') + '" data-vote-id="' + idAttr + '" aria-pressed="' + (voted ? 'true' : 'false') + '" title="Impulsar esta idea" aria-label="Impulsar esta idea">' +
                                    BOOST_ICON + '<span class="vote-count">' + t.effectiveVotes + '</span>' +
                                '</button>' +
                            '</div>' +
                            '<div class="thread-actions-side">' +
                                '<div class="thread-author-mini">' +
                                    '<span class="thread-author-avatar"><img src="' + escapeHTML(t.avatar || DEFAULT_AVATAR) + '" alt=""></span>' +
                                    '<span class="thread-author-name">' + escapeHTML(authorName) + '</span>' +
                                '</div>' +
                                '<button type="button" class="btn-follow' + (following ? ' is-following' : '') + '" data-follow-author="' + escapeHTML(authorName) + '" aria-pressed="' + (following ? 'true' : 'false') + '">' +
                                    (following ? 'Siguiendo' : 'Seguir') +
                                '</button>' +
                            '</div>' +
                        '</div>' +
                        '<p class="thread-inline-feedback" role="status" aria-live="polite"></p>' +

                        '<div class="thread-grid">' +
                            '<div class="thread-main-col">' +
                                '<article class="thread-fulltext">' + formatBodyHTML(t.body) + '</article>' +
                                '<section class="thread-replies" id="threadReplies" aria-label="Comentarios de la publicación">' +
                                    '<h3>Comentarios (' + replyCount + ')</h3>' +
                                    repliesHTML +
                                    '<form class="reply-form" data-id="' + idAttr + '" novalidate>' +
                                        '<label for="threadReplyInput">Escribir una respuesta</label>' +
                                        '<textarea id="threadReplyInput" name="reply" rows="3" maxlength="600" placeholder="Compartí tu lectura técnica, tus niveles o tu pregunta..." required></textarea>' +
                                        '<div class="reply-form-foot">' +
                                            '<span class="reply-feedback" id="replyFeedback" role="status"></span>' +
                                            '<button type="submit" class="btn-primary">Publicar respuesta</button>' +
                                        '</div>' +
                                    '</form>' +
                                '</section>' +
                            '</div>' +

                            '<aside class="thread-sidebar" aria-label="Etiquetas, ideas relacionadas y aviso legal">' +
                                '<div class="thread-also">' +
                                    '<span class="thread-also-label">También en:</span> ' +
                                    '<button type="button" class="thread-link" data-goto-cat="' + escapeHTML(t.cat) + '">' + escapeHTML(catLabel) + '</button>' +
                                '</div>' +
                                '<div class="thread-tags">' + threadTagsHTML(t) + '</div>' +
                                '<div class="thread-disclaimer">' +
                                    '<h4>Exención de responsabilidad</h4>' +
                                    '<p>Las publicaciones de la comunidad expresan opiniones personales y no constituyen, ni deben considerarse como, asesoramiento o recomendaciones financieras, de inversión, de trading u otro tipo, proporcionadas o respaldadas por CriptoMentor. ' +
                                        '<button type="button" class="thread-link thread-terms-btn" data-toggle-terms="1" aria-expanded="false">Condiciones de uso.</button></p>' +
                                    '<p class="thread-terms-extra" hidden>Al participar aceptás compartir análisis con fines educativos, sin promesas de rendimiento ni asesoramiento personalizado. Operá con gestión de riesgo y contrastá la información antes de tomar decisiones.</p>' +
                                '</div>' +
                                relatedTopicsHTML(t) +
                            '</aside>' +
                        '</div>' +
                    '</div>' +
                '</div>'
            );
        }

        function openThread(id) {
            const all = allTopics();
            const t = all.find((x) => x.id === id) || topicMap.get(id);
            if (!t || !threadDialog || !threadContent) return;
            activeThreadId = t.id;
            threadContent.innerHTML = threadHTML(t);
            openDialog(threadDialog);
            threadDialog.scrollTop = 0;
            paintThreadCanvas();
        }

        function showThreadNotice(text) {
            if (!threadContent) return;
            const el = threadContent.querySelector('.thread-inline-feedback');
            if (!el) return;
            el.textContent = text || '';
            el.classList.toggle('visible', Boolean(text));
            clearTimeout(threadNoticeTimer);
            if (text) {
                threadNoticeTimer = setTimeout(() => {
                    el.textContent = '';
                    el.classList.remove('visible');
                }, 3200);
            }
        }

        function downloadThreadChart() {
            if (!threadContent || !activeThreadId) return;
            const canvas = threadContent.querySelector('canvas[data-thread-chart]');
            const t = topicMap.get(activeThreadId);
            if (!canvas || !canvas.width) return;
            const filename = 'CriptoMentor-' + (t ? t.asset : 'grafico') + '-analisis.png';
            const triggerDownload = (href) => {
                const a = document.createElement('a');
                a.href = href;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                a.remove();
            };
            try {
                if (typeof canvas.toBlob === 'function') {
                    canvas.toBlob((blob) => {
                        if (blob) {
                            const url = URL.createObjectURL(blob);
                            triggerDownload(url);
                            setTimeout(() => URL.revokeObjectURL(url), 4000);
                        } else {
                            triggerDownload(canvas.toDataURL('image/png'));
                        }
                    }, 'image/png');
                } else {
                    triggerDownload(canvas.toDataURL('image/png'));
                }
                showThreadNotice('Gráfico descargado en formato PNG.');
            } catch (err) {
                showThreadNotice('No se pudo descargar el gráfico en este navegador.');
            }
        }

        function shareThreadLink() {
            if (!activeThreadId) return;
            const url = window.location.origin + window.location.pathname + '#idea=' + encodeURIComponent(activeThreadId);
            const done = () => showThreadNotice('Enlace de la publicación copiado al portapapeles.');
            const fallbackCopy = () => {
                try {
                    const ta = document.createElement('textarea');
                    ta.value = url;
                    ta.style.position = 'fixed';
                    ta.style.opacity = '0';
                    document.body.appendChild(ta);
                    ta.select();
                    document.execCommand('copy');
                    ta.remove();
                    done();
                } catch (e) {
                    showThreadNotice('Enlace listo: ' + url);
                }
            };
            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                navigator.clipboard.writeText(url).then(done, fallbackCopy);
            } else {
                fallbackCopy();
            }
        }

        function updateFollowUI(author) {
            const following = followedAuthors.has(author);
            document.querySelectorAll('[data-follow-author]').forEach((btn) => {
                if (btn.getAttribute('data-follow-author') !== author) return;
                btn.classList.toggle('is-following', following);
                btn.setAttribute('aria-pressed', following ? 'true' : 'false');
                btn.textContent = following ? 'Siguiendo' : 'Seguir';
            });
        }

        function toggleFollowAuthor(author) {
            if (!author) return;
            if (followedAuthors.has(author)) followedAuthors.delete(author);
            else followedAuthors.add(author);
            saveFollowing();
            updateFollowUI(author);
        }

        function toggleSaveTopic(id) {
            if (!id || !topicMap.has(id)) return;
            const t = topicMap.get(id);
            if (savedIds.has(id)) savedIds.delete(id);
            else savedIds.add(id);
            saveSaved();
            const baseSaves = (hashString(t.id + '-saves') % 5) + 1;
            const isSaved = savedIds.has(id);
            const count = baseSaves + (isSaved ? 1 : 0);
            document.querySelectorAll('[data-save-id]').forEach((btn) => {
                if (btn.getAttribute('data-save-id') !== id) return;
                btn.classList.toggle('saved', isSaved);
                btn.setAttribute('aria-pressed', isSaved ? 'true' : 'false');
                const span = btn.querySelector('.save-count');
                if (span) span.textContent = count;
            });
            showThreadNotice(isSaved ? 'Publicación guardada en favoritos.' : 'Publicación quitada de favoritos.');
        }

        function gotoCategory(cat) {
            closeDialog(threadDialog);
            if (searchEl) searchEl.value = '';
            searchQuery = '';
            setCategory(CATEGORIES[cat] ? cat : 'all');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function gotoTagSearch(tag) {
            closeDialog(threadDialog);
            searchQuery = tag || '';
            if (searchEl) searchEl.value = searchQuery;
            sortBy = 'recent';
            if (sortEl) sortEl.value = 'recent';
            setCategory('all');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function closeThreadMoreMenu() {
            if (!threadContent) return;
            const menu = threadContent.querySelector('.thread-more-menu');
            const btn = threadContent.querySelector('[data-toggle-more]');
            if (menu) menu.hidden = true;
            if (btn) btn.setAttribute('aria-expanded', 'false');
        }

        function openDialog(dlg) {
            if (!dlg) return;
            if (typeof dlg.showModal === 'function') {
                if (!dlg.open) dlg.showModal();
            } else {
                dlg.setAttribute('open', '');
            }
        }

        function closeDialog(dlg) {
            if (!dlg) return;
            if (typeof dlg.close === 'function' && dlg.open) dlg.close();
            else dlg.removeAttribute('open');
        }

        /* Eventos de filtro, búsqueda y orden */
        tabs.forEach((tab) => {
            tab.addEventListener('click', () => setCategory(tab.dataset.cat || 'all'));
        });

        if (searchEl) {
            searchEl.addEventListener('input', () => {
                searchQuery = searchEl.value;
                renderTopics();
            });
        }

        if (sortEl) {
            sortEl.addEventListener('change', () => {
                sortBy = sortEl.value;
                renderTopics();
            });
        }

        if (resetBtn) resetBtn.addEventListener('click', resetFilters);

        /* Diálogo de publicación */
        function clearFeedback() {
            if (!feedbackEl) return;
            feedbackEl.textContent = '';
            feedbackEl.classList.remove('error');
        }

        if (openComposerBtn) {
            openComposerBtn.addEventListener('click', () => {
                clearFeedback();
                openDialog(postDialog);
                if (titleEl) titleEl.focus();
            });
        }

        if (postDialog) {
            postDialog.addEventListener('close', clearFeedback);
        }

        if (postForm) {
            postForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const title = (titleEl && titleEl.value || '').trim();
                const body = (bodyEl && bodyEl.value || '').trim();
                const cat = catEl && CATEGORIES[catEl.value] ? catEl.value : 'mercado';
                const asset = assetEl && ASSETS[assetEl.value] ? assetEl.value : 'BTCUSD';

                if (title.length < 5) {
                    if (feedbackEl) {
                        feedbackEl.textContent = 'El título debe tener al menos 5 caracteres.';
                        feedbackEl.classList.add('error');
                    }
                    if (titleEl) titleEl.focus();
                    return;
                }
                if (body.length < 15) {
                    if (feedbackEl) {
                        feedbackEl.textContent = 'Contá un poco más tu análisis: al menos 15 caracteres.';
                        feedbackEl.classList.add('error');
                    }
                    if (bodyEl) bodyEl.focus();
                    return;
                }

                const author = getCurrentAuthor();
                const id = 'user-' + Date.now();
                const drawings = ['long', 'trend', 'levels', 'short'];
                const h = hashString(id);
                const newPost = {
                    id: id,
                    cat: cat,
                    asset: asset,
                    tf: ASSETS[asset].tf,
                    chartTheme: (h % 2 === 0) ? 'light' : 'dark',
                    drawing: drawings[h % drawings.length],
                    title: title.slice(0, 95),
                    body: body.slice(0, 1200),
                    author: author.name,
                    avatar: author.avatar,
                    createdAt: Date.now(),
                    votes: 0,
                    replies: []
                };

                userPosts.unshift(newPost);
                savePosts();

                postForm.reset();
                clearFeedback();
                closeDialog(postDialog);

                resetFilters();
                flashId = newPost.id;
                renderTopics();

                requestAnimationFrame(() => {
                    const card = listEl.querySelector('.idea-card[data-id="' + newPost.id + '"]');
                    if (card && typeof card.scrollIntoView === 'function') {
                        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                });

                clearTimeout(flashTimer);
                flashTimer = setTimeout(() => {
                    flashId = null;
                    const card = listEl.querySelector('.idea-card.is-flash');
                    if (card) card.classList.remove('is-flash');
                }, 1800);
            });
        }

        /* Respuestas dentro del modal de hilo */
        if (threadDialog) {
            threadDialog.addEventListener('submit', (e) => {
                const form = e.target.closest('.reply-form');
                if (!form) return;
                e.preventDefault();
                const id = form.getAttribute('data-id');
                const textarea = form.querySelector('textarea[name="reply"]');
                const fb = form.querySelector('.reply-feedback');
                const text = textarea ? textarea.value.trim() : '';

                if (text.length < 2) {
                    if (fb) fb.textContent = 'Escribí una respuesta antes de publicar.';
                    if (textarea) textarea.focus();
                    return;
                }

                const author = getCurrentAuthor();
                if (!Array.isArray(extraReplies[id])) extraReplies[id] = [];
                extraReplies[id].push({
                    author: author.name,
                    avatar: author.avatar,
                    text: text.slice(0, 600),
                    createdAt: Date.now()
                });
                saveReplies();

                const repliesBefore = threadContent ? threadContent.querySelector('.thread-replies') : null;
                const dlgTopBefore = threadDialog.getBoundingClientRect().top;
                const relTop = repliesBefore ? (repliesBefore.getBoundingClientRect().top - dlgTopBefore) : 0;

                allTopics();
                renderTopics();
                const t = topicMap.get(id);
                activeThreadId = id;
                if (t && threadContent) {
                    threadContent.innerHTML = threadHTML(t);
                    paintThreadCanvas();
                    const repliesAfter = threadContent.querySelector('.thread-replies');
                    if (repliesAfter) {
                        threadDialog.scrollTop = repliesAfter.getBoundingClientRect().top - threadDialog.getBoundingClientRect().top + threadDialog.scrollTop - relTop;
                    }
                    const fbAfter = threadContent.querySelector('#replyFeedback');
                    if (fbAfter) {
                        fbAfter.textContent = 'Respuesta publicada.';
                        fbAfter.classList.add('ok');
                    }
                    const newTextarea = threadContent.querySelector('.reply-form textarea[name="reply"]');
                    if (newTextarea) newTextarea.focus({ preventScroll: true });
                }
            });

            threadDialog.addEventListener('close', () => {
                activeThreadId = null;
                clearTimeout(threadNoticeTimer);
                closeThreadMoreMenu();
                if (window.location.hash && window.location.hash.indexOf('#idea=') === 0) {
                    try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) { /* sin history */ }
                }
            });
        }

        /* Delegación global de clics: votar, seguir, abrir hilo, cerrar diálogos */
        document.addEventListener('click', (e) => {
            const target = e.target;
            if (!(target instanceof Element)) return;

            const closeBtn = target.closest('[data-close-dialog]');
            if (closeBtn) {
                closeDialog(document.getElementById(closeBtn.getAttribute('data-close-dialog')));
                return;
            }

            const followBtn = target.closest('[data-follow-author]');
            if (followBtn) {
                toggleFollowAuthor(followBtn.getAttribute('data-follow-author'));
                return;
            }

            const saveBtn = target.closest('[data-save-id]');
            if (saveBtn) {
                toggleSaveTopic(saveBtn.getAttribute('data-save-id'));
                return;
            }

            const moreBtn = target.closest('[data-toggle-more]');
            if (moreBtn && threadContent) {
                const menu = threadContent.querySelector('.thread-more-menu');
                if (menu) {
                    const nextHidden = !menu.hidden;
                    menu.hidden = nextHidden;
                    moreBtn.setAttribute('aria-expanded', nextHidden ? 'false' : 'true');
                }
                return;
            }

            closeThreadMoreMenu();

            const termsBtn = target.closest('[data-toggle-terms]');
            if (termsBtn && threadContent) {
                const extra = threadContent.querySelector('.thread-terms-extra');
                if (extra) {
                    const nextHidden = !extra.hidden;
                    extra.hidden = nextHidden;
                    termsBtn.setAttribute('aria-expanded', nextHidden ? 'false' : 'true');
                }
                return;
            }

            const downloadBtn = target.closest('[data-download-chart]');
            if (downloadBtn) {
                downloadThreadChart();
                return;
            }

            const shareBtn = target.closest('[data-share-thread]');
            if (shareBtn) {
                shareThreadLink();
                return;
            }

            const scrollBtn = target.closest('[data-scroll-comments]');
            if (scrollBtn && threadContent) {
                const sec = threadContent.querySelector('#threadReplies');
                if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
                return;
            }

            const gotoCatBtn = target.closest('[data-goto-cat]');
            if (gotoCatBtn) {
                gotoCategory(gotoCatBtn.getAttribute('data-goto-cat'));
                return;
            }

            const gotoTagBtn = target.closest('[data-goto-tag]');
            if (gotoTagBtn) {
                gotoTagSearch(gotoTagBtn.getAttribute('data-goto-tag'));
                return;
            }

            const voteBtn = target.closest('[data-vote-id]');
            if (voteBtn) {
                toggleVote(voteBtn.getAttribute('data-vote-id'));
                return;
            }

            const openBtn = target.closest('[data-open-thread]');
            if (openBtn) {
                openThread(openBtn.getAttribute('data-open-thread'));
            }
        });

        /* Cerrar al hacer clic en el backdrop (fuera del rectángulo del diálogo) */
        [postDialog, threadDialog].forEach((dlg) => {
            if (!dlg) return;
            dlg.addEventListener('click', (e) => {
                if (e.target !== dlg) return;
                const r = dlg.getBoundingClientRect();
                const inside = e.clientX >= r.left && e.clientX <= r.right &&
                               e.clientY >= r.top && e.clientY <= r.bottom;
                if (!inside) closeDialog(dlg);
            });
        });

        /* Redibujar gráficos con nitidez al cambiar el tamaño de ventana */
        let resizeScheduled = false;
        window.addEventListener('resize', () => {
            if (resizeScheduled) return;
            resizeScheduled = true;
            requestAnimationFrame(() => {
                resizeScheduled = false;
                paintFeedCanvases();
                paintThreadCanvas();
            });
        });

        renderTopics();

        if (window.location.hash && window.location.hash.indexOf('#idea=') === 0) {
            try {
                const deepId = decodeURIComponent(window.location.hash.slice(6));
                if (topicMap.has(deepId)) openThread(deepId);
            } catch (e) { /* hash inválido */ }
        }
    }

    document.addEventListener('DOMContentLoaded', initCommunity);
})();
