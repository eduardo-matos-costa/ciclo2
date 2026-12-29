/* Missão · Filosofia 03 · Antiguidade e Idade Média
   Roteiro baseado na apostila de referência, com texto próprio. Questões estilo ENEM (100% texto ou tabela). */
window.MISSOES = window.MISSOES || {};
window.MISSOES['fil-03'] = {
  id: 'fil-03',
  materia: 'fil',
  titulo: 'Antiguidade e Idade Média',
  gancho: 'Como a razão nasceu na Grécia antiga, ganhou método na pólis e aprendeu a dialogar com a fé cristã na Idade Média.',
  minutos: 40,

  abertura: {
    incidencia: '32,8% das questões de Filosofia no ENEM (Nota 10/10 · Base TRI): o tema mais cobrado da disciplina.',
    porque: 'O ENEM usa trechos clássicos — de Platão e Aristóteles a Agostinho e Tomás de Aquino — para cobrar o contraste entre explicação mítica e racional, os modelos de ética e cidadania na pólis e a conciliação medieval entre fé e razão. Quase nunca pede biografia: pede a função do conceito no argumento do texto.',
    estudar: [
      'Passagem do mito ao logos e o debate pré-socrático (Heráclito vs. Parmênides)',
      'Sócrates (ironia e maiêutica) em contraste com a retórica dos sofistas',
      'Platão: dualismo sensível/inteligível e a Alegoria da Caverna',
      'Aristóteles: ética da virtude (justa medida), eudaimonia e animal político',
      'Helenismo (estoicismo, epicurismo, ceticismo) e filosofia medieval (Agostinho e Tomás de Aquino)'
    ],
    formulas: [
      ['Pré-socráticos', 'busca da arché (princípio racional da physis): Heráclito (devir) vs. Parmênides (Ser imóvel)'],
      ['Sócrates vs. Sofistas', 'maiêutica busca verdade universal; sofistas ensinam retórica persuasiva na pólis'],
      ['Platão', 'Mundo Sensível (aparência/doxa) vs. Mundo das Ideias (essência/episteme)'],
      ['Aristóteles', 'virtude é hábito na justa medida; felicidade (eudaimonia) se realiza na pólis (zoon politikon)'],
      ['Helenismo', 'ataraxia (tranquilidade da alma): estoicismo (aceitar a ordem), epicurismo (prazer moderado), ceticismo (suspender o juízo)'],
      ['Patrística e Escolástica', 'Agostinho (Platão + fé, iluminação divina) e Tomás de Aquino (Aristóteles + fé, razão demonstra Deus)']
    ],
    napratica: 'Na prova, reconhecer quem fala — e contra quem fala — já resolve metade da questão: se o texto valoriza o hábito e o equilíbrio, é Aristóteles; se opõe aparências enganosas à essência inteligível, é Platão; se harmoniza fé e demonstração racional, é Tomás de Aquino.'
  },

  teoria: [
    {
      titulo: 'Do mito ao logos: pré-socráticos, sofistas e Sócrates',
      html: '<p>A filosofia nasce na Grécia por volta do século VI a.C., impulsionada pelo comércio marítimo, pela moeda, pela escrita alfabética e pela vida na <b>pólis</b> (cidade-Estado). A passagem do <b>mito</b> ao <b>logos</b> não apagou a religião grega, mas inaugurou uma nova forma de explicar o mundo: em vez de narrativas sobre a vontade dos deuses, os <b>pré-socráticos</b> buscaram a <b>arché</b>, o princípio racional e natural da <b>physis</b> (natureza).</p>' +
        '<ul><li><b>Heráclito de Éfeso:</b> tudo flui (<i>panta rhei</i>). A realidade é mudança constante (<b>devir</b>) movida pela luta dos contrários, simbolizada pelo fogo.</li><li><b>Parmênides de Eleia:</b> o <b>Ser é único, eterno e imóvel</b>; a mudança captada pelos sentidos é ilusão, pois o não-ser não pode existir nem ser pensado.</li></ul>' +
        '<p>No século V a.C., com a democracia ateniense, o foco passa da natureza para o ser humano e a política. Nesse cenário, <b>sofistas</b> (Protágoras, Górgias) cobravam para ensinar <b>retórica</b> e argumentação a cidadãos que precisavam convencer a assembleia. Para eles, não havia verdade absoluta: "o homem é a medida de todas as coisas" (<b>relativismo</b>).</p>' +
        '<div class="exemplo"><b>Sócrates vira o jogo com o diálogo.</b> Em vez de discursos prontos, usava duas etapas: a <b>ironia</b> (fazer perguntas até o interlocutor perceber contradições e admitir a própria ignorância) e a <b>maiêutica</b> ("parto das ideias", conduzindo o outro a construir definições universais de justiça, coragem e bem). Seu ponto de partida — "só sei que nada sei" — recusa tanto o dogmatismo quanto o relativismo sofista.</div>',
      guarde: 'Mito explica por narrativa sagrada e autoridade tradicional; logos exige investigação racional e argumento público. Heráclito afirma o fluxo; Parmênides afirma a permanência.'
    },
    {
      titulo: 'Platão, Aristóteles e as escolas helenísticas',
      html: '<p>Discípulo de Sócrates, <b>Platão</b> construiu uma filosofia dualista para superar a instabilidade dos sentidos. Na <b>Alegoria da Caverna</b> (<i>A República</i>), os prisioneiros tomam sombras projetadas na parede pela realidade inteira. Sair da caverna simboliza abandonar a <b>doxa</b> (opinião ligada ao Mundo Sensível, mutável) e alcançar a <b>episteme</b> (conhecimento verdadeiro do <b>Mundo das Ideias</b>, eterno e inteligível). Na política, só o <b>rei-filósofo</b>, educado para contemplar a Ideia de Bem, deveria governar.</p>' +
        '<p><b>Aristóteles</b>, discípulo de Platão, recusou a existência de um mundo separado das Ideias: a essência (forma) está nas próprias coisas, unida à matéria (<b>hilemorfismo</b>), e o conhecimento começa pelos sentidos. Na ética (<i>Ética a Nicômaco</i>), o fim último humano é a <b>eudaimonia</b> (felicidade plena como realização racional), alcançada pela prática constante da <b>virtude</b> — um hábito situado na <b>justa medida</b> (meio-termo) entre o excesso e a falta (ex.: coragem entre covardia e temeridade). Como o ser humano é um <b>animal político</b> (<i>zoon politikon</i>), só realiza sua natureza vivendo em comunidade sob leis justas.</p>' +
        '<table class="tab"><tr><th>Escola helenística</th><th>Caminho para a ataraxia (paz da alma)</th><th>Ideia-chave</th></tr>' +
        '<tr><td><b>Estoicismo</b> (Zenão, Sêneca, Epicteto)</td><td>Viver conforme a razão do cosmos e aceitar o destino</td><td>Controlar o que depende de nós (juízos) e aceitar o que não depende</td></tr>' +
        '<tr><td><b>Epicurismo</b> (Epicuro)</td><td>Prazeres naturais e necessários com moderação</td><td>Ausência de dor no corpo (aponia) e de perturbação na alma; não temer a morte</td></tr>' +
        '<tr><td><b>Ceticismo</b> (Pirro)</td><td>Suspensão do juízo (<i>epoché</i>)</td><td>Não há critério seguro para verdades absolutas; evitar dogmas traz serenidade</td></tr></table>',
      guarde: 'Com o império de Alexandre e o declínio da pólis autônoma, a filosofia helenística recua do grande projeto político para cuidar da tranquilidade interior do indivíduo (ataraxia).'
    },
    {
      titulo: 'Idade Média: Patrística e Escolástica (fé e razão)',
      html: '<p>A filosofia medieval não abandonou a herança grega: ela a reinterpretou para dialogar com o cristianismo. A grande pergunta do período é como articular <b>fé revelada</b> e <b>razão filosófica</b> — e dois pensadores dominam a prova.</p>' +
        '<table class="tab"><tr><th>Dimensão</th><th>Patrística · Santo Agostinho (séc. IV–V)</th><th>Escolástica · São Tomás de Aquino (séc. XIII)</th></tr>' +
        '<tr><td><b>Base grega</b></td><td>Platão (neoplatonismo)</td><td>Aristóteles</td></tr>' +
        '<tr><td><b>Fé e razão</b></td><td>"Crê para compreender": a fé precede e orienta a razão</td><td>Fé e razão são autônomas e harmônicas; ambas vêm de Deus e não se contradizem</td></tr>' +
        '<tr><td><b>Conhecimento</b></td><td><b>Iluminação divina</b>: a alma conhece verdades eternas pela luz de Deus no interior</td><td>Conhecimento começa nos <b>sentidos</b> e chega aos conceitos pela abstração racional</td></tr>' +
        '<tr><td><b>Tema forte no ENEM</b></td><td><b>Livre-arbítrio</b>: Deus não criou o mal; o mal é privação de bem nascida da escolha humana</td><td><b>Cinco Vias</b>: provas racionais da existência de Deus a partir do mundo sensível (ex.: Primeiro Motor)</td></tr></table>' +
        '<div class="exemplo"><b>Como diferenciar na hora:</b> se o texto fala em voltar-se para o interior da alma, luz divina ou livre-arbítrio como origem do mal, aponte para <b>Agostinho</b>. Se parte da observação do movimento, das causas naturais e da demonstração lógica compatível com a fé, aponte para <b>Tomás de Aquino</b>.</div>',
      guarde: 'A Idade Média não foi "trevas sem razão": tanto Agostinho quanto Tomás usaram rigorosamente a filosofia grega, com ênfases diferentes — platônica na Patrística, aristotélica na Escolástica.'
    }
  ],

  dica: {
    itens: [
      ['Cheque a palavra-chave do autor', 'Sombras/essência = Platão; hábito/justa medida/pólis = Aristóteles; destino/autodomínio = Estoicismo; iluminação/livre-arbítrio = Agostinho; cinco vias/razão+fé = Tomás de Aquino.'],
      ['Não confunda Epicuro com hedonismo desenfreado', 'Para Epicuro, excessos geram dor futura. O prazer sábio é simples, moderado e ligado à amizade e à paz mental.'],
      ['Mito vs. Logos não é ignorância vs. ateísmo', 'Os pré-socráticos não eram ateus modernos; eles substituíram a narrativa mítica por princípios naturais investigáveis pela razão.'],
      ['Sofista não é vilão caricato no ENEM', 'A prova costuma tratar os sofistas como professores de oratória ligados à prática democrática ateniense, ainda que criticados por Platão e Sócrates.']
    ],
    mnemonico: 'PA-AG · ES-TO (Patrística-Agostinho-Platão · Escolástica-Tomás-Aristóteles).',
    mnemonicoNota: 'Decorar os dois trios (PA-AG-Platão e ES-TO-Aristóteles) resolve quase toda questão medieval do ENEM.'
  },

  resolvidos: [
    {
      questao: {
        ano: 'ENEM · Treino TRI',
        enunciado: '<p>A virtude é, pois, uma disposição de caráter relacionada com a escolha e consiste numa mediania, isto é, a mediania relativa a nós, a qual é determinada por um princípio racional próprio do homem dotado de sabedoria prática. É um meio-termo entre dois vícios, um por excesso e outro por falta.</p><p class="q-fonte">ARISTÓTELES. Ética a Nicômaco. São Paulo: Nova Cultural, 1991 (adaptado).</p><p>De acordo com a concepção ética apresentada no texto, a ação moralmente virtuosa caracteriza-se pela</p>',
        alternativas: {
          A: 'obediência cega a normas reveladas por autoridade divina.',
          B: 'busca do equilíbrio racional construído pelo hábito nas escolhas.',
          C: 'supressão total dos desejos corporais por meio do isolamento.',
          D: 'submissão dos critérios éticos à conveniência da retórica.',
          E: 'contemplação passiva de modelos ideais separados do mundo.'
        },
        correta: 'B'
      },
      passos: [
        'Identifique os conceitos centrais do trecho: <b>disposição de caráter</b> (hábito), <b>escolha</b>, <b>mediania</b> (meio-termo entre excesso e falta) e <b>princípio racional</b>.',
        'Em Aristóteles, ninguém nasce virtuoso: torna-se virtuoso praticando escolhas equilibradas orientadas pela prudência (sabedoria prática).',
        'Elimine os distratores de outras escolas: A remete à ética teológica dogmática; C confunde com ascetismo extremo; D descreve relativismo sofista; E descreve o dualismo de Platão.'
      ],
      atalho: 'Mediania + disposição de caráter + sabedoria prática = equilíbrio racional pelo hábito (justa medida aristotélica).'
    },
    {
      questao: {
        ano: 'ENEM · Treino TRI',
        enunciado: '<p>Há certas verdades a respeito de Deus que ultrapassam toda a capacidade da razão humana, como o mistério da Trindade. Há outras, porém, que podem ser alcançadas pela razão natural, como o fato de Deus existir e ser uno. Por isso, não pode haver verdadeira contradição entre aquilo que a razão demonstra corretamente e aquilo que a fé acolhe.</p><p class="q-fonte">TOMÁS DE AQUINO. Suma contra os gentios. Livro I (adaptado).</p><p>No contexto da filosofia escolástica, o argumento de Tomás de Aquino evidencia o esforço de</p>',
        alternativas: {
          A: 'substituir a teologia cristã pelo ceticismo filosófico antigo.',
          B: 'negar qualquer validade à investigação empírica da natureza.',
          C: 'submeter os dogmas religiosos ao veredito exclusivo dos sentidos.',
          D: 'harmonizar o exercício da razão filosófica com os princípios da fé.',
          E: 'rejeitar a herança aristotélica em favor do misticismo mítico.'
        },
        correta: 'D'
      },
      passos: [
        'Observe a distinção feita pelo autor: algumas verdades são acessíveis apenas pela fé, outras pela razão natural, mas <b>não há contradição</b> entre ambas.',
        'Essa é a marca da Escolástica tomista: conciliar (harmonizar) razão filosófica e fé cristã, dando autonomia à razão sem negar a revelação.',
        'Elimine: A (ceticismo) e E (rejeitar Aristóteles) vão no sentido oposto; B contradiz o próprio Tomás, que parte do mundo sensível; C reduz dogmas aos sentidos.'
      ],
      atalho: 'Tomás de Aquino = aliança entre fé e razão, nunca guerra entre elas.'
    },
    {
      "questao": {
        "ano": "ENEM 2019",
        "enunciado": "<p>De fato, não é porque o homem pode usar a vontade livre para pecar que se deve supor que Deus a concedeu para isso. Há, portanto, uma razão pela qual Deus deu ao homem esta característica, pois sem ela não poderia viver e agir corretamente. Pode-se compreender, então, que ela foi concedida ao homem para esse fim, considerando-se que se um homem a usa para pecar, recairão sobre ele as punições divinas. Ora, isso seria injusto se a vontade livre tivesse sido dada ao homem não apenas para agir corretamente, mas também para pecar. Na verdade, por que deveria ser punido aquele que usasse sua vontade para o fim para o qual ela lhe foi dada?</p><p class=\"q-fonte\">AGOSTINHO. O livre-arbítrio. In: MARCONDES, D. Textos básicos de ética. Rio de Janeiro: Jorge Zahar, 2008.</p><p>Nesse texto, o filósofo cristão Agostinho de Hipona sustenta que a punição divina tem como fundamento o(a)</p>",
        "alternativas": {
          "A": "desvio da postura celibatária.",
          "B": "insuficiência da autonomia moral.",
          "C": "afastamento das ações de desapego.",
          "D": "distanciamento das práticas de sacrifício.",
          "E": "violação dos preceitos do Velho Testamento."
        },
        "correta": "B"
      },
      "passos": [
        "Reconstrua o argumento: Deus concedeu o livre-arbítrio para que o ser humano possa escolher agir corretamente; quem o utiliza para pecar desvia essa capacidade de sua finalidade.",
        "Assim, a punição divina é justa porque recai sobre o mau exercício da liberdade humana — isto é, a <b>insuficiência da autonomia moral</b> (B).",
        "Celibato (A), desapego (C), sacrifício (D) e Velho Testamento (E) não são mencionados no trecho."
      ],
      "atalho": "No problema do mal em Agostinho, Deus permanece bom porque o mal moral nasce do mau uso humano do livre-arbítrio."
    },
    {
      "questao": {
        "ano": "ENEM 2021",
        "enunciado": "<p>Sócrates: \"Quem não sabe o que uma coisa é, como poderia saber de que tipo de coisa ela é? Ou te parece ser possível alguém que não conhece absolutamente quem é Mênon, esse alguém saber se ele é belo, se é rico e ainda se é nobre? Parece-te ser isso possível? Assim, Mênon, que coisa afirmas ser a virtude?\".</p><p class=\"q-fonte\">PLATÃO. Mênon. Rio de Janeiro: PUC-Rio; São Paulo: Loyola, 2001 (adaptado).</p><p>A atitude apresentada na interlocução do filósofo com Mênon é um exemplo da utilização do(a)</p>",
        "alternativas": {
          "A": "escrita epistolar.",
          "B": "método dialético.",
          "C": "linguagem trágica.",
          "D": "explicação fisicalista.",
          "E": "suspensão judicativa."
        },
        "correta": "B"
      },
      "passos": [
        "Observe a forma do texto: Sócrates não expõe uma tese pronta; ele encadeia perguntas em diálogo para mostrar que não se pode avaliar propriedades da virtude sem antes defini-la.",
        "Essa construção do saber por perguntas e respostas dialógicas caracteriza o <b>método dialético</b> socrático (B).",
        "Não é carta (A), teatro trágico (C) nem redução materialista (D). E a suspensão judicativa (E) é prática cética — Sócrates, ao contrário, segue investigando com Mênon."
      ],
      "atalho": "Diálogo com perguntas encadeadas que forçam o interlocutor a definir um conceito = dialética socrática (refutação + maiêutica)."
    }
  ],

  pegadinhas: [
    ['Achar que Platão valorizava a experiência sensorial como fonte segura', 'Para Platão, os sentidos mostram apenas cópias mutáveis (doxa). Quem reabilita os sentidos como ponto de partida do conhecimento é Aristóteles.'],
    ['Confundir estoicismo com passividade covarde ou indiferença cruel', 'O estoico age com dever e virtude naquilo que controla (seus juízos e escolhas) e aceita com serenidade apenas o que foge ao controle humano.'],
    ['Atribuir a Santo Agostinho a ideia de que Deus criou o mal', 'Para Agostinho, tudo o que Deus criou é bom; o mal não é uma substância, mas privação do bem decorrente do mau uso do livre-arbítrio humano.'],
    ['Tratar a filosofia medieval como rejeição completa da razão grega', 'Patrística e Escolástica beberam fundo em Platão e Aristóteles; alternativas que falam em "abolição da razão na Idade Média" são quase sempre distratores.']
  ],

  checagem: [
    'Sei explicar o que diferencia a explicação mítica da busca pré-socrática pela arché?',
    'Consigo contrastar em uma frase a posição de Heráclito e a de Parmênides sobre a mudança?',
    'Distingo a busca da verdade em Sócrates/Platão da ética da justa medida em Aristóteles?',
    'Sei separar a abordagem platônica de Santo Agostinho da abordagem aristotélica de Tomás de Aquino?'
  ],

  praticar: [
    {
      ano: 'ENEM · Base TRI',
      enunciado: '<p>Os primeiros pensadores da Jônia — como Tales de Mileto, Anaximandro e Anaxímenes — deixaram de atribuir a origem dos fenômenos naturais às paixões e disputas entre deuses olímpicos. Em vez disso, passaram a investigar uma substância ou princípio originário (<i>arché</i>) capaz de explicar, de modo ordenado e acessível ao pensamento, a constituição do cosmos.</p><p>A ruptura intelectual descrita no texto marca o surgimento da filosofia na Grécia antiga por inaugurar a</p>',
      alternativas: {
        A: 'valorização exclusiva dos rituais sagrados como fonte de saber.',
        B: 'adoção de narrativas genealógicas para legitimar o poder real.',
        C: 'explicação racional e sistemática dos fenômenos da natureza.',
        D: 'defesa do relativismo moral nos tribunais da democracia.',
        E: 'recusa de qualquer ordem regular no funcionamento do universo.'
      },
      correta: 'C',
      comentario: 'Os filósofos pré-socráticos (escola de Mileto) inauguraram a passagem do mito ao logos ao buscar princípios racionais e ordenados (arché) para a physis. A e B descrevem justamente a tradição mítica superada; D refere-se aos sofistas séculos depois; E contradiz a ideia de cosmos ordenado.'
    },
    {
      ano: 'ENEM · Base TRI',
      enunciado: '<p>Na <i>Alegoria da Caverna</i>, Platão imagina prisioneiros acorrentados desde a infância, obrigados a olhar apenas para a parede ao fundo, onde se projetam sombras de objetos iluminados por uma fogueira. Para esses prisioneiros, a realidade resume-se integralmente às sombras. Somente aquele que se liberta das correntes e sobe até a luz do sol descobre que o mundo subterrâneo era uma cópia imperfeita.</p><p class="q-fonte">PLATÃO. A República. Livro VII (adaptado).</p><p>Na teoria do conhecimento platônica, a saída do prisioneiro em direção à luz solar representa a</p>',
      alternativas: {
        A: 'passagem da opinião sensível ao conhecimento inteligível das essências.',
        B: 'aceitação das aparências cotidianas como único critério de verdade.',
        C: 'renúncia definitiva à vida racional em favor da persuasão retórica.',
        D: 'comprovação de que o saber humano depende apenas da memória mítica.',
        E: 'igualdade entre as impressões dos sentidos e os conceitos matemáticos.'
      },
      correta: 'A',
      comentario: 'As sombras na caverna simbolizam o Mundo Sensível e a doxa (opinião enganosa). Subir à luz solar (Ideia de Bem) simboliza a ascensão dialética à episteme, o conhecimento verdadeiro das essências no Mundo das Ideias. B e E confundem Platão com empirismo ou igualam os dois níveis; C e D invertem o papel da razão.'
    },
    {
      ano: 'ENEM · Núcleo',
      enunciado: '<p>Quando dizemos que o prazer é o fim último da vida feliz, não nos referimos aos prazeres dos devassos nem aos que consistem apenas no gozo material, como supõem os que ignoram ou distorcem nossa doutrina. O prazer que buscamos é a ausência de sofrimento no corpo e de perturbação na alma, obtida pelo cálculo sóbrio que examina as causas de toda escolha e de toda recusa.</p><p class="q-fonte">EPICURO. Carta sobre a felicidade (a Meneceu). São Paulo: Unesp, 2002 (adaptado).</p><p>Conforme o texto, a ética epicurista orienta o indivíduo a alcançar a felicidade por meio da</p>',
      alternativas: {
        A: 'satisfação imediata de todos os impulsos sem limite racional.',
        B: 'participação obrigatória nas disputas militares pelo poder imperial.',
        C: 'submissão resignada à dor física como forma de purificação moral.',
        D: 'renúncia completa aos bens naturais necessários à sobrevivência.',
        E: 'moderação prudente dos desejos guiada pela serenidade da razão.'
      },
      correta: 'E',
      comentario: 'Epicuro desfaz expressamente o estereótipo do hedonismo descontrolado (A): para ele, o prazer elevado exige cálculo racional e moderação, satisfazendo desejos naturais e necessários para alcançar ataraxia (paz da alma) e aponia (ausência de dor). B contraria o afastamento epicurista da ambição política; C e D negam o valor do prazer natural.'
    },
    {
      ano: 'ENEM · Núcleo',
      enunciado: '<p><b>Texto I</b><br>Nos debates da Ágora, os sofistas apresentavam-se como mestres capazes de ensinar a arte de persuadir em qualquer causa. Segundo Protágoras, cada percepção é verdadeira para quem a sente, não existindo um critério único e imutável acima das opiniões humanas.</p><p><b>Texto II</b><br>Sócrates percorria Atenas interrogando políticos, poetas e artesãos sobre o que era a justiça ou a coragem. Ao expor as contradições nas respostas prontas, levava seus interlocutores a reconhecer a própria ignorância como primeiro passo para investigar uma definição válida para todos.</p><p>A contraposição entre as posturas filosóficas descritas nos textos evidencia o embate entre</p>',
      alternativas: {
        A: 'dogmatismo religioso e investigação empírica da natureza.',
        B: 'relativismo retórico e busca dialógica de conceitos universais.',
        C: 'fatalismo estoico e defesa política da tirania aristocrática.',
        D: 'dualismo metafísico e suspensão cética de qualquer juízo.',
        E: 'esclarecimento moderno e preservação da tradição mítica.'
      },
      correta: 'B',
      comentario: 'Os sofistas (Texto I) representam o relativismo e a retórica persuasiva voltada ao convencimento; Sócrates (Texto II) pratica a ironia e a maiêutica (método dialógico) em busca de definições universais. A, C, D e E deslocam o conflito para escolas ou épocas diferentes.'
    },
    {
      ano: 'ENEM · 780+',
      enunciado: '<p>Investiguei de onde procede o mal e descobri que ele não é uma substância. Pois se o fosse, seria um bem, uma vez que tudo o que existe foi criado por Deus e é bom por natureza. Assim, quando a vontade se afasta do bem imutável e se volta para bens inferiores, nasce a corrupção — não de uma natureza maligna, mas do mau uso da liberdade concedida à criatura racional.</p><p class="q-fonte">AGOSTINHO DE HIPONA. Confissões. Livro VII (adaptado).</p><p>Na argumentação patrística de Santo Agostinho, o problema da existência do mal é solucionado sem comprometer a bondade divina porque o autor concebe o mal como</p>',
      alternativas: {
        A: 'um princípio cósmico independente que disputa eternamente com Deus.',
        B: 'uma ilusão provocada pela limitação dos órgãos sensoriais humanos.',
        C: 'uma consequência inevitável da determinação rígida do destino natural.',
        D: 'uma privação do bem originada no exercício do livre-arbítrio humano.',
        E: 'uma punição coletiva resultante do desconhecimento das leis da pólis.'
      },
      correta: 'D',
      comentario: 'Para enfrentar o maniqueísmo (que postulava um princípio autônomo do mal, alternativa A), Agostinho apoia-se no neoplatonismo e define o mal como ausência/privação de bem, responsabilizando o mau uso do livre-arbítrio humano pela escolha de bens inferiores. B reduz o problema ético a erro sensorial; C nega a liberdade (determinismo); E mistura com política grega.'
    },
    {
      "ano": "ENEM 2025",
      "enunciado": "<p><b>TEXTO I</b><br>Em conjunto: todo e não todo, unido e separado, em consonância e em dissonância. De todos um e de um todos. (Fragmento B10)</p><p><b>TEXTO II</b><br>Deus é dia-noite, inverno-verão, guerra-paz, saciedade-fome. (Fragmento B67)</p><p class=\"q-fonte\">Pré-socráticos. São Paulo: Nova Cultural, 1996.</p><p>A característica do pensamento do filósofo Heráclito, registrada nos fragmentos mencionados, é a ênfase na</p>",
      "alternativas": {
        "A": "qualidade imperecível do mundo.",
        "B": "degradação material da natureza.",
        "C": "imobilidade imanente do universo.",
        "D": "distribuição dicotômica do cosmos.",
        "E": "desordem incontornável das coisas."
      },
      "correta": "D",
      "comentario": "Os fragmentos de Heráclito organizam a realidade em pares de opostos complementares (dia-noite, guerra-paz, unido-separado), evidenciando a distribuição dicotômica do cosmos (D) — e não imobilidade (C, própria de Parmênides) nem simples desordem (E)."
    },
    {
      "ano": "ENEM 2023",
      "enunciado": "<p>Não tinha outra filosofia. Nem eu. Não digo que a Universidade me não tivesse ensinado alguma; mas eu decorei-lhe só as fórmulas, o vocabulário, o esqueleto. Tratei-a como tratei o latim; embolsei três versos de Virgílio, dois de Horácio, uma dúzia de locuções morais e políticas, para as despesas da conversação. Tratei-os como tratei a história e a jurisprudência. Colhi de todas as cousas a fraseologia, a casca, a ornamentação.</p><p class=\"q-fonte\">ASSIS, M. Memórias póstumas de Brás Cubas. Belo Horizonte: Autêntica, 1999.</p><p>A descrição crítica do personagem de Machado de Assis assemelha-se às características dos sofistas, contestados pelos filósofos gregos da Antiguidade, porque se mostra alinhada à</p>",
      "alternativas": {
        "A": "elaboração conceitual de entendimentos.",
        "B": "utilização persuasiva do discurso.",
        "C": "narração alegórica dos rapsodos.",
        "D": "investigação empírica da physis.",
        "E": "expressão pictográfica da pólis."
      },
      "correta": "B",
      "comentario": "Decorar fórmulas, fraseologia, \"a casca, a ornamentação\" para brilhar na conversação remete à crítica clássica aos sofistas: uso retórico e persuasivo do discurso desvinculado da busca pela verdade."
    },
    {
      "ano": "ENEM 2025",
      "enunciado": "<p>A cidade justa é governada pelos filósofos, administrada pelos cientistas, protegida pelos guerreiros e mantida pelos produtores. Cada classe cumprirá sua função para o bem da pólis, racionalmente dirigida pelos filósofos. Em contrapartida, a cidade injusta é aquela onde o governo está nas mãos dos proprietários — que não pensam no bem comum da pólis e lutarão por interesses econômicos particulares.</p><p class=\"q-fonte\">CHAUÍ, M. Convite à filosofia. São Paulo: Ática, 2000.</p><p>O texto apresenta a estrutura de governo da cidade ideal pensada por Platão, que postula uma indissociabilidade entre</p>",
      "alternativas": {
        "A": "cognoscência e relação intersubjetiva.",
        "B": "mitologia e teorias cosmogônicas.",
        "C": "cidadania e primazia da retórica.",
        "D": "moralidade e virtudes cardeais.",
        "E": "ética e exercício do poder."
      },
      "correta": "E",
      "comentario": "Na cidade ideal de Platão (A República), quem governa deve ser o filósofo voltado ao bem comum, e não proprietários guiados por interesses particulares — unindo ética e exercício do poder (E)."
    },
    {
      "ano": "ENEM 2024",
      "enunciado": "<p><b>TEXTO I</b><br>Aristóteles entendia que a felicidade era diretamente ligada ao respeito pela própria natureza e, de certa maneira, a uma vida que tivesse na natureza de si mesma uma referência inabalável. Isso lhe permitiu formular o conceito de excelência. O que seria excelência? Seria, justamente, ao longo da vida, tirar de si mesmo, em forma de performance, de conduta, de comportamento, de disposição, o que a natureza permitiria de melhor.</p><p class=\"q-fonte\">COEN, M.; BARROS FILHO, C. A monja e o professor: reflexões sobre ética, preceitos e valores. Rio de Janeiro: Best Seller, 2018.</p><p><b>TEXTO II</b><br>A noção de <i>eudaimonia</i> é central para a ética aristotélica. A <i>eudaimonia</i> é uma atividade e não um estado psicológico, pois é definida na <i>Ética a Nicômaco</i> como uma atividade da alma com base na virtude moral. A virtude moral é definida em termos de uma disposição diretamente ligada à deliberação, o que o leva a estudar a virtude intelectual que opera em seu interior, isto é, a prudência. A estrutura conceitual da ética aristotélica responde a uma tentativa de elucidar conceitualmente em que consiste isto, agir bem, ou, na linguagem aristotélica, o que significa ser feliz.</p><p class=\"q-fonte\">ZINGANO, M. Eudaimonia, razão e contemplação na ética aristotélica. Analytica, n. 1, 2017.</p><p>Os textos indicam que a prática de ações virtuosas, sempre efetivada na pólis, ocorre por meio do(a)</p>",
      "alternativas": {
        "A": "teoria das formas essenciais.",
        "B": "identificação dos princípios racionais.",
        "C": "desenvolvimento das técnicas retóricas.",
        "D": "aperfeiçoamento das condutas humanas.",
        "E": "conhecimento das epistemes verdadeiras."
      },
      "correta": "D",
      "comentario": "Para Aristóteles, a virtude (excelência) não é mera contemplação de formas (A, visão platônica), mas uma disposição de caráter cultivada na prática e na deliberação — o aperfeiçoamento das condutas humanas (D)."
    }
  ]
};
