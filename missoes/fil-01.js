/* Missão · Filosofia 01 · Ética, poder e política contemporâneas (Foucault, Arendt, Rawls, Frankfurt)
   Roteiro baseado na apostila de referência, com texto próprio. Questões estilo ENEM (100% texto). */
window.MISSOES = window.MISSOES || {};
window.MISSOES['fil-01'] = {
  id: 'fil-01',
  materia: 'fil',
  titulo: 'Ética, poder e política contemporâneas (Foucault, Arendt, Rawls, Frankfurt)',
  gancho: 'Quando o poder sai do trono do rei e passa a moldar corpos, opiniões, consensos e o que chamamos de justiça.',
  minutos: 40,

  abertura: {
    incidencia: '18,8% das questões de Filosofia (Nota 8/10 · Núcleo): um dos pilares de Ciências Humanas no ENEM',
    porque: 'A prova não pede biografia de filósofo nem lista de obras. Ela traz um fragmento curto de Foucault, Arendt, Adorno, Habermas, Rawls, Mill ou Kant e pergunta qual crítica ou critério ético-político está em jogo — quase sempre conectando teoria a vigilância, democracia, indústria cultural, justiça social ou dilemas morais.',
    estudar: [
      'Michel Foucault: microfísica do poder, sociedade disciplinar, panóptico e biopoder',
      'Hannah Arendt: banalidade do mal, espaço público, ação política e totalitarismo',
      'Escola de Frankfurt: razão instrumental (Adorno e Horkheimer) e razão comunicativa (Habermas)',
      'John Rawls: posição original, véu da ignorância e justiça como equidade',
      'Utilitarismo (Bentham e Mill) versus deontologia (Kant) na avaliação moral'
    ],
    formulas: [
      ['Microfísica do poder (Foucault)', 'poder não é um objeto só do Estado; circula em rede nas instituições e molda corpos'],
      ['Banalidade do mal (Arendt)', 'não nasce de monstruosidade, mas da recusa em pensar e da obediência burocrática irrefletida'],
      ['Razão instrumental × comunicativa', 'técnica a serviço da dominação (Adorno/Horkheimer) × consenso pelo diálogo livre (Habermas)'],
      ['Véu da ignorância (Rawls)', 'escolher regras sem saber qual posição você ocupará garante imparcialidade e equidade'],
      ['Utilitarismo × Deontologia', 'consequência (maior bem-estar coletivo) × dever universalizável e dignidade (Kant)']
    ],
    napratica: 'Texto falando de vigilância contínua em escolas, quartéis ou prisões aponta para Foucault; obediência cega a ordens burocráticas aponta para Arendt; escolher regras sem saber que lugar se ocupa aponta para Rawls.'
  },

  teoria: [
    {
      titulo: 'Foucault e Arendt: o poder capilar, a política e o mal sem pensamento',
      html: '<p><b>Michel Foucault</b> rompe com a visão clássica de que o poder é um objeto concentrado apenas no Estado e exercido só pela proibição. Em sua <b>microfísica do poder</b>, o poder é uma rede de relações capilares presente em escolas, hospitais, fábricas, quartéis e prisões. Ele não apenas reprime: também <b>produz</b> comportamentos, saberes e sujeitos.</p>' +
        '<ul><li><b>Sociedade disciplinar:</b> organiza o tempo, o espaço e os gestos para formar <i>corpos dóceis</i> — ao mesmo tempo economicamente úteis e politicamente obedientes.</li>' +
        '<li><b>Panóptico:</b> retomando o projeto arquitetônico de Jeremy Bentham (uma torre central rodeada de celas iluminadas), Foucault mostra como a sensação de vigilância permanente leva o indivíduo a <b>se autovigiar</b>, mesmo sem saber se há alguém olhando.</li>' +
        '<li><b>Biopoder (biopolítica):</b> a partir do século XVIII, o poder passa a gerir não só o corpo individual, mas a <b>população como espécie</b> — natalidade, mortalidade, epidemias, vacinação e estatísticas. Sai o lema soberano ("fazer morrer e deixar viver") e entra o biopolítico ("fazer viver e deixar morrer").</li></ul>' +
        '<p><b>Hannah Arendt</b> olha a política por outra chave. Em <i>A condição humana</i>, separa <b>labor</b> (sobrevivência biológica), <b>trabalho</b> (fabricação de objetos duráveis) e <b>ação</b> — o agir e falar entre iguais no <b>espaço público</b>, que só existe onde há <b>pluralidade</b>. Em <i>Origens do totalitarismo</i>, mostra como regimes totalitários destroem esse espaço público pelo terror e pela ideologia, isolando os indivíduos em massa obediente.</p>' +
        '<p>Ao cobrir o julgamento do oficial nazista Adolf Eichmann (<i>Eichmann em Jerusalém</i>), Arendt formulou a <b>banalidade do mal</b>: Eichmann não era um monstro sádico, mas um burocrata medíocre que abdicou de pensar por si e tratou o extermínio como cumprimento eficiente de ordens.</p>' +
        '<table class="tab"><tr><th>Autor(a)</th><th>Foco central</th><th>Palavras-pista na prova</th></tr>' +
        '<tr><td>Foucault</td><td>Relações de poder que disciplinam corpos e gerem populações</td><td>disciplina, vigilância, panóptico, norma, biopoder, estatística</td></tr>' +
        '<tr><td>Arendt</td><td>Preservação da política como espaço plural e juízo crítico</td><td>espaço público, ação, pluralidade, totalitarismo, banalidade do mal</td></tr></table>',
      guarde: 'Para Foucault, o poder também produz saberes e condutas; para Arendt, a política só sobrevive onde há pluralidade e pensamento crítico no espaço público.'
    },
    {
      titulo: 'Escola de Frankfurt: da razão instrumental à ação comunicativa',
      html: '<p>Os pensadores da primeira geração da <b>Escola de Frankfurt</b> (Teoria Crítica), liderados por <b>Theodor Adorno</b> e <b>Max Horkheimer</b> (<i>Dialética do Esclarecimento</i>, 1947), investigaram por que a razão moderna — que prometia libertar a humanidade dos mitos e da tirania — conviveu com guerras industriais, campos de extermínio e manipulação em massa.</p>' +
        '<p>O diagnóstico é a conversão da razão emancipatória em <b>razão instrumental</b>: a racionalidade deixa de questionar os <i>fins</i> humanos (justiça, sentido, liberdade) e se reduz ao cálculo frio dos <i>meios</i> mais eficientes para dominar a natureza, ampliar o lucro e controlar pessoas. Na cultura, essa lógica gera a <b>indústria cultural</b>, que transforma arte em mercadoria padronizada de consumo rápido e amortece o senso crítico.</p>' +
        '<p>Na segunda geração de Frankfurt, <b>Jürgen Habermas</b> recusa o pessimismo total diante da modernidade. Para ele, o problema não é a razão em si, mas reduzi-la ao controle técnico. Habermas propõe a <b>razão comunicativa</b> (ou ação comunicativa): na <b>esfera pública</b>, cidadãos livres e iguais buscam entendimento mútuo pela força do melhor argumento, sem coerção física, econômica ou midiática.</p>' +
        '<div class="exemplo"><b>Duas razões na mesma política pública.</b> Decidir uma reforma urbana apenas por cálculo de fluxo e retorno imobiliário, tratando moradores como variáveis técnicas, expressa <b>razão instrumental</b>. Submeter o projeto a audiências públicas abertas, em que moradores, técnicos e gestores justificam propostas em igualdade de fala, aproxima-se da <b>razão comunicativa</b> e da <b>democracia deliberativa</b> de Habermas.</div>',
      guarde: 'Adorno e Horkheimer denunciam a razão virando ferramenta de dominação; Habermas busca resgatar a razão pelo diálogo livre e igualitário na esfera pública.'
    },
    {
      titulo: 'Justiça em Rawls e o duelo ético: utilitarismo versus deontologia',
      html: '<p>Em <i>Uma teoria da justiça</i> (1971), <b>John Rawls</b> renova o contratualismo como experimento mental para responder o que torna uma sociedade justa. Imagine representantes racionais reunidos na <b>posição original</b> para escolher as regras básicas da sociedade sob um <b>véu da ignorância</b>: ninguém sabe qual será sua renda, classe, gênero, etnia, talentos naturais ou crenças.</p>' +
        '<p>Sem poder legislar em causa própria, esses representantes escolheriam dois princípios da <b>justiça como equidade</b>:</p>' +
        '<ul><li><b>Princípio da liberdade igual:</b> cada pessoa deve ter o mesmo conjunto amplo de direitos e liberdades fundamentais compatível com a liberdade dos demais.</li>' +
        '<li><b>Princípio da diferença:</b> desigualdades sociais e econômicas só são justas se ligadas a cargos abertos com igualdade equitativa de oportunidades e, sobretudo, se <b>beneficiarem os membros menos favorecidos</b> da sociedade.</li></ul>' +
        '<p>Rawls contrapõe esse modelo ao <b>utilitarismo</b> (Jeremy Bentham e John Stuart Mill), ética <b>consequencialista</b> que julga uma ação pelos seus efeitos: é moralmente correta a escolha que maximiza o bem-estar (prazer/felicidade) e minimiza o sofrimento para o <b>maior número</b>. Bentham foca o cálculo quantitativo; Mill acrescenta a <i>qualidade</i> dos prazeres (os intelectuais e morais valem mais que os meramente sensoriais) e defende a liberdade individual até o limite do dano a terceiros.</p>' +
        '<p>Na ponta oposta ao consequencialismo está a <b>deontologia</b> de <b>Immanuel Kant</b>: o valor moral de um ato não está no resultado, mas no respeito ao <b>dever</b> (boa vontade). Seu critério é o <b>imperativo categórico</b>: aja apenas segundo uma máxima que você possa querer como <b>lei universal</b> e trate a humanidade, em si e nos outros, sempre como <b>fim em si mesma</b>, nunca apenas como meio.</p>' +
        '<table class="tab"><tr><th>Corrente</th><th>Critério do justo / correto</th><th>Limite ou tensão clássica</th></tr>' +
        '<tr><td>Utilitarismo (Bentham/Mill)</td><td>Consequências: maior bem-estar para o maior número</td><td>Pode sacrificar direitos de uma minoria em nome da maioria</td></tr>' +
        '<tr><td>Deontologia (Kant)</td><td>Dever universalizável e dignidade como fim em si</td><td>Exige cumprir o dever mesmo diante de consequências difíceis</td></tr>' +
        '<tr><td>Equidade (Rawls)</td><td>Imparcialidade (véu da ignorância) + proteção aos mais vulneráveis</td><td>Admite desigualdades só se beneficiarem os menos favorecidos</td></tr></table>',
      guarde: 'Utilitarismo olha o resultado agregado; Kant olha o dever universal e a dignidade; Rawls testa se a regra seria escolhida por quem não sabe que posição vai ocupar.'
    }
  ],

  dica: {
    itens: [
      ['Poder em Foucault não é sinônimo de Estado', 'Se a alternativa reduzir o poder foucaultiano a "repressão exclusiva do governo", elimine: ele é relacional, capilar e produtivo.'],
      ['Banalidade do mal não é mal pequeno', 'Arendt não minimiza crimes totalitários. "Banal" significa cotidiano e irrefletido: gente comum operando uma máquina burocrática sem pensar.'],
      ['Rawls não propõe igualdade absoluta de renda', 'O princípio da diferença admite desigualdades, desde que haja igualdade de oportunidades e melhora real para os mais vulneráveis.'],
      ['Separe consequência de dever', 'Texto falando em "maior felicidade para o maior número" ou "minimizar dor" leva ao utilitarismo; "lei universal" ou "fim em si mesmo" leva a Kant.']
    ],
    mnemonico: 'F-A-H-R: Foucault vigia, Arendt age, Habermas dialoga, Rawls equilibra.',
    mnemonicoNota: 'Quatro verbos-chave que ajudam a eliminar distratores logo na primeira leitura.'
  },

  resolvidos: [
    {
      questao: {
        ano: 'ENEM · Treino TRI',
        enunciado: '<p>Ao analisar o projeto arquitetônico do Panóptico — uma torre central cercada por celas periféricas totalmente expostas à luz —, Michel Foucault observa que o efeito mais importante desse arranjo é induzir no detento um estado consciente e permanente de visibilidade que assegura o funcionamento automático do poder, mesmo quando a vigilância é descontínua. Esse mesmo diagrama difunde-se por escolas, fábricas, quartéis e hospitais modernos.</p><p>De acordo com a análise foucaultiana, o funcionamento desse mecanismo disciplinar caracteriza-se pela</p>',
        alternativas: {
          A: 'centralização exclusiva das decisões punitivas no monarca absoluto.',
          B: 'eliminação das normas institucionais em favor da espontaneidade individual.',
          C: 'internalização da vigilância que produz autorregulação das condutas.',
          D: 'substituição do trabalho produtivo pelo suplício físico em praça pública.',
          E: 'neutralidade técnica dos espaços arquitetônicos diante das relações sociais.'
        },
        correta: 'C'
      },
      passos: [
        'Identifique o efeito descrito no texto: o sujeito não sabe em que momento exato está sendo observado, mas assume que <b>pode estar sendo visto a qualquer instante</b>.',
        'Por isso, o controle deixa de depender apenas de violência externa e passa a ser exercido pelo próprio indivíduo sobre si mesmo — <b>autorregulação</b>.',
        'Elimine os modelos anteriores: poder concentrado no monarca (A) e suplício público (D) pertencem ao poder soberano pré-moderno, superado pela sociedade disciplinar.',
        'Espontaneidade (B) e neutralidade da arquitetura (E) contradizem frontalmente a tese de Foucault.'
      ],
      atalho: 'Panóptico em Foucault = vigilância presumida o tempo todo = o próprio sujeito vira seu fiscal.'
    },
    {
      questao: {
        ano: 'ENEM · Treino TRI',
        enunciado: '<p>Em <i>Uma teoria da justiça</i>, John Rawls propõe um experimento mental chamado "posição original": pessoas racionais reúnem-se para definir os princípios básicos que organizarão a sociedade, mas decidem cobertas por um "véu da ignorância". Por trás desse véu, ninguém sabe sua posição de classe, sua renda, seu gênero, seus talentos naturais nem sua concepção particular de bem.</p><p>No modelo teórico elaborado por Rawls, a função desse recurso hipotético é</p>',
        alternativas: {
          A: 'justificar privilégios herdados a partir do mérito histórico de cada grupo.',
          B: 'eliminar qualquer diferença salarial ou funcional no interior da sociedade.',
          C: 'priorizar o bem-estar da maioria mesmo à custa das liberdades de minorias.',
          D: 'fundamentar a obediência civil na tradição religiosa compartilhada.',
          E: 'assegurar imparcialidade na escolha de regras que protejam também os menos favorecidos.'
        },
        correta: 'E'
      },
      passos: [
        'Pergunte o que o véu da ignorância bloqueia: interesses particulares e vantagens de nascença.',
        'Se ninguém sabe se vai nascer rico ou vulnerável, ninguém aceitaria regras que esmaguem a base da sociedade — daí a <b>imparcialidade</b> e a proteção aos menos favorecidos (princípio da diferença).',
        'Cuidado com o distrator B: Rawls não exige igualdade absoluta; admite desigualdades desde que beneficiem os menos favorecidos.',
        'Cuidado com o distrator C: sacrificar minorias pelo bem da maioria é justamente a crítica que Rawls faz ao utilitarismo.'
      ],
      atalho: 'Véu da ignorância = decidir a regra do jogo sem saber com quais cartas você vai jogar.'
    },
    {
      "questao": {
        "ano": "ENEM 2019",
        "enunciado": "<p>Essa atmosfera de loucura e irrealidade, criada pela aparente ausência de propósitos, é a verdadeira cortina de ferro que esconde dos olhos do mundo todas as formas de campos de concentração. Vistos de fora, os campos e o que neles acontece só podem ser descritos com imagens extraterrenas, como se a vida fosse neles separada das finalidades deste mundo. Mais que o arame farpado, é a irrealidade dos detentos que ele confina que provoca uma crueldade tão incrível que termina levando à aceitação do extermínio como solução perfeitamente normal.</p><p class=\"q-fonte\">ARENDT, H. Origens do totalitarismo. São Paulo: Cia. das Letras, 1989 (adaptado).</p><p>A partir da análise da autora, no encontro das temporalidades históricas, evidencia-se uma crítica à naturalização do(a)</p>",
        "alternativas": {
          "A": "ideário nacional, que legitima as desigualdades sociais.",
          "B": "alienação ideológica, que justifica as ações individuais.",
          "C": "cosmologia religiosa, que sustenta as tradições hierárquicas.",
          "D": "segregação humana, que fundamenta os projetos biopolíticos.",
          "E": "enquadramento cultural, que favorece os comportamentos punitivos."
        },
        "correta": "D"
      },
      "passos": [
        "Identifique a autora e a obra: Hannah Arendt, em <i>Origens do totalitarismo</i>, analisa os campos de concentração dos regimes totalitários do século XX.",
        "Observe a expressão-chave \"aparente ausência de propósitos\": o campo não opera como prisão punitiva convencional (o que descarta E), mas separa a vida dos detentos das finalidades deste mundo.",
        "Essa irrealidade leva à aceitação do extermínio como algo normal — ou seja, a naturalização da <b>segregação humana</b> que fundamenta projetos de administração política da vida e da morte (projetos biopolíticos).",
        "As alternativas A, B e C trazem ideário nacional, alienação ideológica e cosmologia religiosa, sem apoio no trecho."
      ],
      "atalho": "Quando Arendt trata de campos de concentração e aceitação do extermínio, o núcleo da crítica é a segregação e desumanização de grupos inteiros (biopolítica)."
    },
    {
      "questao": {
        "ano": "ENEM 2019",
        "enunciado": "<p>A hospitalidade pura consiste em acolher aquele que chega antes de lhe impor condições, antes de saber e indagar o que quer que seja, ainda que seja um nome ou um \"documento\" de identidade. Mas ela também supõe que se dirija a ele, de maneira singular, chamando-o portanto e reconhecendo-lhe um nome próprio: \"Como você se chama?\" A hospitalidade consiste em fazer tudo para se dirigir ao outro, em lhe conceder, até mesmo perguntar seu nome, evitando que essa pergunta se torne uma \"condição\", um inquérito policial, um fichamento ou um simples controle das fronteiras. Uma arte e uma poética, mas também toda uma política dependem disso, toda uma ética se decide aí.</p><p class=\"q-fonte\">DERRIDA, J. Papel-máquina. São Paulo: Estação Liberdade, 2004 (adaptado).</p><p>Associado ao contexto migratório contemporâneo, o conceito de hospitalidade proposto pelo autor impõe a necessidade de</p>",
        "alternativas": {
          "A": "anulação da diferença.",
          "B": "cristalização da biografia.",
          "C": "incorporação da alteridade.",
          "D": "supressão da comunicação.",
          "E": "verificação da proveniência."
        },
        "correta": "C"
      },
      "passos": [
        "Derrida recusa explicitamente transformar o acolhimento em \"condição\", \"inquérito policial\", \"fichamento\" ou \"controle das fronteiras\" — o que derruba imediatamente E (verificação da proveniência).",
        "O texto também pede para dirigir-se ao outro e chamá-lo pelo nome próprio, o que contradiz D (supressão da comunicação) e não trata de B (cristalização da biografia).",
        "Entre A e C: a hospitalidade pura não apaga a diferença do recém-chegado (A); ela acolhe o outro preservando sua singularidade — isto é, a <b>incorporação da alteridade</b> (C)."
      ],
      "atalho": "Na ética contemporânea, \"alteridade\" significa reconhecer e acolher o outro justamente enquanto diferente, sem impor assimilação nem fichamento."
    }
  ],

  pegadinhas: [
    ['Achar que Foucault vê o poder apenas como algo repressivo', 'Na microfísica, o poder não só diz "não": ele treina corpos, cria saberes, organiza horários e molda subjetividades.'],
    ['Confundir "banalidade do mal" com "tolerância ao mal"', 'Arendt condena com rigor os crimes totalitários; ela alerta que a ausência de pensamento crítico permite a cidadãos comuns operar estruturas de extermínio.'],
    ['Misturar Adorno e Horkheimer com Habermas', 'Os três integram a Escola de Frankfurt, mas Adorno e Horkheimer enfatizam a razão instrumentalizada na dominação, enquanto Habermas aposta na razão comunicativa e na esfera pública.'],
    ['Confundir utilitarismo com egoísmo', 'Bentham e Mill não defendem o interesse individual isolado ("o meu prazer"), mas o maior bem-estar coletivo, considerando imparcialmente todos os afetados.']
  ],

  checagem: [
    'No texto sobre poder, o foco é vigilância e gestão da vida (Foucault) ou espaço público e pluralidade (Arendt)?',
    'A razão aparece como ferramenta de domínio técnico (Adorno e Horkheimer) ou como diálogo argumentativo (Habermas)?',
    'O critério moral avalia consequências para o coletivo (utilitarismo) ou dever universal e dignidade (Kant)?',
    'Em Rawls, a desigualdade é sempre injusta ou só quando fere oportunidades iguais e não beneficia os menos favorecidos?'
  ],

  praticar: [
    {
      ano: 'ENEM · Base TRI',
      enunciado: '<p>Ao acompanhar o julgamento do burocrata nazista Adolf Eichmann em Jerusalém, Hannah Arendt observou que o réu não exibia fanatismo demoníaco nem crueldade excepcional. Ao contrário, falava por clichês administrativos e justificava sua participação na logística do extermínio como cumprimento diligente de ordens superiores, sem jamais colocar-se no lugar das vítimas.</p><p>O conceito de "banalidade do mal", elaborado por Arendt a partir desse episódio, evidencia que atrocidades políticas podem decorrer da</p>',
      alternativas: {
        A: 'incapacidade biológica de certos indivíduos de reconhecer leis civis.',
        B: 'abdicação do pensamento crítico diante da obediência burocrática irrefletida.',
        C: 'ausência de normas jurídicas escritas nos Estados modernos.',
        D: 'tolerância excessiva das democracias em relação a debates plurais.',
        E: 'substituição das instituições estatais por conflitos estritamente privados.'
      },
      correta: 'B',
      comentario: 'Para Arendt, o mal "banal" surge quando pessoas comuns suspendem o juízo crítico e obedecem mecanicamente à engrenagem burocrática. O regime nazista possuía leis escritas e aparato estatal (o que elimina C e E), e o argumento não é biológico (A) nem culpa a democracia plural (D).'
    },
    {
      ano: 'ENEM · Base TRI',
      enunciado: '<p>Diante de uma emergência sanitária com estoque limitado de um medicamento essencial, um comitê de saúde pública decide o protocolo de distribuição escolhendo a estratégia que, segundo projeções clínicas, salve o maior número total de vidas e reduza ao máximo o sofrimento agregado da população, avaliando cada regra pelos resultados práticos que produz.</p><p>Do ponto de vista filosófico, o critério adotado pelo comitê aproxima-se da ética utilitarista porque fundamenta a decisão moral na</p>',
      alternativas: {
        A: 'fidelidade absoluta a uma regra fixa, independentemente de seus efeitos.',
        B: 'busca do interesse individual acima das necessidades da coletividade.',
        C: 'adequação das escolhas aos costumes tradicionais da comunidade.',
        D: 'maximização do bem-estar geral medida pelas consequências da ação.',
        E: 'renúncia ao uso de dados empíricos na deliberação sobre o justo.'
      },
      correta: 'D',
      comentario: 'O utilitarismo (Bentham e Mill) é uma ética consequencialista: avalia o valor moral de uma ação pela capacidade de maximizar o bem-estar e reduzir o sofrimento para o maior número. A alternativa A descreve a deontologia kantiana; B confunde utilitarismo com egoísmo.'
    },
    {
      ano: 'ENEM · Núcleo',
      enunciado: '<p>Para Jürgen Habermas, em sociedades marcadas pela pluralidade de crenças e modos de vida, a legitimidade de uma norma pública não pode apoiar-se apenas na força coercitiva do Estado nem no poder de barganha de grupos econômicos. Uma lei torna-se racionalmente legítima quando resulta de um processo público de argumentação em que todos os potenciais afetados possam apresentar razões em condições simétricas de fala.</p><p>Na filosofia política habermasiana, essa concepção de legitimidade associa-se diretamente à</p>',
      alternativas: {
        A: 'construção do consenso por meio da razão comunicativa na esfera pública.',
        B: 'imposição de decisões técnicas neutras por especialistas sem debate popular.',
        C: 'redução da cidadania ao voto periódico, dispensando a participação discursiva.',
        D: 'substituição do direito positivo por acordos morais estritamente privados.',
        E: 'conversão da razão em instrumento de controle eficiente sobre as massas.'
      },
      correta: 'A',
      comentario: 'Habermas fundamenta a democracia deliberativa na razão comunicativa: normas legítimas nascem do debate público livre de coerção, guiado pela força do melhor argumento. B e E descrevem a razão instrumental/tecnocrática; C reduz a política ao voto sem deliberação; D confunde esfera pública com acordos privados.'
    },
    {
      ano: 'ENEM · Núcleo',
      enunciado: '<p>A partir da segunda metade do século XVIII, além das técnicas que treinam e vigiam o corpo individual em escolas, fábricas e quartéis, o poder político passou a dirigir-se a um novo objeto: a população entendida como conjunto biológico. Taxas de natalidade, mortalidade, epidemias, saneamento urbano, expectativa de vida e estatísticas demográficas tornaram-se alvos centrais de intervenção governamental.</p><p>Na análise de Michel Foucault, essa transformação histórica caracteriza o surgimento do biopoder, definido pela</p>',
      alternativas: {
        A: 'restauração do poder soberano fundado exclusivamente no direito de aplicar a pena de morte.',
        B: 'extinção das práticas disciplinares nas instituições de ensino e trabalho.',
        C: 'gestão política dos processos vitais e estatísticos que regulam as populações.',
        D: 'submissão das ciências biológicas aos dogmas teológicos do Estado.',
        E: 'retirada completa da esfera estatal das políticas de saúde e higiene urbana.'
      },
      correta: 'C',
      comentario: 'O biopoder (biopolítica) ocupa-se da regulação estatística e sanitária da população ("fazer viver e deixar morrer"). A alternativa A descreve o poder soberano anterior; B erra porque o biopoder se articula às técnicas disciplinares, sem extingui-las; D e E contradizem o texto.'
    },
    {
      ano: 'ENEM · 780+',
      enunciado: '<p><b>Texto I</b></p><p>O programa do Esclarecimento era o desencantamento do mundo: dissolver os mitos e substituir a imaginação pelo saber, libertando os seres humanos do medo e investindo-os na posição de senhores. Contudo, a terra totalmente esclarecida resplandece sob o signo de uma calamidade triunfal.</p><p class="q-fonte">Inspirado em ADORNO, T.; HORKHEIMER, M. Dialética do Esclarecimento, 1947.</p><p><b>Texto II</b></p><p>Ao subordinar o pensamento exclusivamente à eficiência técnica, ao cálculo produtivo e à padronização de bens simbólicos, a razão deixa de interrogar os fins da vida humana e passa a servir à conservação da ordem existente.</p><p>À luz da Teoria Crítica da Escola de Frankfurt, os textos denunciam um paradoxo da modernidade expresso pela</p>',
      alternativas: {
        A: 'incapacidade das ciências naturais de desenvolver tecnologias aplicáveis à indústria.',
        B: 'recusa da sociedade moderna em adotar critérios de cálculo e planejamento econômico.',
        C: 'superação definitiva dos mitos pela plena autonomia crítica dos consumidores.',
        D: 'defesa do retorno às explicações místicas pré-modernas como único caminho emancipatório.',
        E: 'conversão da razão emancipatória em razão instrumental voltada à dominação e à adaptação.'
      },
      correta: 'E',
      comentario: 'Para Adorno e Horkheimer, o paradoxo do Esclarecimento está em a razão libertadora converter-se em razão instrumental — eficiência técnica sem crítica dos fins, a serviço da dominação e da indústria cultural. O distrator D é clássico: a Teoria Crítica não propõe voltar ao mito, mas resgatar uma razão efetivamente crítica.'
    },
    {
      "ano": "ENEM 2025",
      "enunciado": "<p>Os direitos do homem constituem uma classe variável, como a história destes últimos séculos demonstra suficientemente. O elenco dos direitos do homem se modificou, e continua a se modificar, com a mudança das condições históricas, ou seja, dos carecimentos e dos interesses, das classes no poder, dos meios disponíveis para a realização dos mesmos, das transformações técnicas. Direitos que foram declarados absolutos no final do século XVIII foram submetidos a radicais limitações nas declarações contemporâneas; direitos que as declarações do século XVIII nem sequer mencionavam, como os direitos sociais, são agora proclamados com grande ostentação nas recentes declarações.</p><p class=\"q-fonte\">BOBBIO, N. A era dos direitos. Rio de Janeiro: Elsevier, 2004.</p><p>Os argumentos apresentados no texto sustentam que os direitos humanos são variáveis porque os considera como</p>",
      "alternativas": {
        "A": "fenômenos espontâneos.",
        "B": "conquistas atemporais.",
        "C": "convenções coletivas.",
        "D": "resquícios religiosos.",
        "E": "imposições políticas."
      },
      "correta": "C",
      "comentario": "Bobbio trata os direitos humanos como construção histórica pactuada conforme carecimentos, interesses e transformações técnicas — ou seja, convenções coletivas (C), e não essências imutáveis (B) nem fenômenos espontâneos (A)."
    },
    {
      "ano": "ENEM 2025",
      "enunciado": "<p>Independência de pensamento, autonomia e direito à oposição política estão perdendo sua função crítica básica numa sociedade que parece cada vez mais capaz de atender às necessidades dos indivíduos através da forma pela qual é organizada. Nas condições de um padrão de vida crescente, o não conformismo com o próprio sistema parece socialmente inútil, principalmente quando acarreta desvantagens econômicas e políticas tangíveis e ameaça o funcionamento suave do todo.</p><p class=\"q-fonte\">MARCUSE, H. Ideologia da sociedade industrial. Rio de Janeiro: Zahar, 1969.</p><p>Qual é a característica da sociedade industrial do século XX apresentada no texto?</p>",
      "alternativas": {
        "A": "Gestão integrada.",
        "B": "Relativismo moral.",
        "C": "Desobediência civil.",
        "D": "Realidade unidimensional.",
        "E": "Desenvolvimento tecnológico."
      },
      "correta": "D",
      "comentario": "Marcuse descreve a chamada realidade unidimensional: ao satisfazer necessidades materiais, a sociedade industrial absorve a oposição e elimina a dimensão crítica do pensamento, tornando o não conformismo aparentemente inútil."
    },
    {
      "ano": "ENEM 2020",
      "enunciado": "<p>A sociedade como um sistema justo de cooperação social consiste em uma das ideias familiares fundamentais, que dá estrutura e organização à justiça como equidade. A cooperação social guia-se por regras e procedimentos publicamente reconhecidos e aceitos por aqueles que cooperam como sendo apropriados para regular a sua conduta. Diz-se que a cooperação é justa porque seus termos são tais que todos os participantes podem razoavelmente aceitar, desde que todos os demais também o aceitem.</p><p class=\"q-fonte\">FERES JR., J.; POGREBINSCHI, T. Teoria política contemporânea: uma introdução. Rio de Janeiro: Elsevier, 2010.</p><p>No contexto do pensamento político, a ideia apresentada mostra-se consoante o(a)</p>",
      "alternativas": {
        "A": "ideal republicano de governo.",
        "B": "corrente tripartite dos poderes.",
        "C": "posicionamento crítico do socialismo.",
        "D": "legitimidade do absolutismo monárquico.",
        "E": "entendimento do contratualismo moderno."
      },
      "correta": "E",
      "comentario": "A \"justiça como equidade\" de John Rawls retoma a tradição do contratualismo moderno: a sociedade justa se funda em regras publicamente aceitas por todos os participantes racionais como termos de cooperação."
    },
    {
      "ano": "ENEM 2022",
      "enunciado": "<p>O leproso é visto dentro de uma prática da rejeição, do exílio-cerca; deixa-se que se perca lá dentro como numa massa que não tem muita importância diferenciar; os pestilentos são considerados num policiamento tático meticuloso onde as diferenciações individuais são os efeitos limitantes de um poder que se multiplica, se articula e se subdivide. O grande fechamento por um lado; o bom treinamento por outro. A lepra e sua divisão; a peste e seus recortes. Uma é marcada; a outra, analisada e repartida. O exílio do leproso e a prisão da peste não trazem consigo o mesmo sonho político.</p><p class=\"q-fonte\">FOUCAULT, M. Vigiar e punir: nascimento da prisão. Petrópolis: Vozes, 1987.</p><p>Os modelos autoritários descritos no texto apontam para um sistema de controle que se baseia no(a)</p>",
      "alternativas": {
        "A": "Formação de sociedade disciplinar.",
        "B": "Flexibilização do regramento social.",
        "C": "Banimento da autoridade repressora.",
        "D": "Condenação da degradação humana.",
        "E": "Hierarquização da burocracia estatal."
      },
      "correta": "A",
      "comentario": "Foucault descreve a passagem da simples exclusão (modelo da lepra) para o policiamento individualizante e treinamento dos corpos (modelo da peste), marca central da sociedade disciplinar."
    }
  ]
};
